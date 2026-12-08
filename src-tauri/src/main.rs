#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod desktop;
mod pc;
#[cfg_attr(windows, path = "win.rs")]
#[cfg_attr(target_os = "linux", path = "linux.rs")]
mod sys;

use serde::Serialize;
use std::{
    fs,
    io::Write,
    path::PathBuf,
    sync::{
        atomic::{AtomicBool, Ordering::Relaxed},
        Mutex,
    },
};
use tauri::{
    menu::{CheckMenuItem, Menu, MenuItem, Submenu},
    tray::TrayIconBuilder,
    AppHandle, Emitter, Manager, State, Wry,
};
use tauri_plugin_autostart::{MacosLauncher, ManagerExt};

#[derive(Default)]
pub struct Shared {
    /// Applis affichees : (identifiant, processus)
    pub apps: Mutex<Vec<(String, Vec<u32>)>>,
    pub user_paused: AtomicBool,
    pub resync: AtomicBool,
    checks: Mutex<Vec<(&'static str, CheckMenuItem<Wry>)>>,
}

/// (reglage, francais, anglais)
const LEVELS: [(&str, &str, &str); 5] = [
    ("auto", "Automatique", "Automatic"),
    ("eco", "Économe", "Saver"),
    ("normal", "Équilibré", "Balanced"),
    ("high", "Beau", "Pretty"),
    ("ultra", "Ultra, pour gros PC", "Ultra, for big PCs"),
];

fn file(app: &AppHandle, name: &str) -> Option<PathBuf> {
    let d = app.path().app_config_dir().ok()?;
    fs::create_dir_all(&d).ok()?;
    Some(d.join(name))
}

/// Le niveau choisi dans le menu.
pub fn quality(app: &AppHandle) -> String {
    file(app, "config.json")
        .and_then(|f| serde_json::from_str::<serde_json::Value>(&fs::read_to_string(f).ok()?).ok())
        .and_then(|v| v["quality"].as_str().map(str::to_string))
        .filter(|q| LEVELS.iter().any(|l| l.0 == q))
        .unwrap_or_else(|| "auto".into())
}

/// La page se recharge pour reconstruire la ville au nouveau niveau.
#[tauri::command]
fn set_quality(app: AppHandle, level: String) {
    if !LEVELS.iter().any(|l| l.0 == level) {
        return;
    }
    if let Some(f) = file(&app, "config.json") {
        let _ = fs::write(f, serde_json::json!({ "quality": level }).to_string());
    }
    for (k, c) in app.state::<Shared>().checks.lock().unwrap().iter() {
        let _ = c.set_checked(*k == level);
    }
    let _ = app.emit("reload", ());
}

#[derive(Serialize)]
struct Settings {
    quality: String,
    battery: bool,
    real_mouse: bool,
}

#[tauri::command]
fn settings(app: AppHandle) -> Settings {
    Settings { quality: quality(&app), battery: sys::on_battery(), real_mouse: cfg!(target_os = "linux") }
}

/// La page ecoute : on peut poser la ville sur le bureau et commencer a lire le PC.
#[tauri::command]
fn ready(app: AppHandle) {
    static STARTED: AtomicBool = AtomicBool::new(false);
    if STARTED.swap(true, Relaxed) {
        app.state::<Shared>().resync.store(true, Relaxed);
    } else {
        desktop::start(app);
    }
}

/// Journal local, pour comprendre un probleme. Garde une seule ligne par lancement.
#[tauri::command]
fn log(app: AppHandle, text: String) {
    if let Some(mut f) = file(&app, "megapole.log").and_then(|f| fs::File::create(f).ok()) {
        let _ = writeln!(f, "{text}");
    }
}

#[tauri::command]
fn quit(app: AppHandle) {
    app.exit(0);
}

#[tauri::command(async)]
fn icon(path: String) -> Option<sys::Icon> {
    sys::icon(&path)
}

/// Demande poliment a l'appli de se fermer, comme la croix de sa fenetre.
#[tauri::command]
fn close_app(id: String, s: State<Shared>) -> usize {
    let apps = s.apps.lock().unwrap();
    apps.iter().find(|a| a.0 == id).map(|a| sys::close_windows(&a.1)).unwrap_or(0)
}

fn tray(app: &tauri::App) -> tauri::Result<()> {
    let fr = sys_locale::get_locale().is_some_and(|l| l.starts_with("fr"));
    let t = |f: &'static str, e: &'static str| if fr { f } else { e };
    let on = app.autolaunch().is_enabled().unwrap_or(false);
    let start = if cfg!(windows) { t("Lancer avec Windows", "Start with Windows") } else { t("Lancer au démarrage", "Start at login") };
    let pause = CheckMenuItem::with_id(app, "pause", "Pause", true, false, None::<&str>)?;
    let auto = CheckMenuItem::with_id(app, "startup", start, true, on, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", t("Quitter", "Quit"), true, None::<&str>)?;
    let levels = Submenu::new(app, t("Qualité", "Quality"), true)?;
    let now = quality(app.handle());
    for (id, f, e) in LEVELS {
        let c = CheckMenuItem::with_id(app, id, t(f, e), true, id == now, None::<&str>)?;
        levels.append(&c)?;
        app.state::<Shared>().checks.lock().unwrap().push((id, c));
    }
    let menu = Menu::with_items(app, &[&levels, &pause, &auto, &quit])?;
    TrayIconBuilder::new()
        .icon(app.default_window_icon().unwrap().clone())
        .tooltip("Mégapole")
        .menu(&menu)
        .on_menu_event(move |app, e| match e.id().as_ref() {
            "pause" => {
                let p = &app.state::<Shared>().user_paused;
                p.fetch_xor(true, Relaxed);
                let _ = pause.set_checked(p.load(Relaxed));
            }
            "startup" => {
                let m = app.autolaunch();
                let _ = if m.is_enabled().unwrap_or(false) { m.disable() } else { m.enable() };
                let _ = auto.set_checked(m.is_enabled().unwrap_or(false));
            }
            "quit" => app.exit(0),
            level => set_quality(app.clone(), level.into()),
        })
        .build(app)?;
    Ok(())
}

fn main() {
    #[cfg(target_os = "linux")]
    {
        // Seul X11 permet de passer sous les autres fenetres
        std::env::set_var("GDK_BACKEND", "x11");
        // Pilote NVIDIA : sans ca, la page reste blanche
        if std::path::Path::new("/proc/driver/nvidia/version").exists() {
            std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");
        }
    }
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|_, _, _| {}))
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, None))
        .manage(Shared::default())
        .invoke_handler(tauri::generate_handler![ready, settings, set_quality, log, quit, icon, close_app])
        .setup(|app| {
            tray(app)?;
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("impossible de lancer Megapole")
        .run(|_, e| {
            if let tauri::RunEvent::Exit = e {
                desktop::restore_wallpaper();
            }
        });
}
