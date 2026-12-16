// One command: add Android platform (first run), patch it, sync web files, optionally build the APK.
const { execSync } = require('child_process');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const run = (c, cwd = root) => execSync(c, { cwd, stdio: 'inherit' });

if (!fs.existsSync(path.join(root, 'android'))) {
  run('npx cap add android');
  run('node scripts/patch-android.js');
  if (fs.existsSync(path.join(root, 'assets', 'icon.png'))) { try { run('npx --yes @capacitor/assets generate --android'); } catch (e) { console.log('Icon step skipped'); } }
}
run('npx cap sync android');

if (process.argv.includes('--build')) {
  const win = process.platform === 'win32';
  const gw = path.join(root, 'android', win ? 'gradlew.bat' : 'gradlew');
  if (!win) fs.chmodSync(gw, 0o755);
  run(`"${gw}" assembleDebug`, path.join(root, 'android'));
  console.log('\nAPK ready: android/app/build/outputs/apk/debug/app-debug.apk');
}
