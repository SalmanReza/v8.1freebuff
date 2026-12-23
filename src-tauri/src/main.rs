#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Emitter, Manager,
};
use tauri::Listener;

/* Brings the main window back (tray click, tray menu, second launch) and tells the page, so Today's Progress
   can pick a new line. WebView2 does not reliably raise visibilitychange for hide()/show() from the tray. */
fn show_main_window(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        // Only a window that was hidden or minimised counts as "shown again"; clicking the tray icon
        // while the window is already on screen must not change Today's Progress.
        let was_showing = window.is_visible().unwrap_or(false) && !window.is_minimized().unwrap_or(false);
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
        if !was_showing {
            let _ = app.emit("main-window-shown", ());
        }
    }
}

/* Windows toasts (v5.0.1).
   A toast is shown only for an AppUserModelID that Windows has registered. Finding a Start Menu
   shortcut is not that registration: the shortcut often has no System.AppUserModel.ID, and a
   portable copy has no shortcut at all. The old fallback (the PowerShell identity) is muted on
   Windows 11, so both paths produced no banner and no Action Center entry.
   On every launch we register HKCU\Software\Classes\AppUserModelId\<bundle identifier> (the
   unpackaged-app contract used by tauri-winrt-notification) and pin this process to that id.
   The toast itself is shown on a fresh STA thread. WinRT drops a toast created on the async
   pool. If the app identity still fails, the PowerShell identity is tried and the real error
   is returned so the reminder can be retried. */
#[cfg(windows)]
mod win_notify {
    use std::path::PathBuf;
    use std::sync::Mutex;

    pub static STATUS: Mutex<String> = Mutex::new(String::new());

    const POWERSHELL_APP_ID: &str =
        r"{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\WindowsPowerShell\v1.0\powershell.exe";
    const COINIT_APARTMENTTHREADED: u32 = 0x2;
    const RPC_E_CHANGED_MODE: i32 = 0x80010106u32 as i32;
    const HKEY_CURRENT_USER: isize = 0x8000_0001u32 as i32 as isize;
    const KEY_WRITE: u32 = 0x20006;
    const REG_SZ: u32 = 1;

    #[link(name = "ole32")]
    extern "system" {
        fn CoInitializeEx(reserved: *const u8, coinit: u32) -> i32;
        fn CoUninitialize();
    }

    #[link(name = "advapi32")]
    extern "system" {
        fn RegCreateKeyExW(
            hkey: isize,
            subkey: *const u16,
            reserved: u32,
            class: *const u16,
            options: u32,
            sam: u32,
            security: *const u8,
            result: *mut isize,
            disposition: *mut u32,
        ) -> i32;
        fn RegSetValueExW(
            hkey: isize,
            name: *const u16,
            reserved: u32,
            kind: u32,
            data: *const u8,
            cb: u32,
        ) -> i32;
        fn RegCloseKey(hkey: isize) -> i32;
    }

    #[link(name = "shell32")]
    extern "system" {
        fn SetCurrentProcessExplicitAppUserModelID(app_id: *const u16) -> i32;
    }

    fn wide(value: &str) -> Vec<u16> {
        value.encode_utf16().chain(std::iter::once(0)).collect()
    }

    fn remember(line: String) {
        if let Ok(mut slot) = STATUS.lock() {
            *slot = line;
        }
    }

    pub fn status_line() -> String {
        STATUS.lock().map(|slot| slot.clone()).unwrap_or_default()
    }

    fn set_sz(key: isize, name: &str, value: &str) -> Result<(), String> {
        let name_w = wide(name);
        let data = wide(value);
        let status = unsafe {
            RegSetValueExW(
                key,
                name_w.as_ptr(),
                0,
                REG_SZ,
                data.as_ptr() as *const u8,
                (data.len() * 2) as u32,
            )
        };
        if status == 0 {
            Ok(())
        } else {
            Err(format!("Could not store notification {name} (registry {status})"))
        }
    }

    fn icon_file() -> Option<PathBuf> {
        const ICON: &[u8] = include_bytes!("../icons/128x128.png");
        let base = std::env::var_os("LOCALAPPDATA")
            .map(PathBuf::from)
            .or_else(|| std::env::var_os("APPDATA").map(PathBuf::from))?;
        let path = base.join("Prayer Times").join("notification-icon.png");
        if std::fs::read(&path).ok().as_deref() == Some(ICON) {
            return Some(path);
        }
        let parent = path.parent()?;
        std::fs::create_dir_all(parent).ok()?;
        std::fs::write(&path, ICON).ok()?;
        Some(path)
    }

