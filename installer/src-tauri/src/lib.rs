use serde::Serialize;
use serde_json::{json, Value};
use std::{
    collections::HashSet,
    fs,
    io::{self, Write},
    path::{Component, Path, PathBuf},
    sync::atomic::{AtomicU64, Ordering},
};
use tauri::{AppHandle, Manager};

const LIBRARY_NAME: &str = "pulvis";
const MODULES: &[&str] = &["GrainFreeze", "GrainSample", "GrainOsc"];
static TEMP_FILE_SEQUENCE: AtomicU64 = AtomicU64::new(0);
const BUNDLED_INDEX: &[u8] = include_bytes!("../../../_index.json");
const BUNDLED_FILES: &[(&str, &[u8])] = &[
    (
        "runtime/PulvisRuntime.js",
        include_bytes!("../../../runtime/PulvisRuntime.js"),
    ),
    (
        "modules/GrainFreeze.js",
        include_bytes!("../../../modules/GrainFreeze.js"),
    ),
    (
        "modules/GrainFreeze.txt",
        include_bytes!("../../../modules/GrainFreeze.txt"),
    ),
    (
        "modules/GrainSample.js",
        include_bytes!("../../../modules/GrainSample.js"),
    ),
    (
        "modules/GrainSample.txt",
        include_bytes!("../../../modules/GrainSample.txt"),
    ),
    (
        "modules/GrainOsc.js",
        include_bytes!("../../../modules/GrainOsc.js"),
    ),
    (
        "modules/GrainOsc.txt",
        include_bytes!("../../../modules/GrainOsc.txt"),
    ),
    ("_meta.json", include_bytes!("../../../_meta.json")),
    ("README.md", include_bytes!("../../../README.md")),
    (
        "README.zh-CN.md",
        include_bytes!("../../../README.zh-CN.md"),
    ),
    ("README.ru.md", include_bytes!("../../../README.ru.md")),
    ("SOURCES.md", include_bytes!("../../../SOURCES.md")),
    ("LICENSE", include_bytes!("../../../LICENSE")),
    (
        "assets/pulvis-icon.png",
        include_bytes!("../../../assets/pulvis-icon.png"),
    ),
    (
        "assets/pulvis-social-preview.png",
        include_bytes!("../../../assets/pulvis-social-preview.png"),
    ),
    (
        "assets/pulvis-header-en.png",
        include_bytes!("../../../assets/pulvis-header-en.png"),
    ),
    (
        "assets/pulvis-header-zh-CN.png",
        include_bytes!("../../../assets/pulvis-header-zh-CN.png"),
    ),
    (
        "assets/pulvis-header-ru.png",
        include_bytes!("../../../assets/pulvis-header-ru.png"),
    ),
    (
        "examples/pulvis-demo.json",
        include_bytes!("../../../examples/pulvis-demo.json"),
    ),
];

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct InstallerStatus {
    installed: bool,
    version: Option<String>,
    required_host_version: Option<String>,
    host_version: Option<String>,
    host_compatible: bool,
    destination: String,
}

fn io_error(error: io::Error) -> String {
    if error.kind() == io::ErrorKind::PermissionDenied {
        "permission-denied".to_owned()
    } else {
        error.to_string()
    }
}

fn is_reparse_point(metadata: &fs::Metadata) -> bool {
    if metadata.file_type().is_symlink() {
        return true;
    }
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        is_windows_reparse_attributes(metadata.file_attributes())
    }
    #[cfg(not(windows))]
    {
        false
    }
}

#[cfg(windows)]
fn is_windows_reparse_attributes(attributes: u32) -> bool {
    const FILE_ATTRIBUTE_REPARSE_POINT: u32 = 0x400;
    attributes & FILE_ATTRIBUTE_REPARSE_POINT != 0
}

fn ensure_directory_entry(path: &Path) -> Result<(), String> {
    match fs::symlink_metadata(path) {
        Ok(metadata) if metadata.is_dir() && !is_reparse_point(&metadata) => return Ok(()),
        Ok(_) => return Err("library-folder-invalid".into()),
        Err(error) if error.kind() == io::ErrorKind::NotFound => (),
        Err(error) => return Err(io_error(error)),
    }

    match fs::create_dir(path) {
        Ok(()) => match fs::symlink_metadata(path) {
            Ok(metadata) if metadata.is_dir() && !is_reparse_point(&metadata) => Ok(()),
            Ok(_) => Err("library-folder-invalid".into()),
            Err(error) => Err(io_error(error)),
        },
        Err(error) if error.kind() == io::ErrorKind::AlreadyExists => {
            match fs::symlink_metadata(path) {
                Ok(metadata) if metadata.is_dir() && !is_reparse_point(&metadata) => Ok(()),
                Ok(_) => Err("library-folder-invalid".into()),
                Err(error) => Err(io_error(error)),
            }
        }
        Err(error) => Err(io_error(error)),
    }
}

