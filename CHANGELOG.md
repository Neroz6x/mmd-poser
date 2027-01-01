# Changelog

All notable changes to MMD Poser are documented here, from the first
release to the latest. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/): each version
lists what was **Added** (new features), **Changed** (behavior or UI
changes), and **Fixed** (bugs and errors).

MMD Poser is an Android app for posing MikuMikuDance (MMD) models,
in the spirit of Easy Poser / Magic Poser. It was built iteratively
from real on-device feedback, so many entries below are direct fixes
for problems found while using the previous version.

## [2.6 "Lambai"] - 2027-01-01 (versionCode 18)

### Fixed
- **Wave (Melambai) pose preset** now reads as an actual wave. The old
  preset raised the arm almost straight over the head with a nearly
  straight elbow, so it looked like raising a hand in class, and the
  built-in model's wide sleeve covered the side of the head. The upper
  arm now goes diagonally up and out, the elbow bends clearly so the
  forearm rises beside the head, and the palm and fingers show. The
  other arm stays relaxed and the head keeps its slight tilt. Verified
  on the built-in model (T-pose rest) and on an imported A-pose PMX
  model, front and side; rest-pose normalization and grounding are
  unchanged, and the other 11 presets are untouched.
- Preview screenshots in `docs/screenshots/` were retaken with looser
  framing: the wave hand, the top of the head, and the jump-test
  markers are no longer covered by the Pose mode bar.

## [2.5 "Bahasa"] - 2027-01-01 (versionCode 17)

### Added
- Indonesian / English language option: an **ID | EN** toggle in the
  top bar and an ID · Indonesia / EN · English choice in the Display
  menu. Default is Indonesian, the choice is persisted, and switching
  is instant without touching the current pose, model, or camera.

### Changed
- The whole UI is now translated in English mode: mode bar, all 20
  joint names, sliders, menus, the 12 pose presets, expressions,
  finger poses, camera presets, accessories, physics controls and the
  jump-test legend, hints, live status messages, the model chooser,
  saved poses, export file names, and import error messages. Morph and
  bone names from the model itself, and user-saved pose names, are left
  as they are.

### Fixed
- A leftover-text audit (code grep plus a scan of visible text in
  English mode) confirmed no Indonesian UI text remains in EN mode.
- The model chooser title selector could overwrite the chooser box
  contents; fixed during testing.

## [2.4 "Ringan"] - 2027-01-01 (versionCode 16)

### Added
- **Physics jump test** ("Tes physics: Lompat" in the Motion &
  physics menu): the active model loops a crouch, jump, land, pause
  animation with Bullet and spring physics live, so hair, skirt, and
  breasts react on take-off and landing. Colored markers on every
  dynamic bone show which parts have physics, by type (hair, skirt /
  clothes, breasts), with a legend and counts; a white ring means the
  bone is driven by Bullet, a plain marker means spring gravity.
  Markers never appear in PNG exports, and stopping the test (or
  switching model or preset) restores the exact previous pose.
- Optional FPS indicator in the Display menu (off by default) showing
  FPS, ms per frame, and the active render resolution.

### Changed
- Performance optimization based on profiling (raster/pixels were the
  bottleneck, not physics math):
  - Adaptive render resolution: starts at the previous cap and steps
    down only while frames stay slow, then recovers when there is
    headroom, so sharpness is unchanged while the device keeps up.
  - `preserveDrawingBuffer` disabled (it forced a full frame copy on
    many Android GPUs); PNG export renders right before capture.
  - Fewer per-frame allocations and DOM queries; joint-dot updates are
    skipped entirely while the UI is hidden or in Camera mode.
  - Headless frame time improved about 47% with one imported model
    and about 20% with three models, same test method before/after.

## [2.3 "Pose"] - 2026-12-31 (versionCode 15)

All 12 pose presets were screenshot-tested front and side on an
imported model after physics settled; five were wrong and fixed. The
changed presets were re-checked on the built-in model.

