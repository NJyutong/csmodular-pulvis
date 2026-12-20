#!/usr/bin/env python3
"""Install Pulvis in the active user's CsModular library on Linux."""

import base64
import hashlib
import json
import os
import re
import shlex
import stat as statmod
import subprocess
import sys
import tempfile
from pathlib import Path
try:
    import pwd
except ImportError:  # Keeps source-level package tests runnable on Windows.
    pwd = None

PAYLOAD_ROOT = Path(os.environ.get("PULVIS_PAYLOAD_DIR", "/usr/share/pulvis/payload"))
STATE_FILE = Path("/var/lib/pulvis/user-install.json")
LIBRARY_NAME = "pulvis"
INVENTORY_FILE = "_pulvis-installed-sha256.json"
MODULE_IDS = ("GrainFreeze", "GrainSample", "GrainOsc")
DOWNLOAD_HOST = "https://github.com/gleb812/csmodular/releases"
DOWNLOAD_PLUGIN = "https://github.com/NJyutong/csmodular-pulvis/releases"
OWNED_FILES = (
    'runtime/PulvisRuntime.js',
    "modules/GrainFreeze.js", "modules/GrainFreeze.txt",
    "modules/GrainSample.js", "modules/GrainSample.txt",
    "modules/GrainOsc.js", "modules/GrainOsc.txt",
    "_meta.json", "README.md", "README.zh-CN.md", "README.ru.md",
    "SOURCES.md", "LICENSE", "assets/pulvis-icon.png",
    "assets/pulvis-header-en.png", "assets/pulvis-social-preview.png",
    "assets/pulvis-header-zh-CN.png", "assets/pulvis-header-ru.png",
    "examples/pulvis-demo.json",
)
REQUIRED_HASHED_PAYLOAD = (
    'runtime/PulvisRuntime.js',
    "_index.json", "_meta.json",
    "modules/GrainFreeze.js", "modules/GrainFreeze.txt",
    "modules/GrainSample.js", "modules/GrainSample.txt",
    "modules/GrainOsc.js", "modules/GrainOsc.txt",
    "csound/GrainCore.txt", "examples/pulvis-demo.json",
)


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def write_atomic(path: Path, data: bytes, mode: int | None = None,
                 owner: tuple[int, int] | None = None) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(dir=str(path.parent), prefix=f".{path.name}.", suffix=".tmp")
    tmp_path = Path(tmp_name)
    try:
        with os.fdopen(fd, "wb") as handle:
            handle.write(data)
            handle.flush()
            os.fsync(handle.fileno())
        if owner is not None and os.name == "posix":
            os.chown(tmp_path, *owner)
        if mode is not None:
            os.chmod(tmp_path, mode)
        os.replace(tmp_path, path)
    finally:
        if tmp_path.exists():
            tmp_path.unlink(missing_ok=True)


def verify_payload_integrity() -> None:
    manifest_path = PAYLOAD_ROOT / "_manifest.sha256.json"
    if not manifest_path.is_file():
        raise RuntimeError("Integrity check failed: _manifest.sha256.json is missing.")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    files = manifest.get("files")
    if manifest.get("algorithm") != "sha256" or not isinstance(files, dict) or not files:
        raise RuntimeError("Integrity check failed: invalid _manifest.sha256.json.")
    for rel in ("_index.json", *OWNED_FILES, "csound/GrainCore.txt"):
        if not (PAYLOAD_ROOT / rel).is_file():
            raise RuntimeError(f"Integrity check failed: required payload file {rel} is missing.")
    for rel in REQUIRED_HASHED_PAYLOAD:
        if rel not in files:
            raise RuntimeError(f"Integrity check failed: {rel} is missing from the integrity manifest.")
    for rel, expected in files.items():
        relative = Path(rel) if isinstance(rel, str) else Path("..")
        if (not isinstance(rel, str) or not rel or relative.is_absolute()
                or ".." in relative.parts or "\\" in rel):
            raise RuntimeError("Integrity check failed: invalid path in _manifest.sha256.json.")
        if not isinstance(expected, str) or not re.fullmatch(r"[0-9a-fA-F]{64}", expected):
            raise RuntimeError(f"Integrity check failed: invalid SHA-256 digest for {rel}.")
        candidate = PAYLOAD_ROOT / rel
        if candidate.is_file() and sha256_bytes(candidate.read_bytes()) != expected.lower():
            raise RuntimeError(f"Integrity check failed: {rel} has been modified.")


