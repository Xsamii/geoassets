"""Exercise integrity-check outcomes without changing the installed skills."""

import hashlib
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest


module_path = Path(__file__).resolve().parents[1] / "verify-skills.py"
module_spec = importlib.util.spec_from_file_location("verify_skills", module_path)
verifier = importlib.util.module_from_spec(module_spec)
module_spec.loader.exec_module(verifier)


class SkillIntegrityChecks(unittest.TestCase):
    def setUp(self):
        self.scratch = tempfile.TemporaryDirectory(prefix="geoassets-skill-check-")
        self.root = Path(self.scratch.name).resolve()
        # Verify the specific library-created target before automatic recursive cleanup.
        assert self.root.parent == Path(tempfile.gettempdir()).resolve()
        assert self.root.name.startswith("geoassets-skill-check-")
        self.addCleanup(self.scratch.cleanup)
        self.folder = self.root / ".agents" / "skills" / "sample-skill"
        self.folder.mkdir(parents=True)
        (self.folder / "SKILL.md").write_text(
            "---\nname: sample-skill\ndescription: Check a controlled sample.\n---\n\n# Sample\n",
            encoding="utf-8",
        )
        (self.folder / "LICENSE").write_text("Fixture license\n", encoding="utf-8")
        self.entry = {
            "name": "sample-skill",
            "kind": "vendored",
            "commit": "a" * 40,
            "upstreamSkillSha256": "b" * 64,
            "licenseFile": ".agents/skills/sample-skill/LICENSE",
            "files": {
                p.relative_to(self.root).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
                for p in self.folder.iterdir()
            },
        }
        self.write_manifest()

    def write_manifest(self):
        (self.root / ".agents" / "skills.lock.json").write_text(
            json.dumps({"skills": [self.entry]}), encoding="utf-8"
        )

    def test_valid_inventory_passes(self):
        errors, skills, files = verifier.verify(self.root)
        self.assertEqual(errors, [])
        self.assertEqual((skills, files), (1, 2))

    def test_modified_entrypoint_is_rejected(self):
        with (self.folder / "SKILL.md").open("a", encoding="utf-8") as handle:
            handle.write("Unexpected instruction.\n")
        errors, _, _ = verifier.verify(self.root)
        self.assertTrue(any("SHA-256 mismatch" in error for error in errors))

    def test_missing_license_is_rejected(self):
        (self.folder / "LICENSE").unlink()
        errors, _, _ = verifier.verify(self.root)
        self.assertTrue(any("Missing file" in error and "LICENSE" in error for error in errors))

    def test_unlisted_file_is_rejected(self):
        (self.folder / "unexpected.txt").write_text("Not reviewed\n", encoding="utf-8")
        errors, _, _ = verifier.verify(self.root)
        self.assertTrue(any("Untracked skill file" in error for error in errors))

    def test_escaping_manifest_path_is_rejected(self):
        self.entry["files"]["../outside.txt"] = "c" * 64
        self.write_manifest()
        errors, _, _ = verifier.verify(self.root)
        self.assertTrue(any("escapes the skill directory" in error for error in errors))


if __name__ == "__main__":
    unittest.main()
