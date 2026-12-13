"""Check the committed skill inventory and provenance hashes; no external packages required."""

from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import re
import sys


def verify(root: Path) -> tuple[list[str], int, int]:
    root = root.resolve()
    manifest_path = root / ".agents" / "skills.lock.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    skill_root = root / ".agents" / "skills"
    errors: list[str] = []
    listed: set[str] = set()
    names: set[str] = set()

    def contained(relative: str) -> Path | None:
        candidate = (root / relative).resolve()
        if not candidate.is_relative_to(skill_root.resolve()):
            errors.append(f"Manifest path escapes the skill directory: {relative}")
            return None
        return candidate

    for skill in manifest["skills"]:
        name = skill["name"]
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name) or len(name) > 64:
            errors.append(f"Invalid skill name: {name}")
            continue
        if name in names:
            errors.append(f"Repeated skill name: {name}")
        names.add(name)
        entry = skill_root / name / "SKILL.md"
        if not entry.is_file():
            errors.append(f"Missing entrypoint: {name}")
        else:
            text = entry.read_text(encoding="utf-8")
            frontmatter = re.match(r"\A---\r?\n(.*?)\r?\n---(?:\r?\n|\Z)", text, re.S)
            if not frontmatter:
                errors.append(f"Missing frontmatter: {name}")
            else:
                front = frontmatter.group(1)
                if not re.search(rf"(?m)^name: {re.escape(name)}\s*$", front):
                    errors.append(f"Entrypoint name mismatch: {name}")
                if not re.search(r"(?m)^description:\s*\S.+$", front):
                    errors.append(f"Missing description: {name}")
        for relative, expected in skill["files"].items():
            candidate = contained(relative)
            if candidate is None:
                continue
            if not candidate.is_relative_to((skill_root / name).resolve()):
                errors.append(f"File belongs to a different skill: {relative}")
                continue
            listed.add(relative)
            if not candidate.is_file():
                errors.append(f"Missing file: {relative}")
            elif hashlib.sha256(candidate.read_bytes()).hexdigest() != expected:
                errors.append(f"SHA-256 mismatch: {relative}")
        if skill["kind"] in {"vendored", "adapted"}:
            if not re.fullmatch(r"[0-9a-f]{40}", skill.get("commit", "")):
                errors.append(f"Unpinned upstream commit: {name}")
            license_file = skill.get("licenseFile", "")
            if license_file not in skill["files"]:
                errors.append(f"License not included in inventory: {name}")
            if not re.fullmatch(r"[0-9a-f]{64}", skill.get("upstreamSkillSha256", "")):
                errors.append(f"Missing upstream entrypoint hash: {name}")
    actual = {p.relative_to(root).as_posix() for p in skill_root.rglob("*") if p.is_file()}
    errors.extend(f"Untracked skill file in inventory: {p}" for p in sorted(actual - listed))
    return errors, len(names), len(listed)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    args = parser.parse_args()
    try:
        errors, skills, files = verify(args.root)
    except (OSError, ValueError, KeyError, TypeError) as exc:
        print(f"Skill verification could not complete: {exc}", file=sys.stderr)
        return 1
    if errors:
        for error in errors:
            print(error, file=sys.stderr)
        return 1
    print(f"Verified {skills} skills and {files} files: inventory, hashes, entrypoints and licenses.")
    print("Packaging check only; no application or browser tests were executed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