fn has_only_managed_components(library: &Path, path: &Path) -> bool {
    path.strip_prefix(library).is_ok_and(|relative| {
        relative
            .components()
            .all(|component| matches!(component, Component::Normal(_)))
    })
}

fn validate_managed_directory_chain(library: &Path, directory: &Path) -> Result<(), String> {
    if !has_only_managed_components(library, directory) {
        return Err("library-folder-invalid".into());
    }
    let metadata = fs::symlink_metadata(library).map_err(io_error)?;
    if !metadata.is_dir() || is_reparse_point(&metadata) {
        return Err("library-folder-invalid".into());
    }

    let relative = directory
        .strip_prefix(library)
        .map_err(|_| "library-folder-invalid")?;
    let mut current = library.to_owned();
    for component in relative.components() {
        current.push(component.as_os_str());
        let metadata = fs::symlink_metadata(&current).map_err(io_error)?;
        if !metadata.is_dir() || is_reparse_point(&metadata) {
            return Err("library-folder-invalid".into());
        }
    }
    Ok(())
}

fn ensure_managed_directory_chain(library: &Path, directory: &Path) -> Result<(), String> {
    if !has_only_managed_components(library, directory) {
        return Err("library-folder-invalid".into());
    }
    if directory == library {
        return ensure_directory_entry(library);
    }
    let parent = directory.parent().ok_or("library-folder-invalid")?;
    ensure_managed_directory_chain(library, parent)?;
    ensure_directory_entry(directory)
}

fn write_file_atomic(library: &Path, path: &Path, contents: &[u8]) -> Result<(), String> {
    let parent = path.parent().ok_or("library-folder-invalid")?;
    let file_name = path.file_name().ok_or("library-folder-invalid")?;
    if !has_only_managed_components(library, path) {
        return Err("library-folder-invalid".into());
    }
    ensure_managed_directory_chain(library, parent)?;
    match fs::symlink_metadata(path) {
        Ok(metadata) if metadata.is_file() && !is_reparse_point(&metadata) => (),
        Ok(_) => return Err("library-folder-invalid".into()),
        Err(error) if error.kind() == io::ErrorKind::NotFound => (),
        Err(error) => return Err(io_error(error)),
    }
    #[cfg(unix)]
    let existing_permissions = fs::symlink_metadata(path)
        .ok()
        .filter(|metadata| metadata.is_file() && !is_reparse_point(metadata))
        .map(|metadata| metadata.permissions());

    let mut temp_path = None;
    let mut temp_file = None;
    for _ in 0..64 {
        let sequence = TEMP_FILE_SEQUENCE.fetch_add(1, Ordering::Relaxed);
        let candidate = parent.join(format!(
            ".{}.pulvis-{}-{sequence}.tmp",
            file_name.to_string_lossy(),
            std::process::id(),
        ));
        match fs::OpenOptions::new().write(true).create_new(true).open(&candidate) {
            Ok(file) => {
                temp_path = Some(candidate);
                temp_file = Some(file);
                break;
            }
            Err(error) if error.kind() == io::ErrorKind::AlreadyExists => continue,
            Err(error) => return Err(io_error(error)),
        }
    }
    let temp_path = temp_path.ok_or("temporary-file-collision")?;
    let mut temp_file = temp_file.ok_or("temporary-file-unavailable")?;
    if let Err(error) = temp_file.write_all(contents) {
        drop(temp_file);
        let _ = fs::remove_file(&temp_path);
        return Err(io_error(error));
    }
    #[cfg(unix)]
    if let Some(permissions) = existing_permissions {
        if let Err(error) = temp_file.set_permissions(permissions) {
            drop(temp_file);
            let _ = fs::remove_file(&temp_path);
            return Err(io_error(error));
        }
    }
    if let Err(error) = temp_file.sync_all() {
        drop(temp_file);
        let _ = fs::remove_file(&temp_path);
        return Err(io_error(error));
    }
    drop(temp_file);

    if let Err(error) = ensure_managed_directory_chain(library, parent) {
        let _ = fs::remove_file(&temp_path);
        return Err(error);
    }

    if let Err(error) = fs::rename(&temp_path, path) {
        let _ = fs::remove_file(&temp_path);
        return Err(io_error(error));
    }
    #[cfg(unix)]
    if let Err(error) = fs::File::open(parent).and_then(|directory| directory.sync_all()) {
        return Err(io_error(error));
    }
    Ok(())
}

