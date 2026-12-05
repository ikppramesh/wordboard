#!/bin/bash
# Builds the Neti Bala Siksha APK using only the Android SDK command-line tools (no Gradle download needed).
# Output: build/neti-bala-siksha.apk   (also copied to ../public/download/ for the website)
set -euo pipefail
cd "$(dirname "$0")"
SDK="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
BT="$SDK/build-tools/36.0.0"
JAR="$SDK/platforms/android-36/android.jar"
export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home}"
export PATH="$JAVA_HOME/bin:$PATH"
KEYSTORE="${KEYSTORE:-$HOME/.netibalasiksha/release.keystore}"

rm -rf build && mkdir -p build/res build/gen build/classes build/dex
"$BT/aapt2" compile --dir res -o build/res/
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml --java build/gen -o build/unsigned.apk build/res/*.flat
javac --release 11 -nowarn -classpath "$JAR" -d build/classes $(find src build/gen -name '*.java')
"$BT/d8" --release --min-api 24 --lib "$JAR" --output build/dex $(find build/classes -name '*.class')
(cd build/dex && zip -q -u ../unsigned.apk classes.dex)
"$BT/zipalign" -f -p 4 build/unsigned.apk build/aligned.apk

if [ ! -f "$KEYSTORE" ]; then
  mkdir -p "$(dirname "$KEYSTORE")"
  PASS=$(openssl rand -hex 16)
  echo "$PASS" > "$(dirname "$KEYSTORE")/keystore-password.txt"; chmod 600 "$(dirname "$KEYSTORE")/keystore-password.txt"
  keytool -genkeypair -v -keystore "$KEYSTORE" -alias netibalasiksha -keyalg RSA -keysize 4096 -validity 10000 \
    -storepass "$PASS" -keypass "$PASS" -dname "CN=Neti Bala Siksha, O=Neti Bala Siksha, C=IN" >/dev/null 2>&1
  echo "Created signing key: $KEYSTORE  (BACK IT UP — needed for every future update)"
fi
PASS=$(cat "$(dirname "$KEYSTORE")/keystore-password.txt")
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-key-alias netibalasiksha --ks-pass "pass:$PASS" --key-pass "pass:$PASS" \
  --out build/neti-bala-siksha.apk build/aligned.apk
"$BT/apksigner" verify build/neti-bala-siksha.apk
mkdir -p ../public/download && cp build/neti-bala-siksha.apk ../public/download/neti-bala-siksha.apk
ls -la build/neti-bala-siksha.apk