def _session_uid() -> int | None:
    for key in ("PULVIS_TARGET_UID", "PKEXEC_UID", "SUDO_UID"):
        value = os.environ.get(key, "")
        if value.isdigit() and int(value) != 0:
            return int(value)
    if os.geteuid() != 0:
        return os.getuid()

    # WSLg starts Linux desktop apps as the distro's default user, which may be
    # root, without creating a systemd-logind session. In that case the process
    # environment identifies the actual graphical user session.
    if (os.environ.get("WSL_DISTRO_NAME")
            and os.environ.get("WSL2_GUI_APPS_ENABLED") == "1"
            and os.environ.get("WAYLAND_DISPLAY")):
        return os.getuid()

    try:
        sessions = subprocess.run(
            ["loginctl", "list-sessions", "--no-legend", "--no-pager"],
            check=True, text=True, capture_output=True, timeout=5,
        ).stdout.splitlines()
        for line in sessions:
            fields = line.split()
            if not fields:
                continue
            details = subprocess.run(
                ["loginctl", "show-session", fields[0], "-p", "Name", "-p", "Active", "-p", "Remote", "-p", "Seat"],
                check=True, text=True, capture_output=True, timeout=5,
            ).stdout
            values = dict(item.split("=", 1) for item in details.splitlines() if "=" in item)
            if values.get("Active") == "yes" and values.get("Remote") == "no" and values.get("Seat"):
                try:
                    return pwd.getpwnam(values["Name"]).pw_uid
                except KeyError:
                    continue
    except (OSError, subprocess.SubprocessError):
        pass
    return None


def active_user():
    if pwd is None:
        raise RuntimeError("Linux user lookup is unavailable on this platform.")
    uid = _session_uid()
    if uid is None:
        raise RuntimeError("Could not identify the desktop user. Install Pulvis from that user's session.")
    return pwd.getpwuid(uid)


def documents_directory(home: Path) -> Path:
    config = home / ".config/user-dirs.dirs"
    if config.is_file():
        for line in config.read_text(encoding="utf-8", errors="replace").splitlines():
            match = re.match(r"\s*XDG_DOCUMENTS_DIR\s*=\s*(.+?)\s*$", line)
            if match:
                try:
                    parts = shlex.split(match.group(1))
                    if parts:
                        value = parts[0].replace("${HOME}", str(home)).replace("$HOME", str(home))
                        if value.startswith("~/"):
                            value = str(home / value[2:])
                        path = Path(value)
                        if not path.is_absolute():
                            path = home / path
                        return path
                except ValueError:
                    break
    return home / "Documents"