fn installed_version(path: &Path) -> Option<String> {
    let metadata_path = path.join("_meta.json");
    if !managed_file_is_regular(path, &metadata_path) {
        return None;
    }
    let file_type = fs::symlink_metadata(&metadata_path).ok()?;
    if !file_type.is_file() || is_reparse_point(&file_type) {
        return None;
    }
    let bytes = fs::read(metadata_path).ok()?;
    let value: Value = serde_json::from_slice(&bytes).ok()?;
    value.get("version")?.as_str().map(str::to_owned)
}

fn managed_file_is_regular(library: &Path, path: &Path) -> bool {
    if !has_only_managed_components(library, path) {
        return false;
    }
    let Some(parent) = path.parent() else {
        return false;
    };
    validate_managed_directory_chain(library, parent).is_ok()
        && fs::symlink_metadata(path)
            .ok()
            .is_some_and(|metadata| metadata.is_file() && !is_reparse_point(&metadata))
}

fn remove_if_bundled(library: &Path, path: &Path, expected: &[u8]) -> Result<(), String> {
    match fs::symlink_metadata(path) {
        Ok(metadata) if metadata.is_file() && !is_reparse_point(&metadata) => (),
        Ok(_) => return Ok(()),
        Err(error) if error.kind() == io::ErrorKind::NotFound => return Ok(()),
        Err(error) => return Err(io_error(error)),
    }
    validate_managed_directory_chain(
        library,
        path.parent().ok_or("library-folder-invalid")?,
    )?;
    match fs::read(path) {
        Ok(contents) if contents == expected => fs::remove_file(path).map_err(io_error),
        Ok(_) => Ok(()),
        Err(error) if error.kind() == io::ErrorKind::NotFound => Ok(()),
        Err(error) => Err(io_error(error)),
    }
}

fn user_library_directory(app: &AppHandle, name: &str) -> Result<PathBuf, String> {
    let documents = app.path().document_dir().map_err(|error| error.to_string())?;
    Ok(plugin_directory(&documents, name))
}

fn plugin_directory(documents: &Path, name: &str) -> PathBuf {
    documents.join("CsModular").join("libraries").join(name)
}

fn host_compatibility(_libraries: &Path) -> Result<(String, Option<String>, bool), String> {
    host_compatibility_version(installed_host_version())
}

fn host_compatibility_version(detected: Option<String>) -> Result<(String, Option<String>, bool), String> {
    let meta: Value = serde_json::from_slice(include_bytes!("../../../_meta.json"))
        .map_err(|e| e.to_string())?;
    let required = meta.get("csmodularVersion").and_then(Value::as_str)
        .ok_or("Missing CsModular version in Pulvis metadata")?;
    let compatible = detected.as_deref() == Some(required);
    Ok((required.to_owned(), detected, compatible))
}

#[cfg(target_os = "macos")]
fn installed_host_version() -> Option<String> {
    let home = std::env::var_os("HOME").map(PathBuf::from)?;
    let apps = [PathBuf::from("/Applications/CsModular.app"), home.join("Applications/CsModular.app")];
    for app in apps {
        let plist = app.join("Contents/Info.plist");
        if !plist.is_file() { continue; }
        let output = std::process::Command::new("/usr/libexec/PlistBuddy")
            .args(["-c", "Print :CFBundleShortVersionString"])
            .arg(plist).output().ok()?;
        if output.status.success() {
            let value = String::from_utf8_lossy(&output.stdout).trim().to_owned();
            if !value.is_empty() { return Some(value); }
        }
    }
    None
}

#[cfg(target_os = "linux")]
fn installed_host_version() -> Option<String> {
    let output = std::process::Command::new("dpkg-query")
        .args(["-W", "-f=${Version}", "csmodular"]).output().ok()?;
    if !output.status.success() { return None; }
    let value = String::from_utf8_lossy(&output.stdout).trim().to_owned();
    let normalized = value.split_once('-').map_or(value.as_str(), |(release, _)| release);
    Some(normalized.to_owned())
}

