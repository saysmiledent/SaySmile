# Cue sheet (schema version 1)

Use JSON to make cue timing reproducible across FFmpeg and Remotion. A cue occupies a half-open frame interval: start inclusive, end exclusive. Frame 0 is the first displayed frame. Convert time using the exact rational frame rate (e.g. frame * denominator / numerator); for variable-frame-rate sources, map decoded frame timestamps or use a verified constant-frame-rate working copy. Do not silently assume 30 fps. Avoid changing the approved source timing.

| Field | Type/meaning |
|---|---|
| schema_version | Integer 1 |
| timeline.fps_num / fps_den | Positive integers forming the exact rational frame rate |
| timeline.total_frames | Positive integer; all cues must fit inside it |
| timeline.locale | Locale label, such as ru, fa or en; use the actual approved script language |
| assets[] | Each record has a unique id, lane, origin, source_ref, rights_status and rights_note |
| assets[].lane | dialogue, sfx, ambience or music |
| assets[].origin | user-provided, self-recorded, original-generated or licensed-sfx (the last is SFX/ambience only) |
| assets[].source_ref | A local asset label or safe source reference; no credentials, signed links or private records in a public repo |
| assets[].rights_status | cleared or pending; clearance is recorded, not proven by a validator |
| assets[].rights_note | Source/license, attribution if required, permissions or limitation |
| cues[].asset_id | ID of the asset to place |
| cues[].label | Short description of the visible or audible event |
| cues[].start_frame / end_frame | Integers in the interval [0, total_frames], with start < end |
| cues[].gain_db | Finite number; relative clip gain, not the finished master loudness |
| cues[].fade_in_frames / fade_out_frames | Nonnegative integers, each and combined no longer than the cue |
| cues[].source_offset_ms | Optional nonnegative integer for trimming the source before placement |

A cue may overlap another on a different stem or on the same stem when intentional. Choose natural fades, matching event timing rather than forcing each asset to fill the whole cue. Preview and listen for layered conflicts. For dialogue repair, add markers for the requested phrase and the neighboring words; preserve the rest. The approved audio and project source remain separate assets.

The [21-second sample](../examples/reel-21s.json) is entirely synthetic metadata. No actual media, personal voice, or rights clearance is supplied; replace its pending records before final use. It illustrates 630 frames at 30 fps and a handful of subtle effects under a continuous narration.

Validate without installing dependencies:

    python .agents/skills/saysmile-sound-design/scripts/validate_cues.py .agents/skills/saysmile-sound-design/examples/reel-21s.json

For a real export, after verifying the actual rights and consent, require the recorded clearance on every referenced asset:

    python .agents/skills/saysmile-sound-design/scripts/validate_cues.py path/to/cues.json --require-cleared

Use '-' for JSON on stdin. The script checks structure, bounds, IDs, numeric values and recorded clearance; it does not inspect actual media, licenses, privacy, sound quality or synchronization. Keep actual cue sheets containing private sources out of public repositories.
