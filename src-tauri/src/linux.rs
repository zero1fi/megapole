//! Petits appels Linux : icones, noms des applis, connexions, fenetres.

use base64::{engine::general_purpose::STANDARD, Engine};
use serde::Serialize;
use std::{
    collections::HashMap,
    fs,
    net::{IpAddr, Ipv4Addr, Ipv6Addr},
    path::{Path, PathBuf},
    sync::OnceLock,
};
use x11rb::{
    connection::Connection,
    protocol::{
        screensaver::ConnectionExt as _,
        xproto::{Atom, AtomEnum, ClientMessageEvent, ConnectionExt as _, EventMask, Window},
    },
    rust_connection::RustConnection,
};

/* ---------- Fenetres (X11) ---------- */

struct X {
    c: RustConnection,
    root: Window,
    list: Atom,
    active: Atom,
    pid: Atom,
    close: Atom,
    kind: Atom,
    desktop: Atom,
}

fn x() -> Option<&'static X> {
    static S: OnceLock<Option<X>> = OnceLock::new();
    S.get_or_init(|| {
        let (c, n) = x11rb::connect(None).ok()?;
        let root = c.setup().roots[n].root;
        let atom = |s: &str| Some(c.intern_atom(false, s.as_bytes()).ok()?.reply().ok()?.atom);
        let (list, active, pid) = (atom("_NET_CLIENT_LIST")?, atom("_NET_ACTIVE_WINDOW")?, atom("_NET_WM_PID")?);
        let (close, kind, desktop) = (atom("_NET_CLOSE_WINDOW")?, atom("_NET_WM_WINDOW_TYPE")?, atom("_NET_WM_WINDOW_TYPE_DESKTOP")?);
        Some(X { c, root, list, active, pid, close, kind, desktop })
    }).as_ref()
}

impl X {
    fn get(&self, w: Window, a: Atom) -> Option<Vec<u32>> {
        let r = self.c.get_property(false, w, a, AtomEnum::ANY, 0, 1024).ok()?.reply().ok()?;
        let v = r.value32()?.collect();
        Some(v)
    }

    fn windows(&self) -> Vec<(u32, Window)> {
        self.get(self.root, self.list).unwrap_or_default().into_iter()
            .filter_map(|w| Some((*self.get(w, self.pid)?.first()?, w)))
            .collect()
    }
}

/// Sous Wayland les fenetres natives sont invisibles pour nous : la ville ne vit
/// que si c'est elle qu'on a cliquee. Sous X11, des que le bureau est au premier plan.
pub fn desktop_active() -> bool {
    let Some(x) = x() else { return true };
    let wayland = std::env::var("XDG_SESSION_TYPE").is_ok_and(|s| s == "wayland");
    match x.get(x.root, x.active).and_then(|v| v.first().copied()) {
        None | Some(0) => !wayland,
        Some(w) => {
            x.get(w, x.pid).is_some_and(|p| p.first() == Some(&std::process::id()))
                || (!wayland && x.get(w, x.kind).is_some_and(|k| k.contains(&x.desktop)))
        }
    }
}

pub fn idle_secs() -> u32 {
    x().and_then(|x| x.c.screensaver_query_info(x.root).ok()?.reply().ok())
        .map_or(0, |r| r.ms_since_user_input / 1000)
}

pub fn pids_with_window() -> Vec<u32> {
    x().map(|x| x.windows().into_iter().map(|w| w.0).collect()).unwrap_or_default()
}

pub fn close_windows(pids: &[u32]) -> usize {
    let Some(x) = x() else { return 0 };
    let n = x.windows().into_iter().filter(|(p, w)| {
        let e = ClientMessageEvent::new(32, *w, x.close, [0, 2, 0, 0, 0]);
        pids.contains(p) && x.c.send_event(false, x.root, EventMask::SUBSTRUCTURE_REDIRECT | EventMask::SUBSTRUCTURE_NOTIFY, e).is_ok()
    }).count();
    let _ = x.c.flush();
    n
}

/* ---------- Tri des applis ---------- */

pub fn is_app(path: &str) -> bool {
    const SYSTEM: [&str; 16] = [
        "gnome-shell", "Xorg", "Xwayland", "plasmashell", "kwin_x11", "kwin_wayland", "xfwm4", "xfdesktop",
        "openbox", "mutter", "cinnamon", "systemd", "dbus-daemon", "pipewire", "wireplumber", "megapole",
    ];
    path.starts_with('/')
        // Le moteur de page de Megapole
        && !is_helper(&file_name(path))
        && !["/usr/libexec/", "/usr/sbin/", "/sbin/", "/usr/lib/systemd/"].iter().any(|d| path.starts_with(d))
        && !SYSTEM.contains(&file_name(path).as_str())
}

