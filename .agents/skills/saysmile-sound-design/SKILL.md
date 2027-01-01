---
name: saysmile-sound-design
description: Design and mix approved narration, original or licensed sound effects, ambience, and requested music for SaySmile reels, educational animation, and explicitly requested website motion audio. Use for cue timing, audio repair, and delivery QA; not for silent animation, visual redesign, or publishing.
---

# SaySmile sound design

Make sound reinforce the approved picture and message. Keep effects realistic, restrained and in the established SaySmile style. A silent brief stays silent; adding music or effects is not permission to change the visuals or publish anything.

## 1. Lock the source and the scope

- Locate the latest approved video, narration, script, locale, delivery style, and requested edits. Work on a copy. Respect the user's existing Voice Studio and FFmpeg workflow; do not switch voice or editor just because another tool is available.
- For Russian and Persian narration, preserve the approved speaker and natural delivery. Check Russian word stress and Persian vowel/diacritic choices before synthesis; prefer continuous speech, clean consonants, and expressive but natural phrasing. Do not regenerate a whole approved narration to fix one word or phrase.
- For a local correction, isolate the requested span on the dialogue stem, match its duration, level, timbre and cadence, and blend only at appropriate edit boundaries. Keep untouched samples in the lossless reference stem; do not claim decoded AAC samples are identical after re-encoding. Verify no unintended timing shifts. If separate stems are unavailable, explain what cannot be isolated rather than pretending.
- For website interactions, keep silence as the default. Add audio only when requested, activate it through a deliberate user action, offer mute, and never rely on sound to convey essential information. Scrubbing or scrolling must not repeatedly trigger the same effect.

## 2. Spot and source sounds

Use a frame-based cue sheet for rendered motion. Read [cue-sheet.md](references/cue-sheet.md) for the schema, validator and synthetic 21-second example. Map each effect to a visible event; avoid an effect on every cut. Keep dialogue, effects, ambience and any approved music as separate lossless stems. A natural clinic room tone, a credible short suction/scanner/instrument sound, or a quiet transition is preferable to a cartoon impact.

Read [sources-and-mix.md](references/sources-and-mix.md) for source selection, rights checks, FFmpeg/Remotion integration and QA.

- Prefer original, patient-free dental Foley, existing cleared sounds, and account-free licensed SFX. No patient audio, voices, images, identifiers, private voice references or credentials may be sent to a provider without appropriate authorization. Record instruments away from patients; avoid capturing conversations.
- Existing Higgsfield/Mirelo and vidIQ capabilities are optional, not default free resources. Check live entitlement, cost, supported export and license first. No paid call, trial, new service, model install, or external upload without authorization.
- For requested original music use the Sound plugin when available, unless the established or explicitly requested composition workflow calls for a different permitted method. Never fetch protected music, imitate a recognizable work, or reconstruct missing musical passages. Edit only authorized user-provided music when supplied; do not substitute a third-party music model unless explicitly requested.

## 3. Mix and verify

- Dialogue first. Address actual noise or tonal problems only: gentle EQ, denoise as needed, light compression, smooth short edit fades, and lower the SFX/ambience under speech with automation or sidechain ducking. Preserve natural breaths and intentional pauses. Avoid heavy denoise, exaggerated pitch change, pumping, abrupt jumps, and excessive loud effects.
- For a newly mastered Reel, aim around -16 to -14 LUFS integrated and below -1 dBTP true peak (a -1.5 dBTP target leaves encoding headroom). These are working targets, not a platform mandate. When a change is localized, do not globally process previously approved audio unless explicitly requested or needed and agreed.
- Use the existing editor; Remotion timing is frame-driven, not CSS-driven. If audio is the only requested change, preserve the video stream by remuxing when compatible. Do not change duration, composition, captions, color, framing or transitions.
- Verify export duration, actual frame/PTS sync, preserved visuals, no accidental silence or clipping, speech intelligibility and naturalness, cue relevance, and the precise requested edit. Measure decoded loudness and peak, then listen to the actual decoded mix when an audio listening surface is available. Report measurement and listening separately; do not assert listening or pronunciation verification if unavailable.
- Return the review render, the cue sheet, and editable or lossless stems when requested. Preserve approved originals. No publication or external sharing without the user's specific approval. Never commit private recordings, patient material, raw licensed effects, credentials, weights, or media to a public skill repository.