#[cfg(target_os = "windows")]
fn installed_host_version() -> Option<String> {
    let script = r#"$c=@();foreach($b in @($env:LOCALAPPDATA,$env:ProgramFiles,${env:ProgramFiles(x86)})){if($b){$c+=@((Join-Path $b 'Programs\CsModular\CsModular.exe'),(Join-Path $b 'CsModular\CsModular.exe'))}};foreach($r in @('HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall','HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall','HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall')){if(Test-Path $r){foreach($k in Get-ChildItem $r -ErrorAction SilentlyContinue){$p=Get-ItemProperty $k.PSPath -ErrorAction SilentlyContinue;if([string]$p.DisplayName -match '(?i)CsModular' -and $p.InstallLocation){$c+=Join-Path $p.InstallLocation 'CsModular.exe'}}}};foreach($p in $c){if(Test-Path -LiteralPath $p){$v=(Get-Item -LiteralPath $p).VersionInfo.ProductVersion;if($v){$v;exit 0}}}"#;
    let output = std::process::Command::new("powershell.exe")
        .args(["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", script])
        .output().ok()?;
    if !output.status.success() { return None; }
    let value = String::from_utf8_lossy(&output.stdout).trim().to_owned();
    if value.is_empty() { return None; }
    let parts: Vec<_> = value.split('.').collect();
    if parts.len() == 4 && parts[3] == "0" { Some(parts[..3].join(".")) } else { Some(value) }
}

#[cfg(not(any(target_os = "macos", target_os = "linux", target_os = "windows")))]
fn installed_host_version() -> Option<String> { None }

fn status(app: &AppHandle, _libraries_directory: Option<&str>) -> Result<InstallerStatus, String> {
    let destination = user_library_directory(app, LIBRARY_NAME)?;
    let (required, detected, compatible) = host_compatibility(&destination)?;
    let installed = BUNDLED_FILES.iter().all(|(name, contents)| {
        let path = destination.join(name);
        managed_file_is_regular(&destination, &path)
            && fs::read(path).ok().as_deref() == Some(*contents)
    }) && managed_file_is_regular(&destination, &destination.join("_index.json"));
    let version = installed_version(&destination);
    Ok(InstallerStatus {
        installed,
        version,
        required_host_version: Some(required),
        host_version: detected,
        host_compatible: compatible,
        destination: destination.to_string_lossy().into_owned(),
    })
}

fn module_name(value: &Value) -> Option<&str> {
    value.as_str().or_else(|| value.get("name")?.as_str())
}

fn update_index(library: &Path, path: &Path, bundled_index: &[u8], remove_plugin: bool) -> Result<(), String> {
    if !has_only_managed_components(library, path) {
        return Err("library-folder-invalid".into());
    }
    let bundled: Value = serde_json::from_slice(bundled_index).map_err(|error| error.to_string())?;
    let bundled_modules = bundled
        .get("modules")
        .and_then(Value::as_array)
        .cloned()
        .unwrap_or_default();
    let plugin_names: HashSet<&str> = MODULES.iter().copied().collect();

    let mut current: Value = match fs::symlink_metadata(path) {
        Ok(metadata) if metadata.is_file() && !is_reparse_point(&metadata) => {
            validate_managed_directory_chain(
                library,
                path.parent().ok_or("library-folder-invalid")?,
            )?;
            let bytes = fs::read(path).map_err(io_error)?;
            serde_json::from_slice(&bytes).map_err(|error| error.to_string())?
        }
        Ok(_) => return Err("library-folder-invalid".into()),
        Err(error) if error.kind() == io::ErrorKind::NotFound => json!({ "modules": [] }),
        Err(error) => return Err(io_error(error)),
    };
    let modules = current
        .get_mut("modules")
        .and_then(Value::as_array_mut)
        .ok_or_else(|| "The library index has an invalid modules list.".to_owned())?;
    modules.retain(|entry| !module_name(entry).is_some_and(|name| plugin_names.contains(name)));
    if !remove_plugin {
        modules.extend(bundled_modules);
    }

    if modules.is_empty() {
        match fs::symlink_metadata(path) {
            Ok(metadata) if metadata.is_file() && !is_reparse_point(&metadata) => {
                fs::remove_file(path).map_err(io_error)?;
            }
            Ok(_) => return Err("library-folder-invalid".into()),
            Err(error) if error.kind() == io::ErrorKind::NotFound => (),
            Err(error) => return Err(io_error(error)),
        }
    } else {
        let bytes = serde_json::to_vec_pretty(&current).map_err(|error| error.to_string())?;
        write_file_atomic(library, path, &bytes)?;
    }
    Ok(())
}

fn has_other_modules(library: &Path, index_path: &Path) -> bool {
    if !managed_file_is_regular(library, index_path) {
        return false;
    }
    let Ok(metadata) = fs::symlink_metadata(index_path) else {
        return false;
    };
    if !metadata.is_file() || is_reparse_point(&metadata) {
        return false;
    }
    let Ok(bytes) = fs::read(index_path) else {
        return false;
    };
    let Ok(index) = serde_json::from_slice::<Value>(&bytes) else {
        return false;
    };
    index
        .get("modules")
        .and_then(Value::as_array)
        .is_some_and(|modules| !modules.is_empty())
}