    /// Register the bundle identifier so Windows will actually render a toast for it.
    pub fn register(aumid: &str, display: &str) -> Result<(), String> {
        let subkey = wide(&format!(r"Software\Classes\AppUserModelId\{aumid}"));
        let mut key: isize = 0;
        let mut disposition = 0u32;
        let created = unsafe {
            RegCreateKeyExW(
                HKEY_CURRENT_USER,
                subkey.as_ptr(),
                0,
                std::ptr::null(),
                0,
                KEY_WRITE,
                std::ptr::null(),
                &mut key,
                &mut disposition,
            )
        };
        if created != 0 {
            let message = format!("Could not register the notification identity (registry {created})");
            remember(message.clone());
            return Err(message);
        }
        let named = set_sz(key, "DisplayName", display);
        let icon = icon_file();
        let iconed = if let Some(path) = &icon {
            set_sz(key, "IconUri", &path.display().to_string())
        } else {
            Ok(())
        };
        let _ = set_sz(key, "IconBackgroundColor", "0");
        unsafe {
            RegCloseKey(key);
        }
        named?;
        iconed?;
        let id = wide(aumid);
        let hr = unsafe { SetCurrentProcessExplicitAppUserModelID(id.as_ptr()) };
        if hr < 0 {
            let message = format!("Could not assign the notification identity (0x{hr:08X})");
            remember(message.clone());
            return Err(message);
        }
        let where_icon = icon
            .as_ref()
            .map(|path| path.display().to_string())
            .unwrap_or_else(|| String::from("no icon file"));
        remember(format!("Notification identity {aumid} is registered ({where_icon})"));
        Ok(())
    }

    fn show_on_sta(app_id: &str, title: &str, body: &str) -> Result<(), String> {
        let hr = unsafe { CoInitializeEx(std::ptr::null(), COINIT_APARTMENTTHREADED) };
        let inited = hr == 0 || hr == 1;
        if hr < 0 && hr != RPC_E_CHANGED_MODE {
            return Err(format!("Windows notification thread could not start (0x{hr:08X})"));
        }
        let mut toast = notify_rust::Notification::new();
        toast.summary(title).body(body).app_id(app_id);
        // Hold the handle across the sleep. Dropping it at once can cancel the banner.
        let shown = toast
            .show()
            .map_err(|error| format!("Windows could not show the notification: {error}"));
        std::thread::sleep(std::time::Duration::from_millis(300));
        let shown = shown.map(|_| ());
        if inited {
            unsafe { CoUninitialize() };
        }
        shown
    }

    pub fn deliver(app: &tauri::AppHandle, title: String, body: String) -> Result<String, String> {
        let config = app.config();
        let aumid = config.identifier.clone();
        let display = config
            .product_name
            .clone()
            .unwrap_or_else(|| String::from("Prayer Times"));
        let registered = register(&aumid, &display);
        let (sender, receiver) = std::sync::mpsc::channel();
        std::thread::spawn(move || {
            let primary = show_on_sta(&aumid, &title, &body);
            let result = match primary {
                Ok(()) => Ok(format!("Toast sent as {display} ({aumid})")),
                Err(primary_error) => match show_on_sta(POWERSHELL_APP_ID, &title, &body) {
                    Ok(()) => Ok(format!(
                        "App identity failed ({primary_error}). Toast sent with the Windows PowerShell identity instead"
                    )),
                    Err(fallback_error) => {
                        Err(format!("{primary_error} Fallback also failed: {fallback_error}"))
                    }
                },
            };
            let _ = sender.send(result);
        });
        let delivered = receiver
            .recv_timeout(std::time::Duration::from_secs(8))
            .map_err(|_| String::from("Windows did not accept the notification in time"))?;
        match (registered, delivered) {
            (Err(setup), Err(error)) => Err(format!("{error} ({setup})")),
            (_, result) => result,
        }
    }
}

#[cfg(windows)]
fn start_menu_shortcut(product: &str) -> Option<std::path::PathBuf> {
    let file = format!("{product}.lnk");
    ["APPDATA", "ProgramData"]
        .iter()
        .filter_map(|variable| std::env::var_os(variable))
        .flat_map(|base| {
            let programs = std::path::PathBuf::from(base)
                .join("Microsoft")
                .join("Windows")
                .join("Start Menu")
                .join("Programs");
            [programs.join(&file), programs.join(product).join(&file)]
        })
        .find(|path| path.exists())
}