pub fn is_odd(path: &str) -> bool {
    let appimage = path.starts_with("/tmp/.mount_") || path.starts_with("/tmp/appimage_extracted");
    !appimage && (path.starts_with("/tmp/") || path.contains("/Downloads/") || path.contains("/Téléchargements/"))
}

pub fn is_helper(process: &str) -> bool {
    process.starts_with("WebKit")
}

pub fn file_name(path: &str) -> String {
    path.trim_end_matches(" (deleted)").rsplit('/').next().unwrap_or("?").to_string()
}

pub fn key(path: &str) -> String {
    path.to_string()
}

/// Pays des reglages de langue ("fr_FR.UTF-8" donne FR), sans interroger internet.
pub fn home_country() -> Option<String> {
    let l = ["LC_ALL", "LC_MEASUREMENT", "LANG"].iter().find_map(|k| std::env::var(k).ok().filter(|v| v.contains('_')))?;
    l.split('_').nth(1)?.get(..2).map(str::to_uppercase)
}

/// Sur batterie : il y a une prise secteur, et elle est debranchee.
pub fn on_battery() -> bool {
    let Ok(dir) = fs::read_dir("/sys/class/power_supply") else { return false };
    let mains: Vec<bool> = dir.flatten().map(|e| e.path())
        .filter(|p| fs::read_to_string(p.join("type")).is_ok_and(|t| t.trim() == "Mains"))
        .map(|p| fs::read_to_string(p.join("online")).is_ok_and(|o| o.trim() == "1"))
        .collect();
    !mains.is_empty() && !mains.contains(&true)
}

/* ---------- Noms et icones : les fichiers .desktop ---------- */

#[derive(Clone)]
struct Entry {
    name: String,
    icon: String,
}

fn data_dirs() -> Vec<PathBuf> {
    let mut d = vec![PathBuf::from("/usr/local/share"), "/usr/share".into(), "/var/lib/flatpak/exports/share".into(), "/var/lib/snapd/desktop".into()];
    if let Some(h) = std::env::var_os("HOME") {
        let h = PathBuf::from(h).join(".local/share");
        d.push(h.join("flatpak/exports/share"));
        d.push(h);
    }
    d
}

/// Le programme lance par la ligne Exec, meme a travers "env" ou "flatpak run".
fn program(exec: &str) -> Option<String> {
    let words: Vec<&str> = exec.split_whitespace().map(|w| w.trim_matches('"')).collect();
    if let Some(c) = words.iter().find_map(|w| w.strip_prefix("--command=")) {
        return Some(c.to_string());
    }
    words.into_iter().find(|w| *w != "env" && !w.contains('=')).map(str::to_string)
}

fn entries() -> &'static HashMap<String, Entry> {
    static E: OnceLock<HashMap<String, Entry>> = OnceLock::new();
    E.get_or_init(|| {
        let lang = sys_locale::get_locale().unwrap_or_default();
        let local = format!("Name[{}]", lang.get(..2).unwrap_or("en"));
        let mut out = HashMap::new();
        for file in data_dirs().iter().filter_map(|d| fs::read_dir(d.join("applications")).ok()).flatten().flatten() {
            let Ok(text) = fs::read_to_string(file.path()) else { continue };
            let mut v: HashMap<&str, &str> = HashMap::new();
            for l in text.lines().skip_while(|l| l.trim() != "[Desktop Entry]").skip(1).take_while(|l| !l.starts_with('[')) {
                if let Some((k, x)) = l.split_once('=') {
                    v.insert(k.trim(), x.trim());
                }
            }
            let (Some(name), Some(exec)) = (v.get(local.as_str()).or(v.get("Name")), v.get("Exec")) else { continue };
            let Some(prog) = program(exec) else { continue };
            if v.get("NoDisplay") == Some(&"true") {
                continue;
            }
            let e = Entry { name: name.to_string(), icon: v.get("Icon").unwrap_or(&"").to_string() };
            let full = if prog.starts_with('/') { PathBuf::from(&prog) } else { Path::new("/usr/bin").join(&prog) };
            let real = fs::canonicalize(&full).unwrap_or(full);
            out.entry(file_name(&prog)).or_insert_with(|| e.clone());
            // Chrome et d'autres passent par un script : on les reconnait a leur dossier
            if let Some(dir) = real.parent().and_then(Path::to_str).filter(|d| !matches!(*d, "/usr/bin" | "/bin" | "/usr/local/bin" | "/snap/bin" | "/usr/games")) {
                out.entry(dir.to_string()).or_insert_with(|| e.clone());
            }
            out.entry(real.to_string_lossy().into_owned()).or_insert(e);
        }
        out
    })
}