fn remove_file_if_present(library: &Path, path: &Path) -> Result<(), String> {
    match fs::symlink_metadata(path) {
        Ok(metadata) if metadata.is_file() && !is_reparse_point(&metadata) => {
            validate_managed_directory_chain(
                library,
                path.parent().ok_or("library-folder-invalid")?,
            )?;
            fs::remove_file(path).map_err(io_error)?;
        }
        Ok(_) => (),
        Err(error) if error.kind() == io::ErrorKind::NotFound => (),
        Err(error) => return Err(io_error(error)),
    }
    Ok(())
}

fn remove_directory_if_empty(library: &Path, path: &Path) {
    if !has_only_managed_components(library, path) {
        return;
    }
    let Ok(metadata) = fs::symlink_metadata(path) else {
        return;
    };
    if !metadata.is_dir() || is_reparse_point(&metadata) {
        return;
    }
    if path != library {
        let Some(parent) = path.parent() else {
            return;
        };
        if validate_managed_directory_chain(library, parent).is_err() {
            return;
        }
    }
    let is_empty = fs::read_dir(path)
        .ok()
        .and_then(|mut entries| entries.next())
        .is_none();
    if is_empty {
        let _ = fs::remove_dir(path);
    }
}

fn remove_plugin_files(path: &Path, bundled_index: &[u8]) -> Result<(), String> {
    let index_path = path.join("_index.json");
    if managed_file_is_regular(path, &index_path) {
        update_index(path, &index_path, bundled_index, true)?;
    }

    let keep_metadata = has_other_modules(path, &index_path);
    for (relative, expected) in BUNDLED_FILES {
        if *relative == "_meta.json" && keep_metadata {
            continue;
        }
        let target = path.join(relative);
        remove_if_bundled(path, &target, expected)?;
    }

    remove_directory_if_empty(path, &path.join("modules"));
    remove_directory_if_empty(path, &path.join("assets"));
    remove_directory_if_empty(path, &path.join("examples"));
    remove_directory_if_empty(path, path);
    Ok(())
}

fn detect_libraries_directory(app: &AppHandle) -> Result<Option<String>, String> {
    let destination = user_library_directory(app, LIBRARY_NAME)?;
    let libraries = destination.parent().ok_or("library-folder-invalid")?;
    Ok(Some(libraries.to_string_lossy().into_owned()))
}

#[tauri::command]
fn installer_status(app: AppHandle, libraries_directory: Option<String>) -> Result<InstallerStatus, String> {
    status(&app, libraries_directory.as_deref())
}

#[tauri::command]
fn detect_host_libraries_directory(app: AppHandle) -> Result<Option<String>, String> {
    detect_libraries_directory(&app)
}

#[tauri::command]
fn system_locale() -> String {
    ["LC_ALL", "LC_MESSAGES", "LANGUAGE", "LANG"]
        .into_iter()
        .find_map(|name| std::env::var(name).ok().filter(|value| !value.is_empty()))
        .unwrap_or_else(|| "en".to_owned())
}

// Serialize changes to the two registries across installer processes.
struct InstallationLock(PathBuf);
impl InstallationLock {
    fn acquire(libraries: &Path) -> Result<Self, String> {
        let path = libraries.join(".pulvis-install-lock");
        fs::create_dir(&path).map_err(io_error)?;
        Ok(Self(path))
    }
}
impl Drop for InstallationLock {
    fn drop(&mut self) { let _ = fs::remove_dir(&self.0); }
}

