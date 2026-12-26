#!/usr/bin/env bash
# 사용법: bash tests/ime/build.sh <만들 APK 경로>. ANDROID_HOME이 필요하다.
set -euo pipefail
cd "$(dirname "$0")"
BT="$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)"
JAR="$(ls -d "$ANDROID_HOME"/platforms/android-* | sort -V | tail -1)/android.jar"
W="$(mktemp -d)"
"$BT/aapt2" compile --dir res -o "$W/res.zip"
"$BT/aapt2" link -o "$W/ime.apk" -I "$JAR" --manifest AndroidManifest.xml --min-sdk-version 26 --target-sdk-version 34 "$W/res.zip"
javac -nowarn -source 11 -target 11 -classpath "$JAR" -d "$W/classes" src/TestIme.java
"$BT/d8" --lib "$JAR" --min-api 26 --output "$W" $(find "$W/classes" -name '*.class')
(cd "$W" && zip -q ime.apk classes.dex)
"$BT/zipalign" -f -p 4 "$W/ime.apk" "$W/aligned.apk"
keytool -genkeypair -keystore "$W/k.jks" -storepass testtest -alias t -keyalg RSA -keysize 2048 -validity 2 -dname CN=test 2>/dev/null
"$BT/apksigner" sign --ks "$W/k.jks" --ks-pass pass:testtest --out "$1" "$W/aligned.apk"