def ensure_documents_directory_config(user, backup) -> dict | None:
    """Make the fallback Documents path visible to Tauri's XDG resolver."""
    home = Path(user.pw_dir)
    config = home / ".config/user-dirs.dirs"
    original = config.read_bytes() if config.is_file() else None
    original_metadata = config.stat() if original is not None else None
    text = original.decode("utf-8", errors="replace") if original is not None else ""
    for line in text.splitlines():
        match = re.match(r"\s*XDG_DOCUMENTS_DIR\s*=\s*(.+?)\s*$", line)
        if match:
            try:
                if shlex.split(match.group(1)):
                    return None
            except ValueError:
                continue

    contents = text.encode("utf-8")
    if contents and not contents.endswith((b"\n", b"\r")):
        contents += b"\n"
    contents += b'XDG_DOCUMENTS_DIR="$HOME/Documents"\n'
    backup(config)
    config_parent_exists = config.parent.exists()
    owner = None
    if user is not None and hasattr(user, "pw_uid") and hasattr(user, "pw_gid"):
        owner = (user.pw_uid, user.pw_gid)
    mode = statmod.S_IMODE(original_metadata.st_mode) if original_metadata else 0o644
    write_atomic(config, contents, mode=mode, owner=owner)
    if (user is not None and hasattr(user, "pw_uid") and hasattr(user, "pw_gid")
            and hasattr(os, "geteuid") and os.geteuid() == 0):
        if not config_parent_exists:
            os.chown(config.parent, user.pw_uid, user.pw_gid)
        os.chown(config, user.pw_uid, user.pw_gid)
    return {
        "path": str(config.resolve()),
        "previousContent": base64.b64encode(original).decode("ascii") if original is not None else None,
        "previousMode": statmod.S_IMODE(original_metadata.st_mode) if original_metadata else None,
        "previousUid": original_metadata.st_uid if original_metadata else None,
        "previousGid": original_metadata.st_gid if original_metadata else None,
        "installedSha256": sha256_bytes(contents),
    }


def prior_documents_directory_config(plugin_dir: Path) -> dict | None:
    if not STATE_FILE.is_file():
        return None
    try:
        saved = json.loads(STATE_FILE.read_text(encoding="utf-8"))
        state = saved.get("documentsConfig")
        if not isinstance(state, dict):
            return None
        config = Path(state.get("path", "")).resolve()
        expected = plugin_dir.resolve().parents[3] / ".config/user-dirs.dirs"
        if config != expected.resolve() or not config.is_file():
            return None
        if sha256_bytes(config.read_bytes()) != state.get("installedSha256"):
            return None
        return state
    except (OSError, ValueError, IndexError):
        return None


def restore_documents_directory_config(plugin_dir: Path, state: dict | None) -> None:
    if not isinstance(state, dict):
        return
    try:
        config = Path(state.get("path", "")).resolve()
        expected = plugin_dir.resolve().parents[3] / ".config/user-dirs.dirs"
        if config != expected.resolve() or not config.is_file():
            return
        if sha256_bytes(config.read_bytes()) != state.get("installedSha256"):
            return
        previous = state.get("previousContent")
        if previous is None:
            config.unlink()
            try:
                config.parent.rmdir()
            except OSError:
                pass
        else:
            mode = state.get("previousMode")
            uid = state.get("previousUid")
            gid = state.get("previousGid")
            metadata = config.stat()
            write_atomic(
                config,
                base64.b64decode(previous, validate=True),
                mode=mode if isinstance(mode, int) else statmod.S_IMODE(metadata.st_mode),
                owner=(uid, gid) if isinstance(uid, int) and isinstance(gid, int) else (metadata.st_uid, metadata.st_gid),
            )
    except (OSError, ValueError, IndexError):
        return


def user_plugin_directory(user=None) -> Path:
    user = user or active_user()
    return documents_directory(Path(user.pw_dir)) / "CsModular" / "libraries" / LIBRARY_NAME


def installed_host_version() -> str | None:
    try:
        result = subprocess.run(
            ["dpkg-query", "-W", "-f=${Version}", "csmodular"],
            check=True, text=True, capture_output=True, timeout=5,
        )
    except (OSError, subprocess.SubprocessError):
        return None
    version = result.stdout.strip()
    match = re.fullmatch(r"(\d+\.\d+\.\d+)(?:-\d+)?", version)
    return match.group(1) if match else version or None


