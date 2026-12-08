//! Windows : la ville passe entre le fond d'ecran et les icones.

use crate::sys as win;
use std::ptr::{null, null_mut};
use tauri::{AppHandle, Emitter, Manager};
use windows_sys::Win32::{
    Foundation::{BOOL, HWND, LPARAM, POINT, RECT},
    Graphics::Gdi::ScreenToClient,
    UI::{Input::KeyboardAndMouse::GetAsyncKeyState, WindowsAndMessaging::*},
};

fn find(parent: HWND, after: HWND, class: &str) -> HWND {
    unsafe { FindWindowExW(parent, after, win::wide(class).as_ptr(), null()) }
}

unsafe extern "system" fn find_worker(h: HWND, out: LPARAM) -> BOOL {
    if !find(h, null_mut(), "SHELLDLL_DefView").is_null() {
        *(out as *mut HWND) = find(null_mut(), h, "WorkerW");
    }
    1
}

/// A appeler sur le thread de la fenetre. `r` : l'ecran principal.
unsafe fn attach(h: HWND, r: RECT) -> bool {
    let progman = find(null_mut(), null_mut(), "Progman");
    if progman.is_null() {
        return false;
    }
    let mut res = 0;
    // Message connu de l'explorateur : il prepare une couche entre le fond d'ecran et les icones
    SendMessageTimeoutW(progman, 0x052C, 0xD, 1, SMTO_NORMAL, 1000, &mut res);

    let style = GetWindowLongPtrW(h, GWL_STYLE);
    SetWindowLongPtrW(h, GWL_STYLE, (style & !(WS_POPUP as isize)) | WS_CHILD as isize);

    // Depuis Windows 11 24H2 les icones sont dans Progman, en couches superposees
    let raised = GetWindowLongPtrW(progman, GWL_EXSTYLE) & WS_EX_NOREDIRECTIONBITMAP as isize != 0;
    let defview = find(progman, null_mut(), "SHELLDLL_DefView");
    let mut parent = progman;
    if !raised {
        let mut w: HWND = null_mut();
        EnumWindows(Some(find_worker), &mut w as *mut HWND as LPARAM);
        if !w.is_null() {
            parent = w;
        }
    } else {
        let ex = GetWindowLongPtrW(h, GWL_EXSTYLE);
        SetWindowLongPtrW(h, GWL_EXSTYLE, ex | WS_EX_LAYERED as isize);
        SetLayeredWindowAttributes(h, 0, 255, LWA_ALPHA);
    }
    SetParent(h, parent);
    let mut p = POINT { x: r.left, y: r.top };
    ScreenToClient(parent, &mut p);
    let after = if parent == progman && !defview.is_null() { defview } else { HWND_TOP };
    SetWindowPos(h, after, p.x, p.y, r.right - r.left, r.bottom - r.top, SWP_NOACTIVATE | SWP_FRAMECHANGED | SWP_SHOWWINDOW);
    if raised {
        let worker = find(progman, null_mut(), "WorkerW");
        if !worker.is_null() {
            SetWindowPos(worker, h, 0, 0, 0, 0, SWP_NOACTIVATE | SWP_NOMOVE | SWP_NOSIZE);
        }
    }
    true
}

pub fn place(app: &AppHandle) {
    let a = app.clone();
    let _ = app.run_on_main_thread(move || {
        let w = a.get_webview_window("main").unwrap();
        if let (Ok(h), Some(r)) = (w.hwnd(), win::primary_rect()) {
            unsafe { attach(h.0 as HWND, r) };
        }
    });
}

pub fn restore_wallpaper() {
    unsafe { SystemParametersInfoW(SPI_SETDESKWALLPAPER, 0, null_mut(), SPIF_SENDCHANGE) };
}

/// Vrai seulement si c'est le bureau qui est actif : ni jeu, ni autre fenetre, ni verrouillage.
pub fn desktop_active(_: &AppHandle) -> bool {
    let fg = unsafe { GetForegroundWindow() };
    !fg.is_null()
        && matches!(win::class(fg).as_str(), "Progman" | "WorkerW" | "Shell_TrayWnd")
        && win::idle_secs() < 600
}

pub fn screen(_: &AppHandle) -> Option<(i32, i32, i32, i32)> {
    win::primary_rect().map(|r| (r.left, r.top, r.right, r.bottom))
}

pub fn alive(app: &AppHandle) -> bool {
    app.get_webview_window("main").and_then(|w| w.hwnd().ok())
        .is_some_and(|h| unsafe { IsWindow(h.0 as HWND) != 0 })
}

/// En pause, WebView2 rend la memoire qu'il peut. Elle revient a la reprise.
pub fn sleep(app: &AppHandle, low: bool) {
    use webview2_com::Microsoft::Web::WebView2::Win32::*;
    use windows_core::Interface;
    let Some(w) = app.get_webview_window("main") else { return };
    let _ = w.with_webview(move |v| unsafe {
        if let Ok(c) = v.controller().CoreWebView2().and_then(|c| c.cast::<ICoreWebView2_19>()) {
            let _ = c.SetMemoryUsageTargetLevel(if low { COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW } else { COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_NORMAL });
        }
    });
}

/// La ville est sous les icones, donc elle ne recoit pas la souris : on la lui raconte.
pub fn mouse(app: &AppHandle, last: &mut (i32, i32), rect: Option<(i32, i32, i32, i32)>) {
    unsafe {
        let mut p = POINT { x: 0, y: 0 };
        GetCursorPos(&mut p);
        let pressed = GetAsyncKeyState(1) as u16 & 1 != 0;
        let root = GetAncestor(WindowFromPoint(p), GA_ROOT);
        if !matches!(win::class(root).as_str(), "Progman" | "WorkerW") {
            return;
        }
        let o = rect.map(|r| (r.0, r.1)).unwrap_or_default();
        let pos = [p.x - o.0, p.y - o.1];
        if (p.x, p.y) != *last {
            *last = (p.x, p.y);
            let _ = app.emit("cursor", pos);
        }
        if pressed {
            let _ = app.emit("click", pos);
        }
    }
}