### Fixed
- **Run** floated above the floor with limp arms; now grounded with a
  proper arm swing.
- **Martial arts** was not a guard at all (both hands gathered in
  front of the pelvis); now a chest-height guard with the rear hand
  at the waist.
- **Walk** took lunge-sized strides with straight arms; now a smaller
  stride with arm swing.
- **Sit on floor** was a floating frog squat; now cross-legged
  sitting on the floor.
- **Lie down** was face-down showing the back; now supine, face up,
  flat on the floor.

Base pose, Relaxed, Wave, Sit, Jump, Idol, and Action were already
correct and left unchanged.

## [2.2 "Natural"] - 2026-12-31 (versionCode 14)

A one-by-one audit of imported models after reports that imported
models opened with arms bent backward, scrambled hair, missing eyes,
a pulled-down pelvis area, and odd-looking breasts.

### Added
- Free camera mode with no mode bar or rotate button blocking the
  view; only a small "✕ Pose" exit button and the PNG button remain.
- Pose-mode gestures as requested: one finger on empty space pans the
  camera, two-finger drag rotates, pinch zooms; one finger on a joint
  dot still poses.

### Fixed
- **Arms backward / hands gathered at the crotch:** pose presets were
  tuned for the built-in model's T-pose and applied raw on top of the
  A-pose rest pose of imported MMD models, pushing the arms into the
  body. The app now measures each model's rest arm angle and converts
  presets to world-direction targets; Relaxed rests at 20° out on
  every model. The "pulled-down pelvis" was the hands gathered there;
  the pelvis mesh itself never moved.
- **Scrambled hair:** three causes. Spring-gravity stiffness was not
  scaled to MMD model units, so gravity overwhelmed it and hair flew
  sideways; spring physics also drove hair IK/control bones; and
  Bullet was reset from the previous pose snapshot when switching
  presets, teleporting rigid bodies. Fixed with scale-aware
  stiffness, IK/control bone exclusion, per-system Bullet
  anti-double-physics, and restarting Bullet after the new pose is
  applied.
- **Missing eyes:** alpha-cutout eyelash/eyebrow textures were copied
  as opaque before their alpha was detected, rendering as black slabs
  over the eyes. Materials now use alpha-test cutout, and truly
  translucent materials no longer write depth over the eyes.
- **Odd breasts:** breast physics is now symmetric, Bullet-owned
  bones are not double-driven by spring gravity, and the spring
  fallback deflection is small and natural.
- Models floating or sinking in presets (grounding), and an old bug
  where every model's sliders reset to 0 when switching the active
  model (slider state is now per character).
- Clearer import guidance: missing textures are named, and `.rar` /
  `.7z` files get an explicit "extract first" message (RAR import is
  not supported; see Known limitations).

## [2.1 "Bersih"] - 2026-12-31 (versionCode 13)

### Added
- Full-screen clean Camera mode: joint dots, top bar, bottom panel,
  and hint all hide; only a translucent mode bar and a floating PNG
  button remain.
- Eye button to hide the UI manually in Pose / Move modes, with a
  floating button to bring it back.

### Fixed
- **Two-finger camera drag did not work while posing:** separate
  joint-dot and stage touch handlers let a first finger on a dot
  swallow the second finger, so the camera never moved and the joint
  was wrecked. Touch is now handled by one unified pointer manager: a
  second finger anywhere cancels the joint drag, restores the exact
  pre-drag pose, and becomes camera orbit plus pinch zoom in every
  mode, in any finger order, without jumps when a finger lifts.
- Joint dots only show in Pose mode; the status pill no longer steals
  touches; the menu auto-closes when entering Camera mode or hiding
  the UI; dot touch targets are larger; tap-to-select-model is more
  forgiving; the hint is shorter and fades faster.

## [2.0 "Gravitasi"] - 2026-12-31 (versionCode 12)