#[tauri::command]
async fn notify_native(app: tauri::AppHandle, title: String, body: String) -> Result<String, String> {
    #[cfg(windows)]
    {
        return tauri::async_runtime::spawn_blocking(move || win_notify::deliver(&app, title, body))
            .await
            .map_err(|error| format!("Notification task stopped: {error}"))?;
    }
    #[cfg(not(windows))]
    {
        use tauri_plugin_notification::NotificationExt;
        app.notification()
            .builder()
            .title(title)
            .body(body)
            .show()
            .map_err(|error| error.to_string())?;
        Ok(String::from("system notification"))
    }
}

#[tauri::command]
fn notification_diagnostics(app: tauri::AppHandle) -> Vec<String> {
    let mut lines = vec![format!("Application identifier: {}", app.config().identifier)];
    #[cfg(windows)]
    {
        let note = win_notify::status_line();
        if !note.is_empty() {
            lines.push(note);
        }
        let product = app
            .config()
            .product_name
            .clone()
            .unwrap_or_else(|| String::from("Prayer Times"));
        match start_menu_shortcut(&product) {
            Some(path) => lines.push(format!("Start Menu shortcut: {}", path.display())),
            None => lines.push(String::from(
                "No Start Menu shortcut named after the app was found. Toasts do not depend on it.",
            )),
        }
        if let Ok(exe) = std::env::current_exe() {
            lines.push(format!("Running from: {}", exe.display()));
        }
    }
    #[cfg(not(windows))]
    lines.push(String::from("Not Windows: system notifications"));
    lines
}

/* Fullscreen (v1.3.4). The window starts maximised; toggling fullscreen straight from the maximised state leaves WebView2
   with a stale pointer hit-test (the mouse acts offset or "stuck" after F11). So leave the maximised state first, remember
   it, restore it on exit, and refocus the window so it re-reads the pointer. The page has no native drag region. */
static WAS_MAXIMIZED: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

#[tauri::command]
fn set_window_fullscreen(app: tauri::AppHandle, fullscreen: bool) -> Result<(), String> {
    use std::sync::atomic::Ordering;
    let window = app.get_webview_window("main").ok_or_else(|| String::from("main window not found"))?;
    let is_fullscreen = window.is_fullscreen().map_err(|error| error.to_string())?;
    if fullscreen && !is_fullscreen {
        let maximized = window.is_maximized().unwrap_or(false);
        WAS_MAXIMIZED.store(maximized, Ordering::SeqCst);
        if maximized {
            let _ = window.unmaximize();
        }
        window.set_fullscreen(true).map_err(|error| error.to_string())?;
    } else if !fullscreen && is_fullscreen {
        window.set_fullscreen(false).map_err(|error| error.to_string())?;
        if WAS_MAXIMIZED.swap(false, Ordering::SeqCst) {
            let _ = window.maximize();
        }
    }
    let _ = window.set_focus();
    Ok(())
}

/* The window is created at 1280×800. WebView2 keeps that size until the window
   is shown, so a hidden maximize still paints into the corner. Show it off-screen
   at the monitor size first, then bring it on screen already correct. */
fn fit_main_window(window: &tauri::WebviewWindow) {
    if let Ok(Some(monitor)) = window.current_monitor() {
        let area = monitor.work_area();
        let _ = window.set_position(tauri::Position::Physical(area.position));
        let _ = window.set_size(tauri::Size::Physical(area.size));
    }
    let _ = window.maximize();
}

fn present_fitted(window: &tauri::WebviewWindow) {
    // Show off-screen at the work-area size first. WebView2 otherwise keeps the
    // 1280×800 creation size and the first maximised paint is only the corner.
    let _ = window.set_position(tauri::Position::Physical(tauri::PhysicalPosition { x: -30000, y: -30000 }));
    if let Ok(Some(monitor)) = window.current_monitor() {
        let _ = window.set_size(tauri::Size::Physical(monitor.work_area().size));
    }
    let _ = window.show();
    std::thread::sleep(std::time::Duration::from_millis(32));
    fit_main_window(window);
    // Do not start the ease while the client size is still changing. A second
    // resize during the zoom is the hitch on a maximised or fullscreen window.
    let mut last = window.inner_size().ok();
    for _ in 0..6 {
        std::thread::sleep(std::time::Duration::from_millis(16));
        let now = window.inner_size().ok();
        if now.is_some() && now == last {
            break;
        }
        last = now;
    }
    let _ = window.set_focus();
    let _ = window.app_handle().emit("window-presented", ());
}