// Save only paths owned or edited by this operation. Unrelated modules can be large.
struct Snapshot {
    files: Vec<(PathBuf, Option<Vec<u8>>)>,
    missing_dirs: Vec<PathBuf>,
}
impl Snapshot {
    fn capture(library: &Path) -> Result<Self, String> {
        let mut paths: Vec<PathBuf> = BUNDLED_FILES.iter().map(|(p, _)| library.join(p)).collect();
        paths.push(library.join("_index.json"));
        let mut files = Vec::new();
        let mut missing_dirs = Vec::new();
        for path in paths {
            for parent in path.ancestors().skip(1).take_while(|p| *p != library.parent().unwrap_or(library)) {
                match fs::symlink_metadata(parent) {
                    Ok(meta) if meta.is_dir() && !is_reparse_point(&meta) => (),
                    Ok(_) => return Err("library-folder-invalid".into()),
                    Err(e) if e.kind() == io::ErrorKind::NotFound => {
                        if !missing_dirs.iter().any(|p: &PathBuf| p == parent) { missing_dirs.push(parent.to_owned()); }
                    }
                    Err(e) => return Err(io_error(e)),
                }
            }
            let bytes = match fs::symlink_metadata(&path) {
                Ok(meta) if meta.is_file() && !is_reparse_point(&meta) => Some(fs::read(&path).map_err(io_error)?),
                Ok(_) => return Err("library-folder-invalid".into()),
                Err(e) if e.kind() == io::ErrorKind::NotFound => None,
                Err(e) => return Err(io_error(e)),
            };
            files.push((path, bytes));
        }
        missing_dirs.sort_by_key(|p| std::cmp::Reverse(p.components().count()));
        Ok(Self { files, missing_dirs })
    }
    fn restore(self, destination: &Path) -> Result<(), String> {
        for (path, bytes) in self.files {
            match bytes {
                Some(bytes) => {
                    match fs::symlink_metadata(&path) {
                        Ok(metadata) if metadata.is_file() && !is_reparse_point(&metadata) => {
                            if fs::read(&path).ok().as_deref() == Some(bytes.as_slice()) { continue; }
                        }
                        Ok(_) => return Err("library-folder-invalid".into()),
                        Err(error) if error.kind() == io::ErrorKind::NotFound => (),
                        Err(error) => return Err(io_error(error)),
                    }
                    write_file_atomic(destination, &path, &bytes)?;
                }
                None => remove_file_if_present(destination, &path)?,
            }
        }
        for dir in self.missing_dirs {
            remove_directory_if_empty(destination, &dir);
        }
        Ok(())
    }
}

#[tauri::command]
fn install_plugin(app: AppHandle, libraries_directory: Option<String>) -> Result<InstallerStatus, String> {
    let _ = libraries_directory;
    let destination = user_library_directory(&app, LIBRARY_NAME)?;
    install_at(&destination, installed_host_version())?;
    status(&app, None)
}

fn install_at(destination: &Path, host_version: Option<String>) -> Result<(), String> {
    let parent = destination.parent().ok_or("library-folder-invalid")?;
    let (required, detected, compatible) = host_compatibility_version(host_version)?;
    if !compatible {
        return Err(format!("host-version-mismatch|{}|{}", required, detected.unwrap_or_default()));
    }
    fs::create_dir_all(parent).map_err(io_error)?;
    let _lock = InstallationLock::acquire(parent)?;
    let snapshot = Snapshot::capture(destination)?;
    let result = (|| -> Result<(), String> {
        ensure_managed_directory_chain(destination, destination)?;

        for (relative, contents) in BUNDLED_FILES {
            let target = destination.join(relative);
            write_file_atomic(destination, &target, contents)?;
        }

        update_index(destination, &destination.join("_index.json"), BUNDLED_INDEX, false)?;
        Ok(())
    })();
    if let Err(error) = result {
        snapshot.restore(destination)?;
        return Err(error);
    }
    Ok(())
}

#[tauri::command]
fn uninstall_plugin(app: AppHandle, libraries_directory: Option<String>) -> Result<InstallerStatus, String> {
    let _ = libraries_directory;
    let destination = user_library_directory(&app, LIBRARY_NAME)?;
    uninstall_at(&destination)?;
    status(&app, None)
}

fn uninstall_at(destination: &Path) -> Result<(), String> {
    let parent = destination.parent().ok_or("library-folder-invalid")?.to_owned();
    if !destination.exists() { return Ok(()); }
    let _lock = InstallationLock::acquire(&parent)?;
    if !destination.exists() { return Ok(()); }
    let snapshot = Snapshot::capture(destination)?;
    let result = (|| -> Result<(), String> {
        remove_plugin_files(destination, BUNDLED_INDEX)?;
        Ok(())
    })();
    if let Err(error) = result {
        snapshot.restore(destination)?;
        return Err(error);
    }
    Ok(())
}

