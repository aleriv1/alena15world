"""Client for one Sprinthost site. No remote writes unless --apply is explicit."""

import argparse
import json
import re
import subprocess
import sys
import uuid
from pathlib import Path

import release


PROJECT = Path(__file__).resolve().parents[1]
DIST = PROJECT / "dist"
SITE = "domains/alena15world.ru/public_html"


def prepare_dist(folder):
    """Canonicalize only the generated Vite HTML, including doubled CR on Windows."""
    files = release.manifest(folder)
    entry = folder / release.ENTRY
    html = entry.read_bytes()
    normalized = re.sub(rb"\r+\n", b"\n", html)
    if normalized != html:
        entry.write_bytes(normalized)
        files[release.ENTRY] = release.checksum(entry)
    return files


class Sprinthost:
    def __init__(self):
        config = json.loads((PROJECT / "deploy.local").read_text(encoding="utf-8"))
        user, host = config["user"], config["host"]
        release.require(re.fullmatch(r"[a-z0-9][a-z0-9_-]*", user), "Проверь логин")
        release.require(re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9.-]*", host), "Проверь хост")
        key = Path(config["key"]).expanduser()
        release.require(key.is_file(), "Не найден SSH-ключ")
        self.login = f"{user}@{host}"
        self.options = [
            "-F", "none", "-i", str(key), "-o", "BatchMode=yes",
            "-o", "IdentitiesOnly=yes", "-o", "StrictHostKeyChecking=yes",
            "-o", "HostKeyAlgorithms=ssh-ed25519", "-o", "UpdateHostKeys=no",
            "-o", "ConnectTimeout=10", "-o", "ServerAliveInterval=15",
            "-o", "ServerAliveCountMax=3", "-o", "ClearAllForwardings=yes",
        ]

    def sftp(self, commands):
        subprocess.run(
            ["sftp", "-q", "-b", "-", *self.options, self.login],
            input=("\n".join(commands) + "\n").encode(), cwd=DIST if DIST.is_dir() else PROJECT,
            stdout=subprocess.DEVNULL, check=True,
        )

    def ssh(self, operation, **params):
        # Send source on stdin. The server needs no installed deploy script.
        code = Path(release.__file__).read_text(encoding="utf-8")
        code += f"\nroot = Path.home() / {SITE!r}\n"
        code += "store = Path.home() / '.alena15world-releases'\n"
        code += f"params = {params!r}\n" + operation
        result = subprocess.run(
            ["ssh", "-T", *self.options, self.login, "python3 -IBS -"],
            input=code.encode(), stdout=subprocess.PIPE, check=True,
        )
        return json.loads(result.stdout)

    def preview(self, desired):
        self.sftp([f"ls {SITE}/index.html"])
        return self.ssh('print(json.dumps(plan(root, store, params["desired"])))', desired=desired)

    def publish(self, preview, *, deploy):
        upload = None
        if deploy:
            release.require(preview["target"] == release.manifest(DIST), "Сборка изменилась")
            upload = ".alena15world-upload-" + uuid.uuid4().hex
            print("Временная папка передачи: ~/" + upload, flush=True)
            commands = [f"mkdir {upload}", f"chmod 700 {upload}", f"mkdir {upload}/assets"]
            for name in preview["target"]:
                commands.append(f"put {name} {upload}/{name}")
            self.sftp(commands)
        return self.ssh(
            """
import fcntl
import sys
os.umask(0o077)
stage = Path.home() / params["upload"] if params["upload"] else None
lock = os.open(root, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
version = apply(root, store, params["preview"], stage)
print(json.dumps(version))
if stage is not None:
    try:
        for name in params["preview"]["target"]:
            (stage / name).unlink()
        (stage / "assets").rmdir()
        stage.rmdir()
    except OSError as exc:
        print(f"Не удалось убрать временный каталог {stage}: {exc}", file=sys.stderr)
""", preview=preview, upload=upload,
        )


def main():
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("action", choices=("deploy", "rollback"))
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--apply", action="store_true", help="разрешить запись на сервер")
    mode.add_argument("--dry-run", action="store_true", help="только показать план (по умолчанию)")
    args = parser.parse_args()
    deploy = args.action == "deploy"
    desired = prepare_dist(DIST) if deploy else None
    server = Sprinthost()
    print(f"{args.action} | {'ЗАПИСЬ' if args.apply else 'ПРОСМОТР'} | ~/{SITE}", flush=True)
    preview = server.preview(desired)
    print(f"SSH и SFTP доступны. Проверено файлов на сервере: {len(preview['current'])}.")
    if preview["target"] is None:
        print("Копий пока нет. Первая появится перед публикацией изменений.")
        return 1 if args.apply else 0
    if preview["backup"]:
        print("Копия для отката:", preview["backup"])
    print(f"Файлов в сборке: {len(preview['target'])}. Изменений: {len(preview['changed'])}.")
    for name in preview["changed"]:
        print("  заменить" if name in preview["current"] else "  добавить", name)
    if not preview["changed"]:
        print("Содержимое совпадает. Запись не требуется.")
    elif not args.apply:
        print("План: резервная копия, затем замена перечисленных файлов. Записи нет.")
    else:
        backup = server.publish(preview, deploy=deploy)
        print(f"Файлы проверены. Резервная копия: {backup}")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
        sys.exit(f"Операция прервана: {error}")
