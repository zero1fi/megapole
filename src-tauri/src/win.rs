//! Petits appels Windows : icones, noms des applis, connexions, fenetres.

use base64::{engine::general_purpose::STANDARD, Engine};
use serde::Serialize;
use std::{
    ffi::c_void,
    mem::{size_of, zeroed},
    net::{IpAddr, Ipv4Addr, Ipv6Addr},
    ptr::null_mut,
};
use windows_sys::Win32::{
    Foundation::{BOOL, HWND, LPARAM, POINT, RECT},
    Graphics::Gdi::*,
    NetworkManagement::IpHelper::*,
    Storage::FileSystem::{GetFileVersionInfoSizeW, GetFileVersionInfoW, VerQueryValueW},
    System::SystemInformation::GetTickCount,
    UI::{
        Input::KeyboardAndMouse::{GetLastInputInfo, LASTINPUTINFO},
        Shell::SHDefExtractIconW,
        WindowsAndMessaging::*,
    },
};

pub fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(Some(0)).collect()
}

pub fn class(h: HWND) -> String {
    let mut c = [0u16; 64];
    let n = unsafe { GetClassNameW(h, c.as_mut_ptr(), 64) }.max(0) as usize;
    String::from_utf16_lossy(&c[..n])
}

pub fn idle_secs() -> u32 {
    let mut i = LASTINPUTINFO { cbSize: size_of::<LASTINPUTINFO>() as u32, dwTime: 0 };
    unsafe {
        GetLastInputInfo(&mut i);
        GetTickCount().wrapping_sub(i.dwTime) / 1000
    }
}

/// Windows lui-meme et Megapole ne sont pas des applis de la ville.
pub fn is_app(path: &str) -> bool {
    let p = path.to_lowercase();
    !p.contains("\\windows\\") && !p.ends_with("\\megapole.exe") && p.contains('\\')
}

pub fn is_odd(path: &str) -> bool {
    path.contains("\\appdata\\local\\temp\\") || path.contains("\\downloads\\")
}

pub fn is_helper(process: &str) -> bool {
    process.eq_ignore_ascii_case("msedgewebview2.exe")
}

pub fn file_name(path: &str) -> String {
    path.rsplit('\\').next().unwrap_or("?").trim_end_matches(".exe").to_string()
}

/// Windows ne distingue pas les majuscules dans les chemins.
pub fn key(path: &str) -> String {
    path.to_lowercase()
}

pub fn on_battery() -> bool {
    unsafe {
        let mut s: windows_sys::Win32::System::Power::SYSTEM_POWER_STATUS = zeroed();
        windows_sys::Win32::System::Power::GetSystemPowerStatus(&mut s) != 0 && s.ACLineStatus == 0
    }
}

/// Pays regle dans Windows ("FR"), sans interroger internet.
pub fn home_country() -> Option<String> {
    let mut b = [0u16; 16];
    let n = unsafe { windows_sys::Win32::Globalization::GetUserDefaultGeoName(b.as_mut_ptr(), 16) };
    let s = String::from_utf16_lossy(&b[..(n.max(1) - 1) as usize]);
    (s.len() == 2 && s.chars().all(|c| c.is_ascii_alphabetic())).then_some(s)
}

pub fn primary_rect() -> Option<RECT> {
    unsafe {
        let mut m: MONITORINFO = zeroed();
        m.cbSize = size_of::<MONITORINFO>() as u32;
        let h = MonitorFromPoint(POINT { x: 0, y: 0 }, MONITOR_DEFAULTTOPRIMARY);
        (GetMonitorInfoW(h, &mut m) != 0).then_some(m.rcMonitor)
    }
}

#[derive(Serialize)]
pub struct Icon {
    w: i32,
    h: i32,
    rgba: String,
}

pub fn icon(path: &str) -> Option<Icon> {
    unsafe {
        let mut hi: HICON = null_mut();
        if SHDefExtractIconW(wide(path).as_ptr(), 0, 0, &mut hi, null_mut(), 256) != 0 || hi.is_null() {
            return None;
        }
        let mut info: ICONINFO = zeroed();
        GetIconInfo(hi, &mut info);
        let mut bm: BITMAP = zeroed();
        GetObjectW(info.hbmColor as _, size_of::<BITMAP>() as i32, &mut bm as *mut _ as *mut c_void);
        let (w, h) = (bm.bmWidth, bm.bmHeight);
        let mut px = vec![0u8; (w * h * 4).max(0) as usize];
        let mut bi: BITMAPINFO = zeroed();
        bi.bmiHeader.biSize = size_of::<BITMAPINFOHEADER>() as u32;
        bi.bmiHeader.biWidth = w;
        bi.bmiHeader.biHeight = -h;
        bi.bmiHeader.biPlanes = 1;
        bi.bmiHeader.biBitCount = 32;
        let dc = GetDC(null_mut());
        let lines = GetDIBits(dc, info.hbmColor, 0, h as u32, px.as_mut_ptr() as _, &mut bi, DIB_RGB_COLORS);
        ReleaseDC(null_mut(), dc);
        DeleteObject(info.hbmColor as _);
        DeleteObject(info.hbmMask as _);
        DestroyIcon(hi);
        if lines == 0 || px.is_empty() {
            return None;
        }
        // Vieilles icones sans transparence : on les rend opaques
        let no_alpha = px.chunks(4).all(|p| p[3] == 0);
        for p in px.chunks_mut(4) {
            p.swap(0, 2);
            if no_alpha {
                p[3] = 255;
            }
        }
        Some(Icon { w, h, rgba: STANDARD.encode(px) })
    }
}