/* The first show waits until the page has painted, so the desktop does not show through an empty window.
   A 1.2 s fallback still reveals it if the page never signals. This is not show_main_window. */
fn reveal_when_painted(app: &tauri::App) {
    use std::sync::atomic::{AtomicBool, Ordering};
    use std::sync::Arc;
    let shown = Arc::new(AtomicBool::new(false));
    let handle = app.handle().clone();
    let flag = shown.clone();
    app.listen("ui-ready", move |_| {
        if flag.swap(true, Ordering::SeqCst) {
            return;
        }
        let handle = handle.clone();
        std::thread::spawn(move || {
            if let Some(window) = handle.get_webview_window("main") {
                present_fitted(&window);
            }
        });
    });
    let handle = app.handle().clone();
    let flag = shown;
    std::thread::spawn(move || {
        std::thread::sleep(std::time::Duration::from_millis(1200));
        if flag.swap(true, Ordering::SeqCst) {
            return;
        }
        if let Some(window) = handle.get_webview_window("main") {
            present_fitted(&window);
        }
    });
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![notify_native, notification_diagnostics, set_window_fullscreen])
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec!["--tray-start"]),
        ))
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            show_main_window(app);
        }))
        .setup(|app| {
            #[cfg(windows)]
            {
                let config = app.config();
                let display = config
                    .product_name
                    .clone()
                    .unwrap_or_else(|| String::from("Prayer Times"));
                let _ = win_notify::register(&config.identifier, &display);
            }
            let open = MenuItem::with_id(app, "open", "Open Prayer Times", true, None::<&str>)?;
            let exit = MenuItem::with_id(app, "exit", "Exit Prayer Times", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&open, &exit])?;

            let icon = app.default_window_icon().expect("application icon is configured").clone();
            // The id lets the frontend update the tooltip with the next-prayer countdown
            // (TrayIcon.getById("main") + setTooltip, allowed by core:tray:default).
            let _tray = TrayIconBuilder::with_id("main")
                .icon(icon)
                .menu(&menu)
                .tooltip("Prayer Times")
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "open" => show_main_window(app),
                    "exit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        show_main_window(tray.app_handle());
                    }
                })
                .build(app)?;

            let launched_in_tray = std::env::args().any(|argument| argument == "--tray-start");
            if let Some(window) = app.get_webview_window("main") {
                if launched_in_tray {
                    let _ = window.hide();
                } else {
                    fit_main_window(&window);
                    reveal_when_painted(app);
                }
            }
            Ok(())
        })
        .on_window_event(|window, event| {
            match event {
                tauri::WindowEvent::CloseRequested { api, .. } => {
                    api.prevent_close();
                    let _ = window.hide();
                    let _ = window.app_handle().emit("main-window-hidden", ());
                }
                // Report the native minimize transition immediately. Focus loss
                // alone is ambiguous, and the delayed check can miss quick restores.
                tauri::WindowEvent::Resized(size) => {
                    if size.width == 0 || size.height == 0 || window.is_minimized().unwrap_or(false) {
                        let _ = window.app_handle().emit("main-window-hidden", ());
                    }
                }
                // Minimise does not raise visibilitychange in WebView2. A click on another
                // window is only a focus loss, so wait and count it only when the window
                // is actually minimised or hidden.
                tauri::WindowEvent::Focused(false) => {
                    let app = window.app_handle().clone();
                    std::thread::spawn(move || {
                        std::thread::sleep(std::time::Duration::from_millis(200));
                        if let Some(win) = app.get_webview_window("main") {
                            let minimized = win.is_minimized().unwrap_or(false);
                            let visible = win.is_visible().unwrap_or(true);
                            let tiny = win
                                .outer_size()
                                .map(|size| size.width < 8 || size.height < 8)
                                .unwrap_or(false);
                            if minimized || !visible || tiny {
                                let _ = app.emit("main-window-hidden", ());
                            }
                        }
                    });
                }
                _ => {}
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running Prayer Times");
}