### Added
- Real gravity for hair, skirt/ribbon, and breasts: a world-space
  verlet spring-bone simulation with constant downward gravity, so
  parts fall toward the floor when the model bends, lies down, or is
  tilted, instead of only bouncing from drag acceleration.
- "Gravity" slider (0–200%, default 100%) next to the jiggle strength
  slider and the hair/skirt/breast gravity toggle; 0% is identical to
  off.
- "+ Built-in model" button to add the default model as model 2 or 3.

### Changed
- On imported models, bones owned by Bullet rigid bodies are skipped
  by spring gravity while Bullet runs, so physics is never doubled;
  parts without rigid bodies still get spring gravity, and turning
  Bullet off lets spring gravity take over. The Bullet button was
  relabeled "Physics Bullet (import)" for clarity.

### Fixed
- Saved poses now keep lift, offset, and rotation (old saved poses
  still load).
- Expression presets no longer stack on top of each other.
- Silhouette mode now covers models added while it is on.
- Accessory sliders report when no accessory is attached instead of
  doing nothing silently.

## [1.9 "Mantul"] - 2026-12-31 (versionCode 11)

### Added
- Built-in model breast size slider (0–200%, default 120%) for jiggle
  testing; disabled with a clear label for imported models.

### Fixed
- **Built-in model failed to load on the phone and fell back to the
  mannequin:** the model was loaded with `fetch()` from a
  `file:///android_asset` URL, which Android WebView rejects. The
  model is now embedded as base64 in a classic script tag, decoded,
  and parsed from an ArrayBuffer, with one automatic retry; the
  mannequin only appears on a real parse failure, with the actual
  error shown in the status bar.

## [1.8 "Lentur"] - 2026-12-31 (versionCode 10)

### Added
- A textured anime girl ("Sick", CC0) as the built-in startup model
  instead of the mannequin, mapped to all 20 joints so dots, sliders,
  presets, mirror, IK, saved poses, finger poses, and 20 face morphs
  all work on her. The procedural mannequin remains only as a fallback
  if the model fails to load.
- Procedural spring-damper jiggle for breasts and hair, driven by
  dragging, presets, and model rotation, with an on/off toggle and a
  0–200% strength slider, plus subtle idle breathing and sway.
  Imported models without breast bones get gentle upper-chest
  secondary motion instead.

### Changed
- VPD/VMD import, pose export, and Bullet physics are guarded to
  imported MMD models, with a clear message on the built-in model.

## [1.7 "Orbit"] - 2026-12-31 (versionCode 9)

### Added
- **Maximum 3 characters** (up from 2), with tap-a-model to make it
  active and per-character home slot, user offset, and preset lift,
  so sitting/lying/jumping presets no longer wipe manual positioning.
- Pose / Move model / Camera mode bar: drag the active model directly
  with one finger in Move mode, pan with one finger in Camera mode,
  and two-finger drag orbits plus pinch-zooms in every mode, with
  near-full orbit range.

### Changed
- The right-side menu that protruded past the bottom of the screen is
  now a scrollable bottom sheet with Pose / Face / Character / Camera
  / Display quick-nav chips and larger touch targets.
- Camera framing adapts to model scale and screen aspect, so three
  models fit in portrait; switching the active model keeps the
  camera.

### Fixed
- Menu could not be scrolled and extended past the screen.
- Camera movement was restricted (pinch-only two-finger handling and
  a hardcoded mannequin-scale reset distance).
- 8-direction PNG export crashed (`updateDots is not defined`).

## [1.6 "Shark"] - 2026-12-29 (versionCode 8)

### Added
- Two characters at once: add, remove, and switch the active model,
  each with its own physics, offset, and rotation.
- Hand accessories: import a `.pmx` prop (weapon, umbrella, mic, …)
  attached to the left or right wrist, with offset/rotate/scale
  sliders to fit the grip.
- Finger pose presets (open, fist, peace, point, grip) for left,
  right, or both hands.
