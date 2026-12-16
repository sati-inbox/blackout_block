# Blackout Block 3D - Capacitor Android project

A game by **Rakshit Sati**. Designed, developed and built by Rakshit Sati.

## Structure
```
package.json              dependencies + npm scripts
capacitor.config.json     app id, name, colors
www/index.html            the game (three.js is bundled locally, works offline)
www/three.min.js          three.js r128
scripts/setup.js          adds Android platform, patches it, syncs, builds
scripts/patch-android.js  landscape lock, immersive fullscreen, notch, vibration
.github/workflows/android.yml   free cloud APK build on GitHub
```

## Option A - build on your computer
Needs: Node 18+, JDK 17, Android SDK (Android Studio installs it).
```
npm install
npm run apk
```
Debug APK: `android/app/build/outputs/apk/debug/app-debug.apk`

Prefer Android Studio? Run `npm run setup`, then `npm run open`, and press Run.

## Option B - no setup, build in the cloud
1. Create a GitHub repo and upload this whole folder.
2. Open the Actions tab, run "Build APK" (or just push to main).
3. Download `blackout-block-apk` from the finished run and install the APK.

## After you edit the game
Change `www/index.html`, then run `npm run apk` again (or `npm run sync` if you only use Android Studio).

## Release / Play Store build
```
keytool -genkey -v -keystore release.keystore -alias bb -keyalg RSA -keysize 2048 -validity 10000
```
In Android Studio: Build > Generate Signed Bundle / APK, choose your keystore. Keep the keystore safe and never commit it.

## Change the app id or name
Edit `appId` and `appName` in `capacitor.config.json` BEFORE the first `npm run setup`. If you already generated `android/`, delete that folder and run setup again.

## App icon
Put a 1024x1024 `assets/icon.png` and run `npx @capacitor/assets generate --android`.

## Publish a release APK on GitHub
```
git tag v1.1.0 && git push origin v1.1.0
```
The workflow builds the APK and attaches it to a GitHub Release automatically.

`assets/icon.png` and `assets/splash.png` are turned into the Android launcher icon and splash screen on first setup. Replace them with your own art any time.
