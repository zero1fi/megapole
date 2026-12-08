//! Linux : une fenetre de type "bureau", sous toutes les autres. Marche avec X11, ou XWayland.

use crate::sys;
use gtk::{gdk::WindowTypeHint, prelude::*};
use std::sync::atomic::{AtomicBool, Ordering::Relaxed};
use tauri::{AppHandle, Manager, PhysicalPosition, PhysicalSize};

pub fn place(app: &AppHandle) {
    static SHOWN: AtomicBool = AtomicBool::new(false);
    let rect = screen(app);
    let a = app.clone();
    let _ = app.run_on_main_thread(move || {
        let Some(w) = a.get_webview_window("main") else { return };
        if !SHOWN.swap(true, Relaxed) {
            if let Ok(g) = w.gtk_window() {
                // Le type doit etre pose avant d'afficher la fenetre
                g.set_type_hint(WindowTypeHint::Desktop);
                g.set_skip_taskbar_hint(true);
                g.set_skip_pager_hint(true);
                g.set_keep_below(true);
                g.stick();
            }
            let _ = w.show();
        }
        if let Some((l, t, r, b)) = rect {
            let _ = w.set_size(PhysicalSize::new((r - l) as u32, (b - t) as u32));
            let _ = w.set_position(PhysicalPosition::new(l, t));
        }
    });
}

/// Rien a remettre : le fond d'ecran d'origine est toujours dessous.
pub fn restore_wallpaper() {}

pub fn desktop_active(_: &AppHandle) -> bool {
    sys::desktop_active() && sys::idle_secs() < 600
}

pub fn screen(app: &AppHandle) -> Option<(i32, i32, i32, i32)> {
    let m = app.primary_monitor().ok().flatten()
        .or_else(|| app.available_monitors().ok()?.into_iter().next())?;
    let (p, s) = (m.position(), m.size());
    Some((p.x, p.y, p.x + s.width as i32, p.y + s.height as i32))
}

pub fn alive(_: &AppHandle) -> bool {
    true
}

pub fn sleep(_: &AppHandle, _: bool) {}

/// La page recoit la vraie souris, il n'y a rien a lui raconter.
pub fn mouse(_: &AppHandle, _: &mut (i32, i32), _: Option<(i32, i32, i32, i32)>) {}
