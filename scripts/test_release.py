"""Exercise the release workflow entirely inside a disposable local directory."""

import os
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import deploy
import release


def build(folder, version):
    script = f"assets/index-{version}.js"
    (folder / "assets").mkdir(parents=True)
    (folder / script).write_bytes(version.encode())
    (folder / "index.html").write_bytes(f'<script src="/{script}"></script>'.encode())
    (folder / "favicon.png").write_bytes(b"icon-" + version.encode())


def snapshot(folder):
    return {
        path.relative_to(folder).as_posix(): path.read_bytes() if path.is_file() else None
        for path in folder.rglob("*")
    }


class ReleaseTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.base = Path(temp.name)
        self.root = self.base / "public_html"
        self.store = self.base / "releases"
        self.stage = self.base / "build"
        build(self.root, "OLD12345")
        build(self.stage, "NEW67890")
        self.original = snapshot(self.root)
        (self.root / "cms").mkdir()
        (self.root / "cms/wp-config.php").write_bytes(b"cms fixture")
        (self.root / "index.php").write_bytes(b"host fixture")
        (self.root / "notes.txt").write_bytes(b"unmanaged")
        self.desired = release.manifest(self.stage)

    def deploy_plan(self):
        return release.plan(self.root, self.store, self.desired)

    def assert_files(self, expected):
        actual = snapshot(self.root)
        for name, contents in expected.items():
            self.assertEqual(actual[name], contents, name)

    def test_preview_creates_nothing_even_without_backups(self):
        before = snapshot(self.base)
        self.assertIn("index.html", self.deploy_plan()["changed"])
        self.assertIsNone(release.plan(self.root, self.store)["target"])
        self.assertEqual(snapshot(self.base), before)

    def test_deploy_and_restore_keep_cms_and_previous_assets(self):
        original_site = snapshot(self.root)
        release.apply(self.root, self.store, self.deploy_plan(), self.stage)
        self.assert_files({**original_site, **snapshot(self.stage)})
        before_preview = snapshot(self.base)
        rollback = release.plan(self.root, self.store)
        self.assertEqual(snapshot(self.base), before_preview)
        backup = self.store / "backups" / rollback["backup"]
        self.assertEqual(snapshot(backup), self.original)
        release.apply(self.root, self.store, rollback)
        self.assert_files(original_site)

    def test_corrupted_upload_cannot_replace_live_files(self):
        before = snapshot(self.root)
        preview = self.deploy_plan()
        (self.stage / "assets/index-NEW67890.js").write_bytes(b"incomplete")
        with self.assertRaises((ValueError, OSError)):
            release.apply(self.root, self.store, preview, self.stage)
        self.assertEqual(snapshot(self.root), before)

    def test_windows_build_does_not_trigger_a_release(self):
        entry = self.stage / "index.html"
        html = entry.read_bytes()
        entry.write_bytes(html + b"\r\r\n")
        (self.root / "index.html").write_bytes(html + b"\n")
        script = "assets/index-NEW67890.js"
        (self.root / script).write_bytes((self.stage / script).read_bytes())
        (self.root / "favicon.png").write_bytes((self.stage / "favicon.png").read_bytes())
        preview = release.plan(self.root, self.store, deploy.prepare_dist(self.stage))
        self.assertEqual(preview["changed"], [])
        self.assertIsNone(release.apply(self.root, self.store, preview, self.stage))
        self.assertFalse(self.store.exists())

    def test_failed_rollback_can_be_retried(self):
        release.apply(self.root, self.store, self.deploy_plan(), self.stage)
        rollback = release.plan(self.root, self.store)
        before = snapshot(self.root)
        replace = os.replace

        def fail_html(source, target):
            if target == self.root / "index.html":
                raise OSError("simulated failure")
            return replace(source, target)

        with patch("release.os.replace", side_effect=fail_html):
            with self.assertRaises(OSError):
                release.apply(self.root, self.store, rollback)
        self.assertEqual(snapshot(self.root), before)
        self.assertEqual(release.plan(self.root, self.store), rollback)
        release.apply(self.root, self.store, rollback)
        self.assert_files(self.original)

    def test_concurrent_change_aborts_publication(self):
        preview = self.deploy_plan()
        (self.root / "favicon.png").write_bytes(b"manual change")
        before = snapshot(self.root)
        with self.assertRaises(ValueError):
            release.apply(self.root, self.store, preview, self.stage)
        self.assertEqual(snapshot(self.root), before)

    def test_corrupted_backup_cannot_replace_live_files(self):
        release.apply(self.root, self.store, self.deploy_plan(), self.stage)
        before = snapshot(self.root)
        rollback = release.plan(self.root, self.store)
        backup = self.store / "backups" / rollback["backup"]
        (backup / "index.html").write_bytes(b"corrupted")
        with self.assertRaises((ValueError, OSError)):
            release.apply(self.root, self.store, rollback)
        self.assertEqual(snapshot(self.root), before)

    def test_forbidden_paths_are_rejected(self):
        before = snapshot(self.base)
        for name in ("cms/wp-config.php", "index.php", "../other.js", "assets/../index.php"):
            with self.subTest(name=name), self.assertRaises((ValueError, OSError)):
                release.plan(self.root, self.store, {**self.desired, name: "0" * 64})
        self.assertEqual(snapshot(self.base), before)


if __name__ == "__main__":
    unittest.main()