fn entry(path: &str) -> Option<&'static Entry> {
    let e = entries();
    e.get(path)
        .or_else(|| e.get(&file_name(path)))
        .or_else(|| e.get(Path::new(path).parent()?.to_str()?))
}

pub fn description(path: &str) -> Option<String> {
    entry(path).map(|e| e.name.clone())
}

#[derive(Serialize)]
pub struct Icon {
    url: String,
}

pub fn icon(path: &str) -> Option<Icon> {
    let name = &entry(path)?.icon;
    let mut files = Vec::new();
    if name.starts_with('/') {
        files.push(PathBuf::from(name));
    } else {
        for d in data_dirs() {
            for theme in ["hicolor", "Humanity", "Adwaita", "breeze"] {
                for s in ["256x256", "512x512", "128x128", "scalable", "96x96", "64x64", "48x48"] {
                    for ext in ["png", "svg"] {
                        files.push(d.join(format!("icons/{theme}/{s}/apps/{name}.{ext}")));
                    }
                }
            }
            files.push(d.join(format!("pixmaps/{name}.png")));
            files.push(d.join(format!("pixmaps/{name}.svg")));
        }
    }
    let f = files.into_iter().find(|f| f.is_file())?;
    let kind = match f.extension()?.to_str()? {
        "png" => "png",
        "svg" => "svg+xml",
        _ => return None,
    };
    Some(Icon { url: format!("data:image/{kind};base64,{}", STANDARD.encode(fs::read(f).ok()?)) })
}

/* ---------- Connexions ---------- */

fn address(hex: &str) -> Option<IpAddr> {
    let word = |i: usize| Some(u32::from_str_radix(hex.get(i * 8..i * 8 + 8)?, 16).ok()?.to_ne_bytes());
    if hex.len() == 8 {
        return Some(IpAddr::V4(Ipv4Addr::from(word(0)?)));
    }
    let mut b = [0u8; 16];
    for i in 0..4 {
        b[i * 4..i * 4 + 4].copy_from_slice(&word(i)?);
    }
    let v6 = Ipv6Addr::from(b);
    Some(v6.to_ipv4_mapped().map_or(IpAddr::V6(v6), IpAddr::V4))
}

pub fn connections() -> Vec<(u32, IpAddr)> {
    let mut remote: HashMap<String, IpAddr> = HashMap::new();
    for f in ["/proc/net/tcp", "/proc/net/tcp6"] {
        for l in fs::read_to_string(f).unwrap_or_default().lines().skip(1) {
            let c: Vec<&str> = l.split_whitespace().collect();
            // 01 : connexion etablie
            if c.len() > 9 && c[3] == "01" {
                if let Some(ip) = c[2].split(':').next().and_then(address) {
                    remote.insert(format!("socket:[{}]", c[9]), ip);
                }
            }
        }
    }
    let mut out = Vec::new();
    for p in fs::read_dir("/proc").into_iter().flatten().flatten() {
        let Ok(pid) = p.file_name().to_string_lossy().parse::<u32>() else { continue };
        for fd in fs::read_dir(p.path().join("fd")).into_iter().flatten().flatten() {
            if let Some(ip) = fs::read_link(fd.path()).ok().and_then(|l| remote.get(l.to_str()?).copied()) {
                out.push((pid, ip));
            }
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn tri_des_applis() {
        assert!(is_app("/usr/lib/firefox/firefox"));
        assert!(!is_app("/usr/bin/gnome-shell"));
        assert!(!is_app("/usr/lib/webkit2gtk-4.1/WebKitWebProcess"));
        assert!(is_odd("/home/x/Downloads/jeu"));
        assert!(!is_odd("/tmp/.mount_abc/appli"));
    }

    #[test]
    fn adresses() {
        assert_eq!(address("0100007F").unwrap().to_string(), "127.0.0.1");
        assert_eq!(address("0000000000000000FFFF000008080808").unwrap().to_string(), "8.8.8.8");
    }

    #[test]
    fn ligne_exec() {
        assert_eq!(program("env X=1 /usr/bin/code %F").as_deref(), Some("/usr/bin/code"));
        assert_eq!(program("flatpak run --command=spotify com.spotify").as_deref(), Some("spotify"));
    }
}