def version_issue(detected: str | None = None) -> str | None:
    required = json.loads((PAYLOAD_ROOT / "_meta.json").read_text(encoding="utf-8")).get("csmodularVersion")
    if not isinstance(required, str) or not re.fullmatch(r"\d+\.\d+\.\d+", required):
        raise RuntimeError("Missing CsModular version in Pulvis metadata.")
    detected = installed_host_version() if detected is None else detected
    language = (os.environ.get("LC_ALL") or os.environ.get("LC_MESSAGES") or os.environ.get("LANG") or "en")
    language = language.lower().replace("-", "_").split("_")[0].split(".")[0]
    if detected == required:
        return None
    newer = False
    if detected and re.fullmatch(r"\d+\.\d+\.\d+", detected):
        newer = tuple(map(int, detected.split("."))) > tuple(map(int, required.split(".")))
    messages = {
        "en": f"Detected CsModular {detected}." if detected else "Could not read the installed CsModular version.",
        "zh": f"检测到 CsModular {detected}。" if detected else "无法读取已安装的 CsModular 版本。",
        "ru": f"Обнаружен CsModular {detected}." if detected else "Не удалось определить версию установленного CsModular.",
    }
    actions = {
        "en": f"Download Pulvis built for CsModular {detected}." if newer else f"Download CsModular {required}.",
        "zh": f"请下载适用于 CsModular {detected} 的 Pulvis。" if newer else f"请下载 CsModular {required}。",
        "ru": f"Скачайте Pulvis для CsModular {detected}." if newer else f"Скачайте CsModular {required}.",
    }
    url = DOWNLOAD_PLUGIN if newer else DOWNLOAD_HOST
    return f"{messages.get(language, messages['en'])} {actions.get(language, actions['en'])} {url}"


def _module_name(entry: object) -> str | None:
    if isinstance(entry, str):
        return entry
    if isinstance(entry, dict) and isinstance(entry.get("name"), str):
        return entry["name"]
    return None


def _plugin_index(path: Path, payload_index: dict) -> tuple[dict, list]:
    current = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else payload_index.copy()
    modules = current.get("modules")
    if not isinstance(modules, list):
        raise RuntimeError(f"Invalid Pulvis module index: {path}")
    others = [entry for entry in modules if _module_name(entry) not in MODULE_IDS]
    current["modules"] = others + [entry for entry in payload_index["modules"]]
    return current, others


def install_to(plugin_dir: Path, detected_version: str | None = None, owner=None) -> None:
    verify_payload_integrity()
    if issue := version_issue(detected_version):
        raise RuntimeError(issue)
    expected = user_plugin_directory(owner or active_user()).resolve()
    if plugin_dir.resolve() != expected:
        raise RuntimeError(f"Pulvis can only be installed in the active user's Documents library: {expected}")

    index_path = plugin_dir / "_index.json"
    payload_index = json.loads((PAYLOAD_ROOT / "_index.json").read_text(encoding="utf-8"))
    merged_index, _ = _plugin_index(index_path, payload_index)
    backups: dict[Path, tuple[bytes, int, int, int] | None] = {}
    documents_config = prior_documents_directory_config(plugin_dir)

    def backup(path: Path) -> None:
        if path not in backups:
            if path.is_file():
                metadata = path.stat()
                backups[path] = (
                    path.read_bytes(), statmod.S_IMODE(metadata.st_mode), metadata.st_uid, metadata.st_gid,
                )
            else:
                backups[path] = None

    try:
        added_config = ensure_documents_directory_config(owner, backup) if owner is not None else None
        if added_config is not None:
            documents_config = added_config
        for rel in OWNED_FILES:
            target = plugin_dir / rel
            backup(target)
            write_atomic(target, (PAYLOAD_ROOT / rel).read_bytes())
        backup(index_path)
        write_atomic(index_path, (json.dumps(merged_index, indent=2, ensure_ascii=False) + "\n").encode("utf-8"))
        inventory = {rel: sha256_bytes((plugin_dir / rel).read_bytes()) for rel in OWNED_FILES}
        backup(plugin_dir / INVENTORY_FILE)
        write_atomic(plugin_dir / INVENTORY_FILE, (json.dumps(inventory, indent=2) + "\n").encode("utf-8"))
        backup(STATE_FILE)
        state = {"pluginDirectory": str(plugin_dir.resolve())}
        if documents_config is not None:
            state["documentsConfig"] = documents_config
        write_atomic(STATE_FILE, (json.dumps(state, indent=2) + "\n").encode("utf-8"))
        if owner is not None and hasattr(os, "geteuid") and os.geteuid() == 0:
            for directory in (plugin_dir.parents[1], plugin_dir.parent, plugin_dir):
                if directory.exists():
                    os.chown(directory, owner.pw_uid, owner.pw_gid)
            for rel in (*OWNED_FILES, "_index.json", INVENTORY_FILE):
                os.chown(plugin_dir / rel, owner.pw_uid, owner.pw_gid)
    except Exception:
        for path, previous in reversed(list(backups.items())):
            if previous is None:
                path.unlink(missing_ok=True)
            else:
                old, mode, uid, gid = previous
                write_atomic(path, old, mode=mode, owner=(uid, gid))
        raise
    print(f"Installed Pulvis in the user library: {plugin_dir}")