/// Le nom lisible ecrit dans l'exe ("Google Chrome" plutot que "chrome").
pub fn description(path: &str) -> Option<String> {
    unsafe {
        let p = wide(path);
        let size = GetFileVersionInfoSizeW(p.as_ptr(), null_mut());
        if size == 0 {
            return None;
        }
        let mut buf = vec![0u8; size as usize];
        if GetFileVersionInfoW(p.as_ptr(), 0, size, buf.as_mut_ptr() as _) == 0 {
            return None;
        }
        let (mut ptr, mut len): (*mut c_void, u32) = (null_mut(), 0);
        if VerQueryValueW(buf.as_ptr() as _, wide("\\VarFileInfo\\Translation").as_ptr(), &mut ptr, &mut len) == 0 || len < 4 {
            return None;
        }
        let t = std::slice::from_raw_parts(ptr as *const u16, 2);
        let key = wide(&format!("\\StringFileInfo\\{:04x}{:04x}\\FileDescription", t[0], t[1]));
        if VerQueryValueW(buf.as_ptr() as _, key.as_ptr(), &mut ptr, &mut len) == 0 || len == 0 {
            return None;
        }
        let s = String::from_utf16_lossy(std::slice::from_raw_parts(ptr as *const u16, len as usize));
        let s = s.split(char::from(0)).next().unwrap_or_default().trim().to_string();
        (!s.is_empty()).then_some(s)
    }
}

/// Connexions ouvertes : (processus, adresse distante). Marche sans droits administrateur.
pub fn connections() -> Vec<(u32, IpAddr)> {
    const ESTABLISHED: u32 = 5;
    let mut out = Vec::new();
    unsafe {
        if let Some(b) = tcp_table(2) {
            let t = b.as_ptr() as *const MIB_TCPTABLE_OWNER_PID;
            let rows = std::ptr::addr_of!((*t).table) as *const MIB_TCPROW_OWNER_PID;
            for i in 0..(*t).dwNumEntries as usize {
                let r = rows.add(i).read_unaligned();
                if r.dwState == ESTABLISHED {
                    out.push((r.dwOwningPid, IpAddr::V4(Ipv4Addr::from(r.dwRemoteAddr.to_ne_bytes()))));
                }
            }
        }
        if let Some(b) = tcp_table(23) {
            let t = b.as_ptr() as *const MIB_TCP6TABLE_OWNER_PID;
            let rows = std::ptr::addr_of!((*t).table) as *const MIB_TCP6ROW_OWNER_PID;
            for i in 0..(*t).dwNumEntries as usize {
                let r = rows.add(i).read_unaligned();
                if r.dwState == ESTABLISHED {
                    out.push((r.dwOwningPid, IpAddr::V6(Ipv6Addr::from(r.ucRemoteAddr))));
                }
            }
        }
    }
    out
}

/// Tampon en u32 pour l'alignement. `family` : 2 = IPv4, 23 = IPv6.
unsafe fn tcp_table(family: u32) -> Option<Vec<u32>> {
    let mut size = 0;
    GetExtendedTcpTable(null_mut(), &mut size, 0, family, TCP_TABLE_OWNER_PID_ALL, 0);
    size += 4096;
    let mut buf = vec![0u32; size as usize / 4 + 1];
    (GetExtendedTcpTable(buf.as_mut_ptr() as _, &mut size, 0, family, TCP_TABLE_OWNER_PID_ALL, 0) == 0).then_some(buf)
}

unsafe extern "system" fn list_window(h: HWND, out: LPARAM) -> BOOL {
    if IsWindowVisible(h) != 0 && GetWindowTextLengthW(h) > 0 {
        let mut pid = 0;
        GetWindowThreadProcessId(h, &mut pid);
        (*(out as *mut Vec<(u32, HWND)>)).push((pid, h));
    }
    1
}

pub fn close_windows(pids: &[u32]) -> usize {
    let mut all: Vec<(u32, HWND)> = Vec::new();
    unsafe {
        EnumWindows(Some(list_window), &mut all as *mut _ as LPARAM);
        all.iter().filter(|(p, h)| pids.contains(p) && PostMessageW(*h, WM_CLOSE, 0, 0) != 0).count()
    }
}

pub fn pids_with_window() -> Vec<u32> {
    let mut all: Vec<(u32, HWND)> = Vec::new();
    unsafe { EnumWindows(Some(list_window), &mut all as *mut _ as LPARAM) };
    all.into_iter().map(|a| a.0).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn tri_des_applis() {
        assert!(is_app(r"C:\Program Files\Google\chrome.exe"));
        assert!(!is_app(r"C:\Windows\System32\svchost.exe"));
        assert!(is_odd(r"c:\users\x\downloads\jeu.exe"));
        assert!(!is_odd(r"c:\program files\steam\steam.exe"));
    }
}
