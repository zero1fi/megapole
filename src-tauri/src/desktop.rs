//! Decide quand la ville vit et quand elle se met en pause.

use crate::{pc::Pc, sys, Shared};
use std::{
    sync::atomic::Ordering::Relaxed,
    thread,
    time::{Duration, Instant},
};
use tauri::{AppHandle, Emitter, Manager};

#[cfg_attr(windows, path = "desktop_win.rs")]
#[cfg_attr(target_os = "linux", path = "desktop_linux.rs")]
mod os;

pub use os::restore_wallpaper;

pub fn start(app: AppHandle) {
    os::place(&app);
    thread::spawn(move || watch(app));
}

fn watch(app: AppHandle) {
    let shared = app.state::<Shared>();
    let mut pc = Pc::new();
    // Une premiere lecture pour que la ville ait ses tours meme si elle demarre en pause
    thread::sleep(Duration::from_millis(400));
    let mut next = Instant::now();
    let mut first = 3;
    let (mut active, mut last, mut rect) = (None, (0, 0), os::screen(&app));
    let (mut check, mut since, mut asleep) = (Instant::now(), Instant::now(), false);
    let mut battery = sys::on_battery();
    loop {
        // La page vient de se recharger : on lui redit tout
        if shared.resync.swap(false, Relaxed) {
            active = None;
            first = 3;
        }
        let on = os::desktop_active(&app) && !shared.user_paused.load(Relaxed);
        if active != Some(on) {
            active = Some(on);
            let _ = app.emit("active", on);
            since = Instant::now();
            next = since;
            if on && asleep {
                asleep = false;
                os::sleep(&app, false);
            }
        }
        if !on && !asleep && since.elapsed() > Duration::from_secs(20) {
            asleep = true;
            os::sleep(&app, true);
        }
        if (on || first > 0) && Instant::now() >= next {
            first = (first - 1).max(0);
            let (city, pids) = pc.read();
            *shared.apps.lock().unwrap() = pids;
            let _ = app.emit("city", city);
            next = Instant::now() + Duration::from_secs(3);
        }
        if on {
            os::mouse(&app, &mut last, rect);
        }
        // Resolution changee, explorateur relance, ou portable debranche
        if check.elapsed() > Duration::from_secs(3) {
            check = Instant::now();
            let now = os::screen(&app);
            if now != rect {
                rect = now;
                os::place(&app);
            }
            if !os::alive(&app) {
                app.restart();
            }
            let b = sys::on_battery();
            if b != battery {
                battery = b;
                if crate::quality(&app) == "auto" {
                    let _ = app.emit("reload", ());
                }
            }
        }
        thread::sleep(Duration::from_millis(if on { 50 } else { 400 }));
    }
}
