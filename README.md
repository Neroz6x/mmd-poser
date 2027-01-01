# MMD Poser

**Pose MikuMikuDance (MMD) models on Android, Easy Poser style.**
Import a `.pmx` / `.pmd` model, drag its joint dots or use sliders,
apply pose presets and facial expressions, watch hair, skirt, and
breast physics react, and export PNG references for drawing. Fully
offline, in Indonesian or English.

> **Ringkasan (Indonesia):** MMD Poser adalah aplikasi Android untuk
> mempose model MMD langsung di HP, seperti Easy Poser / Magic Poser.
> Import model `.pmx` / `.pmd`, seret titik sendi atau pakai slider,
> pakai preset pose dan ekspresi wajah, lihat physics rambut, rok, dan
> dada bergerak, lalu export PNG buat referensi gambar. Semua offline,
> bahasa Indonesia atau English.

Current version: **v2.5 "Bahasa"** (versionCode 17). Full history in
[CHANGELOG.md](CHANGELOG.md).

## Preview

| Posing with joint dots and sliders | Wave pose preset | Feature menu |
| --- | --- | --- |
| ![Posing the built-in model with joint dots and sliders](docs/screenshots/01-posing.png) | ![Wave pose preset](docs/screenshots/02-wave-preset.png) | ![Feature menu with pose presets](docs/screenshots/03-menu.png) |

| Physics jump test with markers | Free camera | English UI |
| --- | --- | --- |
| ![Jump physics test showing which parts have physics](docs/screenshots/04-jump-physics-test.png) | ![Clean free camera mode](docs/screenshots/05-free-camera.png) | ![English interface](docs/screenshots/06-english-ui.png) |

| Three models at once |
| --- |
| ![Three models side by side](docs/screenshots/07-three-models.png) |

Screenshots show the built-in model "Sick" (CC0, see
[NOTICE.md](NOTICE.md)).

## What it is for

- **Drawing reference:** pose a character, frame it with the free
  camera, and export a PNG (or all 8 directions at once) to draw from.
- **Checking a model:** open a `.pmx` on your phone and see its
  textures, morphs, and physics without a PC.
- **Pose and motion preview:** apply `.vpd` poses and play `.vmd`
  motions, pausing any frame as a reference.
- **Physics check:** run the jump test to see exactly which parts of
  a model have physics and how they move.

## Features

- **Import** `.pmx` / `.pmd` models directly, as a ZIP of the model
  folder with textures, or by multi-selecting the model plus its
  texture files. A chooser appears when several models are picked,
  and missing textures are named in a warning. (`.rar` / `.7z` must
  be extracted first.)
- **20 friendly joints** with draggable dots and Forward/back, Twist,
  and Sideways sliders that mean the same on every joint, plus
  two-bone IK dragging for wrists and ankles.
- **12 pose presets:** Base pose, Relaxed, Wave, Run, Sit, Martial
  arts, Walk, Jump, Idol, Action, Sit on floor, Lie down. Presets are
  normalized to each model's rest pose, so they look right on both
  T-pose and A-pose models.
- **Facial expressions:** quick Blink / Smile / Mouth open plus the
  full morph list with a slider.
- **Pose and motion files:** `.vpd` import and export, `.vmd`
  playback with scrub and speed control.
- **Physics, two layers:** real Bullet rigid-body physics for
  imported models (hair, skirt, tails, sleeves), plus spring-gravity
  simulation for hair, skirt/ribbon, and breasts that falls toward
  the floor in bent, lying, and tilted poses, with strength and
  gravity sliders. The two never double-drive the same bone.
- **Physics jump test:** the model jumps in a loop while colored
  markers and a legend show which parts have physics and whether
  Bullet or spring gravity drives them.
- **Up to 3 models** at once, each with its own pose, position,
  rotation, and physics; tap a model to make it active.
- **Hand accessories** (`.pmx` props attached to either wrist, with
  offset/rotate/scale) and **finger pose presets**.
- **Camera:** Pose / Move model / Camera modes. One finger on empty
  space pans, two fingers rotate and pinch-zoom, and Camera mode is a
  clean free camera with no buttons blocking the view. Camera
  presets, turntable, rule-of-thirds overlay, and silhouette mode.
- **Export** PNG or 8-direction PNG sets.
- **Indonesian / English UI**, switchable any time and remembered.
- **Offline and light:** everything runs on-device in a WebView, with
  adaptive render resolution and an optional FPS indicator.

## How to use

1. Tap **Import** and pick a `.pmx` / `.pmd` file together with its
   texture files, or a ZIP containing the whole model folder.
2. In **Pose** mode, drag the orange joint dots, or select a joint
   chip at the bottom and use the sliders. One finger on empty space
   pans the camera; two fingers rotate and zoom.
3. Open the **☰ menu** for pose presets, expressions, characters,
   camera, physics, and display options.
4. Use **Camera** mode for a clean view, then tap **PNG** to export.

## Building from source

The app is a small Android shell (one Java activity) around a web app
(Three.js + three-mmd) bundled with esbuild. No Gradle needed.

### Prerequisites

- JDK 17
- Android SDK with build-tools 34.0.0 and platform android-34
- Node.js + npm
- Python 3 and `zip`

### Build

```sh
export ANDROID_SDK=/path/to/android-sdk   # or ANDROID_HOME
export JAVA_HOME=/path/to/jdk-17          # optional if java is on PATH
./build.sh
```

This installs web dependencies with `npm ci` on first run, embeds the
built-in model, bundles the web app, and produces
`dist/MMD-Poser-v2.5.apk`.

### Signing

- Without any environment variables, the APK is signed with a
  throwaway **debug keystore**, so anyone can build and try it.
  Debug-signed APKs cannot update a release-signed install.
- For a release build, set a password and the script creates (once)
  and uses `android/release.keystore`:

  ```sh
  KEYSTORE_PASSWORD='your-password' ./build.sh
  ```

  Optional: `KEY_PASSWORD` (defaults to the keystore password),
  `KEY_ALIAS` (default `mmdposer`), `KEYSTORE_PATH`. **Back up the
  keystore and keep the password private**: Android only installs
  updates signed with the same key, and keystores are git-ignored so
  they are never committed.

### Project structure

```
android/            Android shell: manifest, MainActivity.java, icons
web/
  index.html        UI layout and styles
  src/main.js       The whole app: posing, physics, gestures, i18n
  src/ammo-*.js     Vendored Bullet/Ammo WASM runtime (see NOTICE.md)
  sick.glb          Built-in model "Sick" (CC0, see NOTICE.md)
  package.json      Web dependencies (three, three-mmd, ...)
tools/
  embed-sick.py     Embeds sick.glb as base64 for the WebView
  export-sick.py    Blender script that produced sick.glb
docs/screenshots/   Preview images used in this README
third_party_licenses/  License texts of bundled components
build.sh            One-command APK build
CHANGELOG.md        Full version history, v1.0 to latest
NOTICE.md           Third-party attribution and license notes
```

Generated files (`web/app.js`, `web/sick-data.js`, `android/assets/`,
`build/`, `dist/`, `node_modules/`) are git-ignored and recreated by
`build.sh`.

## License

No license has been chosen for the MMD Poser source code yet; until
the project owner adds one, default copyright applies. Third-party
components keep their own licenses, listed in
[NOTICE.md](NOTICE.md). Imported models remain their authors'
property; follow each model author's terms.
