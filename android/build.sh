#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
tools="${BUILD_TOOLS:-${ANDROID_HOME:-}/build-tools/35.0.0}"
jar="${ANDROID_JAR:-${ANDROID_HOME:-}/platforms/android-35/android.jar}"
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
mkdir -p "$out/res/drawable-nodpi" "$out/classes" "$out/assets"
cp dist/icon.png "$out/res/drawable-nodpi/"
cp dist/{index.html,main.css,app.mjs,icons.mjs,catalog.mjs,core.mjs,jobs.json,icon.png,icon.svg,peluang.webp,jakarta.woff2,OFL.txt} "$out/assets/"
"$tools/aapt2" compile --dir "$out/res" -o "$out/res.zip"
"$tools/aapt2" link -I "$jar" --manifest android/AndroidManifest.xml -A "$out/assets" -o "$out/app.apk" "$out/res.zip"
compiler=(javac)
if [[ -n "${ECJ:-}" ]]; then compiler=(java -jar "$ECJ" -proc:none); fi
"${compiler[@]}" -encoding UTF-8 -source 8 -target 8 -bootclasspath "$jar" -d "$out/classes" android/MainActivity.java
"$tools/d8" --lib "$jar" --min-api 26 --output "$out" "$out"/classes/id/darfin/peluang/*.class
(cd "$out" && zip -q app.apk classes.dex)
"$tools/zipalign" -f -p 4 "$out/app.apk" "$out/aligned.apk"
mkdir -p build
if [[ -z "${KEYSTORE:-}" ]]; then
  KEYSTORE=build/test.jks
  export SIGN_PASS=android
  if [[ ! -f "$KEYSTORE" ]]; then
    keytool -genkeypair -noprompt -keystore "$KEYSTORE" -storepass:env SIGN_PASS -alias demo -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Darfin Peluang Test"
  fi
fi
apk=build/Darfin-Peluang.apk
"$tools/apksigner" sign --ks "$KEYSTORE" --ks-pass env:SIGN_PASS --out "$apk" "$out/aligned.apk"
"$tools/apksigner" verify --verbose "$apk"
"$tools/aapt" dump badging "$apk" | head -n 8