def uninstall_from(plugin_dir: Path) -> None:
    index_path = plugin_dir / "_index.json"
    inventory_path = plugin_dir / INVENTORY_FILE
    if not plugin_dir.is_dir():
        return
    saved_state = {}
    if STATE_FILE.is_file():
        try:
            saved_state = json.loads(STATE_FILE.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            pass
    inventory = json.loads(inventory_path.read_text(encoding="utf-8")) if inventory_path.is_file() else {}
    payload_index = json.loads((PAYLOAD_ROOT / "_index.json").read_text(encoding="utf-8"))
    current = json.loads(index_path.read_text(encoding="utf-8")) if index_path.is_file() else payload_index.copy()
    modules = current.get("modules")
    if isinstance(modules, list):
        others = [entry for entry in modules if _module_name(entry) not in MODULE_IDS]
        if others:
            current["modules"] = others
            write_atomic(index_path, (json.dumps(current, indent=2, ensure_ascii=False) + "\n").encode("utf-8"))
        else:
            index_path.unlink(missing_ok=True)
    for rel in OWNED_FILES:
        path = plugin_dir / rel
        expected = inventory.get(rel)
        if path.is_file() and expected and sha256_bytes(path.read_bytes()) == expected:
            path.unlink()
    inventory_path.unlink(missing_ok=True)
    for directory in (plugin_dir / "modules", plugin_dir / "assets", plugin_dir / "examples", plugin_dir / "runtime", plugin_dir):
        try:
            directory.rmdir()
        except OSError:
            pass
    if saved_state.get("pluginDirectory") == str(plugin_dir.resolve()):
        restore_documents_directory_config(plugin_dir, saved_state.get("documentsConfig"))
        try:
            STATE_FILE.unlink(missing_ok=True)
        except OSError:
            pass
    print(f"Removed Pulvis from the user library: {plugin_dir}")


def main(argv: list[str]) -> int:
    if not argv or argv[0] in ("-h", "--help"):
        print("Usage: pulvis-install [auto-install|auto-uninstall|install|uninstall [user-library-path]]")
        return 0
    command = argv[0]
    if command in ("auto-install", "install"):
        user = active_user()
        expected = user_plugin_directory(user).resolve()
        plugin_dir = Path(argv[1]).expanduser().resolve() if len(argv) > 1 else expected
        if plugin_dir != expected:
            raise RuntimeError(f"Pulvis can only be installed in the active user's Documents library: {expected}")
        install_to(plugin_dir, owner=user)
        return 0
    if command in ("auto-uninstall", "uninstall"):
        plugin_dir = None
        if len(argv) > 1:
            plugin_dir = Path(argv[1]).expanduser().resolve()
        elif STATE_FILE.is_file():
            plugin_dir = Path(json.loads(STATE_FILE.read_text(encoding="utf-8"))["pluginDirectory"])
        else:
            plugin_dir = user_plugin_directory()
        uninstall_from(plugin_dir)
        return 0
    raise RuntimeError(f"Unknown installer command: {command}")


if __name__ == "__main__":
    try:
        raise SystemExit(main(sys.argv[1:]))
    except Exception as exc:
        print(f"pulvis-install error: {exc}", file=sys.stderr)
        raise SystemExit(1)
