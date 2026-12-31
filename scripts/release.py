"""File operations shared by the SSH runner and the local rehearsal."""

import hashlib
import json
import os
import re
import shutil
import tempfile
import uuid
from datetime import datetime, timezone
from pathlib import Path


ASSET = re.compile(
    r"assets/[a-zA-Z0-9_-]+-[a-zA-Z0-9_-]{8,}\."
    r"(?:js|css|png|jpe?g|gif|webp|svg|avif|ico|woff2?|ttf|webm|mp4|mp3)"
)
ENTRY = "index.html"
ICON = "favicon.png"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def checksum(path):
    require(not path.is_symlink() and path.is_file(), f"Ожидался файл: {path}")
    return hashlib.sha256(path.read_bytes()).hexdigest()


def validate(files):
    require(ENTRY in files and ICON in files, "Нет index.html или favicon.png")
    for name, digest in files.items():
        require(name in (ENTRY, ICON) or ASSET.fullmatch(name), f"Запрещён путь: {name}")
        require(re.fullmatch(r"[a-f0-9]{64}", digest), f"Неверная сумма: {name}")


def manifest(folder, *, live=False):
    """Only enumerate the Vite assets and the two public entry files."""
    assets = folder / "assets"
    for path in (folder, assets):
        require(path.is_dir() and not path.is_symlink(), f"Неверный каталог: {path}")
    if not live:
        for path in folder.iterdir():
            require(path.name in (ENTRY, ICON, "assets"), f"Лишний файл сборки: {path}")
    files = {name: checksum(folder / name) for name in (ENTRY, ICON)}
    for path in sorted(assets.iterdir()):
        name = "assets/" + path.name
        if live and not ASSET.fullmatch(name):
            continue
        require(ASSET.fullmatch(name), f"Запрещён ресурс: {name}")
        files[name] = checksum(path)
    html = (folder / ENTRY).read_text(encoding="utf-8")
    links = re.findall(r"""(?:src|href)=["']/?(assets/[^"']+)["']""", html)
    require(any(name.endswith(".js") for name in links), "Нет точки входа Vite")
    for name in links:
        require(name in files, f"Отсутствует ресурс {name}")
    return files


def plan(root, store, desired=None):
    """Read-only even on the first run, when there is no backup directory."""
    require(root.resolve() == root.absolute(), "Ссылка в пути сайта")
    require(store.resolve() == store.absolute(), "Ссылка в пути хранилища")
    require(root != store and root not in store.parents, "Копия внутри сайта")
    require(not (store / "backups").is_symlink(), "Ссылка на каталог копий")
    current = manifest(root, live=True)
    backup = None
    pointer = store / "previous.json"
    require(not pointer.is_symlink(), "Ссылка вместо указателя на копию")
    if desired is None and pointer.exists():
        previous = json.loads(pointer.read_text(encoding="utf-8"))
        backup = previous["id"]
        require(re.fullmatch(r"\d{8}T\d{6}Z-[a-f0-9]{12}", backup), "Неверный ID копии")
        desired = manifest(store / "backups" / backup)
        require(desired == previous["files"], "Нарушена целостность копии")
    changed = []
    if desired is not None:
        validate(desired)
        for name, digest in desired.items():
            if current.get(name) != digest:
                # Assets are immutable. Never overwrite a file used by an open page.
                if name.startswith("assets/"):
                    require(name not in current, f"Конфликт ресурса: {name}")
                changed.append(name)
    changed.sort(key=lambda name: (name == ENTRY, name == ICON, name))
    return dict(current=current, target=desired, changed=changed, backup=backup)


def apply(root, store, preview, stage=None):
    """Back up the active files, then atomically replace each changed file."""
    desired = preview["target"] if stage is not None else None
    require(plan(root, store, desired) == preview, "Сайт изменился, повтори просмотр")
    require(preview["target"] is not None, "Нет копии для отката")
    if not preview["changed"]:
        return None
    source = stage if stage is not None else store / "backups" / preview["backup"]
    require(manifest(source) == preview["target"], "Сборка повреждена")
    backups = store / "backups"
    backups.mkdir(mode=0o700, parents=True, exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    version = stamp + "-" + uuid.uuid4().hex[:12]
    saved = backups / version
    (saved / "assets").mkdir(parents=True)
    for name in preview["current"]:
        shutil.copyfile(root / name, saved / name)
    require(manifest(saved) == preview["current"], "Ошибка проверки резервной копии")

    # Prepare replacements outside the web root and on the same filesystem.
    with tempfile.TemporaryDirectory(dir=store) as tmp:
        work = Path(tmp)
        (work / "assets").mkdir()
        for name in preview["changed"]:
            shutil.copyfile(source / name, work / name)
            (work / name).chmod(0o644)
            require(checksum(work / name) == preview["target"][name], f"Ошибка копии: {name}")
            require(work.stat().st_dev == (root / name).parent.stat().st_dev,
                    "Для атомарной замены требуется один диск")
        pointer = work / "previous.json"
        pointer.write_text(json.dumps(dict(id=version, files=preview["current"])), encoding="utf-8")
        require(plan(root, store, desired) == preview, "Сайт изменился во время подготовки")
        # A connection loss after the switch must leave a usable recovery point.
        previous = store / "previous.json"
        if previous.exists():
            shutil.copyfile(previous, work / "old.json")
        os.replace(pointer, previous)
        try:
            for name in preview["changed"]:
                os.replace(work / name, root / name)
        except OSError:
            # HTML is last. Restore the icon and the preceding rollback target
            # if switching fails; unused hashed assets are harmless.
            if ICON in preview["changed"] and not (work / ICON).exists():
                shutil.copyfile(saved / ICON, work / ICON)
                (work / ICON).chmod(0o644)
                os.replace(work / ICON, root / ICON)
            if (work / "old.json").exists():
                os.replace(work / "old.json", previous)
            raise
        for name, digest in preview["target"].items():
            require(checksum(root / name) == digest, f"Ошибка после записи: {name}")
    return version