- Camera presets (front, side, back, top, face, full body),
  turntable, and 8-direction PNG export.
- Six more library poses (Walk, Jump, Idol, Action, Sit on floor,
  Lie down), for 12 presets in total.
- Rule-of-thirds overlay and silhouette mode.

## [1.5 "Physics"] - 2026-12-29 (versionCode 6)

### Added
- Real Bullet (Ammo) physics for hair, skirt, tails, and sleeves on
  imported models, running during manual posing and `.vmd` playback,
  toggleable for models whose rigid-body setup misbehaves. Models are
  kept at native MMD scale because rigid bodies assume native units;
  camera and ground adapt to the model.
- Two-bone IK dragging for wrist and ankle dots, so elbows and knees
  bend automatically, toggleable.

## [1.4 "Ekspresi"] - 2026-12-29 (versionCode 5)

### Added
- Facial morph expressions: quick Blink / Smile / Mouth open buttons
  plus the full morph list with a slider.
- `.vpd` pose import (with IK/grant solving) and `.vpd` pose export.
- `.vmd` motion playback with play/pause, timeline scrub, speed
  control, and stop; pausing a frame works as a drawing reference,
  and dragging a joint stops the motion and keeps that frame as a
  manual pose.

## [1.3 "Tekstur"] - 2026-12-29 (versionCode 4)

### Changed
- Per-joint semantic slider axes: Forward/back, Twist, and Sideways
  mean the same thing on every joint (Sideways positive is always
  outward), instead of raw bone axes.
- Pose presets retuned; sitting height lowered; the hint box fades
  out instead of covering the feet; "T-Pose" renamed to "Base pose"
  because it is really the model's A-pose.

### Fixed
- Arm "forward/back" twisted sideways-pointing arms instead of
  swinging them forward, so the Martial arts preset did not guard and
  the Wave preset's wide sleeve ended up like a bucket on the head.

## [1.2 "Tekstur"] - 2026-12-29 (versionCode 3)

### Fixed
- **Textures never loaded:** texture paths inherited the model file's
  `blob:` base URL and were passed through unmatched, so imported
  models rendered white. Texture matching now uses a plain resource
  prefix plus filename matching, keeps maps while they decode, and
  clears only the ones that actually fail.

## [1.1 "Tekstur"] - 2026-12-29 (versionCode 2)

### Added
- Model chooser when several `.pmx` files are picked at once.
- Missing texture files are named in a warning, so it is obvious when
  only the model file was selected without its textures.

### Changed
- Untextured models render light gray instead of black, and joint
  dots are smaller.

## [1.0 "Manekin"] - 2026-12-29 (versionCode 1)

### Added
- First release: an Easy Poser / Magic Poser style Android app
  (WebView + Three.js + three-mmd) that imports `.pmx` / `.pmd`
  models directly, as a ZIP of the model folder with textures, or by
  multi-selecting the model plus its texture files.
- Friendly joint dots and sliders with plain-language joint names
  mapped from the Japanese MMD bone names, pose presets, mirror,
  saved poses, camera/light/FOV/background controls, PNG export, a
  built-in mannequin, and fully offline use.

## Known limitations

- `.rar` and `.7z` archives cannot be imported directly; extract them
  first, then pick the `.pmx` plus its textures, or a ZIP of the
  model folder. The app says so when such a file is picked.
- MMD outline rendering is not drawn; models use standard materials.
- Bullet physics has no floor collision, so very long hair can pass
  through the floor plane in lying poses even though the body itself
  rests on the floor.
- Extreme poses can still clip hair or clothes through the body; this
  depends on each model's rig and rigid-body setup.
- Finger poses and hand accessories rely on standard MMD bone naming;
  models with unusual bone names may not respond to them.
- The built-in model's breast-size slider above about 120% can clip
  through her clothes; 200% is provided for testing.
- Imported models are user-supplied: respect each model author's
  terms for the models you load and the images you export.
