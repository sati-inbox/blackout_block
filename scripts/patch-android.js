// Runs after `cap add android`. Makes the game landscape, fullscreen, notch-aware and vibration-capable.
const fs = require('fs'), path = require('path');
const main = path.join(__dirname, '..', 'android', 'app', 'src', 'main');

// 1) AndroidManifest: landscape lock + vibrate permission
const mf = path.join(main, 'AndroidManifest.xml');
let m = fs.readFileSync(mf, 'utf8');
if (!/android:screenOrientation/.test(m))
  m = m.replace('<activity', '<activity\n            android:screenOrientation="sensorLandscape"');
if (!m.includes('android.permission.VIBRATE'))
  m = m.replace('</manifest>', '    <uses-permission android:name="android.permission.VIBRATE" />\n</manifest>');
fs.writeFileSync(mf, m);

// 2) styles.xml: draw into the camera-notch area
const sf = path.join(main, 'res', 'values', 'styles.xml');
if (fs.existsSync(sf)) {
  let s = fs.readFileSync(sf, 'utf8');
  if (!s.includes('windowLayoutInDisplayCutoutMode'))
    s = s.replace(/(<style name="AppTheme\.NoActionBar"[^>]*>)/,
      '$1\n        <item name="android:windowLayoutInDisplayCutoutMode">shortEdges</item>');
  fs.writeFileSync(sf, s);
}

// 3) MainActivity: immersive sticky fullscreen + keep screen on
function find(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { const r = find(p); if (r) return r; }
    else if (f.name === 'MainActivity.java') return p;
  }
}
const ma = find(path.join(main, 'java'));
if (ma) {
  const src = fs.readFileSync(ma, 'utf8');
  const pkg = (src.match(/^package\s+([\w.]+);/m) || [])[1];
  fs.writeFileSync(ma, `package ${pkg};

import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        immersive();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) immersive();
    }

    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
}
`);
}
console.log('Android project patched.');