#[tauri::command]
fn open_compatibility_page(target: &str) -> Result<(), String> {
    let url = match target {
        "host" => "https://github.com/gleb812/csmodular/releases",
        "plugin" => "https://github.com/NJyutong/csmodular-pulvis/releases",
        _ => return Err("Unknown compatibility page".to_owned()),
    };
    #[cfg(target_os = "windows")]
    let mut command = {
        let mut cmd = std::process::Command::new("rundll32.exe");
        cmd.arg("url.dll,FileProtocolHandler");
        cmd
    };
    #[cfg(target_os = "macos")]
    let mut command = std::process::Command::new("/usr/bin/open");
    #[cfg(not(any(target_os = "windows", target_os = "macos")))]
    let mut command = std::process::Command::new("xdg-open");
    command.arg(url).spawn().map_err(io_error)?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            installer_status,
            detect_host_libraries_directory,
            system_locale,
            open_compatibility_page,
            install_plugin,
            uninstall_plugin
        ])
        .run(tauri::generate_context!())
        .expect("error while running Pulvis Installer");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn atomic_install_does_not_overwrite_hard_link_targets() {
        let root = std::env::temp_dir().join(format!("pulvis-atomic-hardlink-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        fs::create_dir_all(&root).unwrap();
        let external = root.join("external.txt");
        let managed = root.join("managed.txt");
        fs::write(&external, b"user data").unwrap();
        fs::hard_link(&external, &managed).unwrap();

        write_file_atomic(&root, &managed, b"Pulvis payload").unwrap();

        assert_eq!(fs::read(&external).unwrap(), b"user data");
        assert_eq!(fs::read(&managed).unwrap(), b"Pulvis payload");
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn atomic_install_rejects_parent_traversal() {
        let root = std::env::temp_dir().join(format!("pulvis-parent-traversal-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        let library = root.join("pulvis");
        fs::create_dir_all(&library).unwrap();
        let escaped = library.join("..").join("outside.txt");

        assert_eq!(write_file_atomic(&library, &escaped, b"payload").unwrap_err(), "library-folder-invalid");
        assert!(!root.join("outside.txt").exists());
        fs::remove_dir_all(root).unwrap();
    }

    #[cfg(unix)]
    #[test]
    fn snapshot_rejects_symlinks_at_managed_file_paths() {
        use std::os::unix::fs::symlink;

        let root = std::env::temp_dir().join(format!("pulvis-managed-symlink-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        let library = root.join("Documents/CsModular/libraries/pulvis");
        fs::create_dir_all(library.join("runtime")).unwrap();
        let external = root.join("outside.txt");
        fs::write(&external, b"user data").unwrap();
        symlink(&external, library.join("runtime/PulvisRuntime.js")).unwrap();

        let error = Snapshot::capture(&library).err().unwrap();
        assert_eq!(error, "library-folder-invalid");
        assert_eq!(fs::read(&external).unwrap(), b"user data");
        fs::remove_dir_all(root).unwrap();
    }

    #[cfg(unix)]
    #[test]
    fn atomic_install_rejects_symlink_parent_directories() {
        use std::os::unix::fs::symlink;

        let root = std::env::temp_dir().join(format!("pulvis-parent-symlink-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        let external = root.join("external");
        fs::create_dir_all(&external).unwrap();
        let plugin_parent = root.join("plugin-parent");
        symlink(&external, &plugin_parent).unwrap();
        let target = plugin_parent.join("managed.txt");

        assert_eq!(write_file_atomic(&root, &target, b"payload").unwrap_err(), "library-folder-invalid");
        assert!(!external.join("managed.txt").exists());
        fs::remove_dir_all(root).unwrap();
    }

    #[cfg(unix)]
    #[test]
    fn atomic_install_rejects_symlink_file_targets() {
        use std::os::unix::fs::symlink;

        let root = std::env::temp_dir().join(format!("pulvis-file-symlink-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        let library = root.join("pulvis");
        fs::create_dir_all(&library).unwrap();
        let external = root.join("external.txt");
        fs::write(&external, b"user data").unwrap();
        symlink(&external, library.join("managed.txt")).unwrap();

        assert_eq!(
            write_file_atomic(&library, &library.join("managed.txt"), b"replacement").unwrap_err(),
            "library-folder-invalid"
        );
        assert_eq!(fs::read(&external).unwrap(), b"user data");
        fs::remove_dir_all(root).unwrap();
    }

    #[cfg(unix)]
    #[test]
    fn status_rejects_symlinked_managed_directories() {
        use std::os::unix::fs::symlink;

        let root = std::env::temp_dir().join(format!("pulvis-status-symlink-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        let library = root.join("pulvis");
        let external = root.join("external");
        fs::create_dir_all(&library).unwrap();
        fs::create_dir_all(&external).unwrap();
        fs::write(external.join("GrainOsc.js"), b"outside").unwrap();
        symlink(&external, library.join("modules")).unwrap();

        assert!(!managed_file_is_regular(&library, &library.join("modules/GrainOsc.js")));
        fs::remove_dir_all(root).unwrap();
    }

    #[cfg(windows)]
    #[test]
    fn windows_reparse_attribute_is_detected() {
        assert!(is_windows_reparse_attributes(0x400));
        assert!(is_windows_reparse_attributes(0x400 | 0x10));
        assert!(!is_windows_reparse_attributes(0x10));
    }

    #[cfg(unix)]
    #[test]
    fn atomic_install_preserves_managed_file_permissions() {
        use std::os::unix::fs::PermissionsExt;

        let root = std::env::temp_dir().join(format!("pulvis-atomic-mode-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        fs::create_dir_all(&root).unwrap();
        let target = root.join("managed.txt");
        fs::write(&target, b"old payload").unwrap();
        fs::set_permissions(&target, fs::Permissions::from_mode(0o600)).unwrap();

        write_file_atomic(&root, &target, b"new payload").unwrap();

        assert_eq!(fs::metadata(&target).unwrap().permissions().mode() & 0o777, 0o600);
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn install_uses_user_library_and_never_changes_host_files() {
        let root = std::env::temp_dir().join(format!("pulvis-user-library-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        let documents = root.join("Documents");
        let destination = plugin_directory(&documents, LIBRARY_NAME);
        let host_index = root.join("host/public/libraries/_index.json");
        let host_core = root.join("host/public/csound/modules/GrainCore.txt");
        let host_demo = root.join("host/public/patches/pulvis-demo.json");
        for path in [&host_index, &host_core, &host_demo] {
            fs::create_dir_all(path.parent().unwrap()).unwrap();
        }
        fs::write(&host_index, br#"{"libraries":["builtin"]}"#).unwrap();
        fs::write(&host_core, b"host core").unwrap();
        fs::write(&host_demo, b"host demo").unwrap();
        let original_host = [fs::read(&host_index).unwrap(), fs::read(&host_core).unwrap(), fs::read(&host_demo).unwrap()];

        assert!(!host_compatibility_version(Some("0.2.0".into())).unwrap().2);
        assert_eq!(host_compatibility_version(Some("0.1.5".into())).unwrap(), ("0.2.2".into(), Some("0.1.5".into()), false));
        assert!(install_at(&destination, Some("0.1.5".into())).unwrap_err().contains("host-version-mismatch|0.2.2|0.1.5"));
        assert!(!destination.exists(), "Version refusal occurs before creating the user library.");

        fs::create_dir_all(&destination).unwrap();
        fs::write(destination.join("_index.json"), b"invalid").unwrap();
        fs::write(destination.join("README.md"), b"original manual").unwrap();
        assert!(install_at(&destination, Some("0.2.2".into())).is_err());
        assert_eq!(fs::read(destination.join("README.md")).unwrap(), b"original manual");
        assert!(!destination.join("modules").exists(), "Failed installation rolls back plugin files.");
        fs::remove_file(destination.join("_index.json")).unwrap();

        let guard = InstallationLock::acquire(destination.parent().unwrap()).unwrap();
        assert!(install_at(&destination, Some("0.2.2".into())).is_err());
        drop(guard);
        install_at(&destination, Some("0.2.2".into())).unwrap();
        install_at(&destination, Some("0.2.2".into())).unwrap();
        let wrapper = fs::read_to_string(destination.join("modules/GrainOsc.txt")).unwrap();
        assert!(wrapper.contains("#ifndef PULVIS_GRAIN_CORE_INCLUDED"));
        assert!(wrapper.contains("opcode CMGrainCoreExtended"));
        assert!(!destination.join("modules/GrainCore.txt").exists(), "The shared core is bundled inside each wrapper.");

        fs::write(destination.join("modules/UserModule.js"), b"user module").unwrap();
        let mut index: Value = serde_json::from_slice(&fs::read(destination.join("_index.json")).unwrap()).unwrap();
        index["modules"].as_array_mut().unwrap().push(json!({"name":"UserModule"}));
        fs::write(destination.join("_index.json"), serde_json::to_vec(&index).unwrap()).unwrap();
        fs::write(destination.join("README.md"), b"user edits").unwrap();
        uninstall_at(&destination).unwrap();
        assert_eq!(fs::read(destination.join("README.md")).unwrap(), b"user edits");
        assert_eq!(fs::read(destination.join("modules/UserModule.js")).unwrap(), b"user module");
        let remains: Value = serde_json::from_slice(&fs::read(destination.join("_index.json")).unwrap()).unwrap();
        assert_eq!(remains["modules"], json!([{"name":"UserModule"}]));
        assert_eq!(fs::read(&host_index).unwrap(), original_host[0]);
        assert_eq!(fs::read(&host_core).unwrap(), original_host[1]);
        assert_eq!(fs::read(&host_demo).unwrap(), original_host[2]);
        fs::remove_dir_all(root).unwrap();
    }
}
