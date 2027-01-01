#!/usr/bin/env bash
# Build the MMD Poser APK without Gradle: javac + aapt2 + d8 + apksigner.
#
# Prerequisites (see README.md):
#   - JDK 17 (JAVA_HOME set, or java/keytool on PATH)
#   - Android SDK with build-tools 34.0.0 and platform android-34
#     (ANDROID_SDK or ANDROID_HOME set; override versions with
#      BUILD_TOOLS_VERSION / ANDROID_PLATFORM if needed)
#   - Node.js + npm, Python 3, zip
#
# Signing:
#   - With KEYSTORE_PASSWORD set, signs with android/release.keystore
#     (created on first run if missing; KEY_PASSWORD defaults to
#     KEYSTORE_PASSWORD, KEY_ALIAS defaults to "mmdposer").
#     Keep that keystore and password private and backed up: Android only
#     installs updates signed with the same key.
#   - Without it, signs with a throwaway debug keystore so anyone can
#     build and try the app. Debug-signed APKs cannot update a
#     release-signed install.
set -euo pipefail
cd "$(dirname "$0")"

SDK="${ANDROID_SDK:-${ANDROID_HOME:-}}"
if [ -z "$SDK" ]; then
  echo "ERROR: set ANDROID_SDK (or ANDROID_HOME) to your Android SDK path." >&2
  exit 1
fi
BT="$SDK/build-tools/${BUILD_TOOLS_VERSION:-34.0.0}"
ANDROID_JAR="$SDK/platforms/${ANDROID_PLATFORM:-android-34}/android.jar"
for f in "$BT/aapt2" "$BT/d8" "$BT/zipalign" "$BT/apksigner" "$ANDROID_JAR"; do
  if [ ! -e "$f" ]; then echo "ERROR: missing $f" >&2; exit 1; fi
done
if [ -n "${JAVA_HOME:-}" ]; then export PATH="$JAVA_HOME/bin:$PATH"; fi
for c in javac keytool node npm python3 zip; do
  command -v "$c" >/dev/null || { echo "ERROR: $c not found on PATH." >&2; exit 1; }
done

# 1. Bundle the web app into assets.
# The default model is embedded base64 in sick-data.js (script tag), NOT
# fetched as sick.glb: Android WebView fetch() rejects file:// asset URLs.
python3 tools/embed-sick.py
if [ ! -d web/node_modules ]; then (cd web && npm ci); fi
(cd web && npx esbuild src/main.js --bundle --minify --format=iife \
  --external:fs --external:path --outfile=app.js >/dev/null)
mkdir -p android/assets/www
cp web/index.html web/app.js web/sick-data.js android/assets/www/
rm -f android/assets/www/sick.glb

# 2. Compile resources + link APK skeleton
rm -rf build && mkdir -p build/classes build/dex
"$BT/aapt2" compile --dir android/res -o build/res.zip
"$BT/aapt2" link -I "$ANDROID_JAR" \
  --manifest android/AndroidManifest.xml \
  -A android/assets \
  -o build/unsigned.apk build/res.zip

# 3. Compile Java -> dex
find android/src -name '*.java' > build/sources.txt
javac -cp "$ANDROID_JAR" -d build/classes @build/sources.txt
"$BT/d8" --lib "$ANDROID_JAR" --output build/dex $(find build/classes -name '*.class')

# 4. Insert dex, align, sign
(cd build/dex && zip -q ../unsigned.apk classes.dex)
"$BT/zipalign" -f -p 4 build/unsigned.apk build/aligned.apk
mkdir -p dist
if [ -n "${KEYSTORE_PASSWORD:-}" ]; then
  KS="${KEYSTORE_PATH:-android/release.keystore}"
  ALIAS="${KEY_ALIAS:-mmdposer}"
  if [ ! -f "$KS" ]; then
    echo "Creating release keystore at $KS (back it up, keep it private)."
    keytool -genkeypair -keystore "$KS" -alias "$ALIAS" \
      -keyalg RSA -keysize 2048 -validity 10000 \
      -storepass "$KEYSTORE_PASSWORD" \
      -keypass "${KEY_PASSWORD:-$KEYSTORE_PASSWORD}" \
      -dname "CN=MMD Poser" >/dev/null 2>&1
  fi
  "$BT/apksigner" sign --ks "$KS" --ks-key-alias "$ALIAS" \
    --ks-pass "pass:$KEYSTORE_PASSWORD" \
    --key-pass "pass:${KEY_PASSWORD:-$KEYSTORE_PASSWORD}" \
    --out dist/MMD-Poser.apk build/aligned.apk
else
  echo "KEYSTORE_PASSWORD not set: signing with a debug keystore."
  KS="android/debug.keystore"
  if [ ! -f "$KS" ]; then
    keytool -genkeypair -keystore "$KS" -alias androiddebugkey \
      -keyalg RSA -keysize 2048 -validity 10000 \
      -storepass android -keypass android \
      -dname "CN=Android Debug,O=Android,C=US" >/dev/null 2>&1
  fi
  "$BT/apksigner" sign --ks "$KS" --ks-key-alias androiddebugkey \
    --ks-pass pass:android --key-pass pass:android \
    --out dist/MMD-Poser.apk build/aligned.apk
fi
"$BT/apksigner" verify dist/MMD-Poser.apk
"$BT/aapt2" dump badging dist/MMD-Poser.apk | sed -n "1,4p"
VER=$(grep -o 'versionName="[^"]*"' android/AndroidManifest.xml | head -1 \
  | sed 's/versionName="//;s/"//;s/ .*//')
cp dist/MMD-Poser.apk "dist/MMD-Poser-v$VER.apk"
ls -lh "dist/MMD-Poser-v$VER.apk"
echo BUILD_OK
