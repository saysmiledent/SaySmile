#!/usr/bin/env python3
"""Check a SaySmile frame cue sheet. Standard library only, read-only."""
import argparse
import json
import math
import sys
from pathlib import Path


LANES = {"dialogue", "sfx", "ambience", "music"}
ORIGINS = {"user-provided", "self-recorded", "original-generated", "licensed-sfx"}


class InvalidCueSheet(ValueError):
    pass


def fail(where, reason):
    raise InvalidCueSheet(f"{where}: {reason}")


def object_fields(value, where, required, optional=()):
    if not isinstance(value, dict):
        fail(where, "expected an object")
    missing = set(required) - value.keys()
    unexpected = value.keys() - set(required) - set(optional)
    if missing:
        fail(where, "missing " + ", ".join(sorted(missing)))
    if unexpected:
        fail(where, "has unexpected fields")
    return value


def nonempty_string(value, where):
    if not isinstance(value, str) or not value.strip():
        fail(where, "expected nonempty text")
    return value


def integer(value, where, minimum=0):
    if type(value) is not int or value < minimum:
        fail(where, f"expected integer >= {minimum}")
    return value


def choice(value, options, where):
    if not isinstance(value, str) or value not in options:
        fail(where, "expected one of: " + ", ".join(sorted(options)))
    return value


def array(value, where):
    if not isinstance(value, list):
        fail(where, "expected an array")
    return value


def validate(doc, require_cleared=False):
    object_fields(doc, "root", ("schema_version", "timeline", "assets", "cues"))
    if integer(doc["schema_version"], "schema_version", 1) != 1:
        fail("schema_version", "unsupported version")
    timeline = object_fields(
        doc["timeline"], "timeline", ("fps_num", "fps_den", "total_frames", "locale")
    )
    num = integer(timeline["fps_num"], "timeline.fps_num", 1)
    den = integer(timeline["fps_den"], "timeline.fps_den", 1)
    total = integer(timeline["total_frames"], "timeline.total_frames", 1)
    nonempty_string(timeline["locale"], "timeline.locale")

    assets = {}
    for i, asset in enumerate(array(doc["assets"], "assets")):
        where = f"assets[{i}]"
        object_fields(asset, where, ("id", "lane", "origin", "source_ref", "rights_status", "rights_note"))
        asset_id = nonempty_string(asset["id"], where + ".id")
        if asset_id in assets:
            fail(where + ".id", "duplicate ID")
        lane = choice(asset["lane"], LANES, where + ".lane")
        origin = choice(asset["origin"], ORIGINS, where + ".origin")
        if origin == "licensed-sfx" and lane not in {"sfx", "ambience"}:
            fail(where + ".origin", "licensed-sfx only belongs in sfx or ambience")
        nonempty_string(asset["source_ref"], where + ".source_ref")
        choice(asset["rights_status"], {"cleared", "pending"}, where + ".rights_status")
        nonempty_string(asset["rights_note"], where + ".rights_note")
        assets[asset_id] = asset

    used = set()
    for i, cue in enumerate(array(doc["cues"], "cues")):
        where = f"cues[{i}]"
        object_fields(
            cue, where,
            ("asset_id", "label", "start_frame", "end_frame", "gain_db", "fade_in_frames", "fade_out_frames"),
            ("source_offset_ms",)
        )
        asset_id = nonempty_string(cue["asset_id"], where + ".asset_id")
        if asset_id not in assets:
            fail(where + ".asset_id", "unknown asset")
        used.add(asset_id)
        nonempty_string(cue["label"], where + ".label")
        start = integer(cue["start_frame"], where + ".start_frame")
        end = integer(cue["end_frame"], where + ".end_frame", 1)
        if not start < end <= total:
            fail(where, "frame range outside timeline or empty")
        fade_in = integer(cue["fade_in_frames"], where + ".fade_in_frames")
        fade_out = integer(cue["fade_out_frames"], where + ".fade_out_frames")
        if fade_in + fade_out > end - start:
            fail(where, "combined fades exceed cue length")
        gain = cue["gain_db"]
        try:
            finite_gain = type(gain) in (int, float) and math.isfinite(gain)
        except OverflowError:
            finite_gain = False
        if not finite_gain:
            fail(where + ".gain_db", "expected finite number")
        if "source_offset_ms" in cue:
            integer(cue["source_offset_ms"], where + ".source_offset_ms")

    pending = sum(assets[asset]["rights_status"] == "pending" for asset in used)
    if require_cleared and pending:
        fail("rights_status", f"{pending} referenced asset(s) lack recorded clearance")
    return {"frames": total, "fps": f"{num}/{den}", "cues": len(doc["cues"]), "pending": pending}


def unique_pairs(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise InvalidCueSheet("JSON contains a duplicate key")
        result[key] = value
    return result


def reject_constant(_):
    raise InvalidCueSheet("JSON contains a nonfinite number")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", help="Cue-sheet JSON file or '-' for stdin")
    parser.add_argument("--require-cleared", action="store_true", help="Reject referenced assets with pending rights")
    args = parser.parse_args(argv)
    try:
        raw = sys.stdin.read() if args.file == "-" else Path(args.file).read_text(encoding="utf-8")
        doc = json.loads(raw, object_pairs_hook=unique_pairs, parse_constant=reject_constant)
        result = validate(doc, require_cleared=args.require_cleared)
    except (OSError, UnicodeError, ValueError, OverflowError) as exc:
        print(f"Invalid cue sheet: {exc}", file=sys.stderr)
        return 1
    print(
        f"OK: {result['frames']} frames at {result['fps']} fps; "
        f"{result['cues']} cues, {result['pending']} referenced asset(s) pending. "
        "Structure only; verify media and rights separately."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
