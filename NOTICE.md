# Third-party notices

MMD Poser is built with the open-source components below. Their full
license texts are in [`third_party_licenses/`](third_party_licenses/).

## JavaScript dependencies (installed with `npm ci` in `web/`)

| Component | Version | License |
| --- | --- | --- |
| [three](https://github.com/mrdoob/three.js) | 0.186.1 | MIT |
| [@takahirox/three-mmd](https://www.npmjs.com/package/@takahirox/three-mmd) | 0.1.4 | MIT |
| [mmd-parser](https://github.com/takahirox/mmd-parser) | 1.1.4 | MIT |
| [fflate](https://github.com/101arrowz/fflate) | 0.8.4 | MIT |
| [esbuild](https://github.com/evanw/esbuild) (build tool) | 0.28.2 | MIT |

`@takahirox/three-mmd` itself contains adapted Three.js MMD addons;
see `third_party_licenses/three-mmd-THIRD_PARTY_NOTICES.md` for its
own attribution details.

## Bullet physics runtime (`web/src/ammo-factory.js`, `web/src/ammo-wasm.js`)

These two files are a vendored Ammo/Bullet WebAssembly runtime. Per
the header embedded in the files, they were generated from the
official Bullet source (commit
`d3afe76132fc76b0f9b2359cbaef47a3766e7fbb`): Bullet is licensed
under the zlib license, and the Emscripten-generated runtime code is
under the MIT / University of Illinois NCSA licenses. They are
included unchanged so the app works fully offline.

## Built-in model (`web/sick.glb`)

The default startup character "Sick" is a slimmed re-export (reduced
textures, face morphs trimmed) of a CC0 1.0 model obtained from
BOOTH, audited as CC0 with third-party SDK/lilToon components
excluded from this package. Attribution is appreciated but not
required under CC0. If you redistribute this project, keep this note
so the model's provenance stays clear.

## Imported models

MMD Poser ships no other character models. Models, poses, and
motions that users import (`.pmx`, `.pmd`, `.vpd`, `.vmd`) remain the
property of their respective authors; follow each author's terms for
use and for images exported from the app.

## Project license

No license has been chosen for the MMD Poser source code itself yet.
Until the project owner adds one, default copyright applies: please
ask before redistributing or reusing the code.
