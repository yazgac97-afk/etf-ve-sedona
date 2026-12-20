package com.eray.yaklasma;

import android.app.Activity;
import android.content.Intent;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;

import java.io.OutputStream;

/**
 * Thin shell around the shared web app (assets/index.html, byte-identical to the Windows build).
 * Every behaviour lives in the web app; the shell only provides: back key, pause, night mode,
 * the system "save as" dialog and the file picker. No network code, no analytics, no permissions
 * beyond INTERNET (used only when the user sends something to their own AI provider).
 *
 * tools/build_apk.py emits the same logic as hand-assembled DEX for builds without the Android SDK;
 * keep the two in step.
 */
public class MainActivity extends Activity {
    WebView wv;
    ValueCallback<Uri[]> fileCb;
    String pending;

    static final int REQ_OPEN = 1, REQ_SAVE = 2;
    static final String MARK = " EFTveSedonaAndroid";

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        requestWindowFeature(android.view.Window.FEATURE_NO_TITLE);
        wv = new WebView(this);
        WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setUserAgentString(s.getUserAgentString() + (isNight() ? MARK + " ESNight" : MARK));
        wv.setWebChromeClient(new Chrome(this));
        setContentView(wv);
        wv.loadUrl("file:///android_asset/index.html");
    }

    boolean isNight() {
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    void js(String code) {
        if (wv != null) wv.evaluateJavascript(code, null);
    }

    /* Fold/unfold, rotation, split screen and night mode are handled without recreating the activity
       (see android:configChanges), so a running exercise is never restarted. */
    @Override
    public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        js(isNight() ? "window.__esNight&&window.__esNight(1)" : "window.__esNight&&window.__esNight(0)");
    }

    /* Back: the web app closes the keyboard/panel/step first and only asks to leave when nothing is open. */
    @Override
    public void onBackPressed() {
        js("window.__esBack?window.__esBack():prompt('ES_EXIT')");
    }

    @Override
    protected void onPause() {
        super.onPause();
        js("window.__esPause&&window.__esPause()");
    }

    @Override
    public void onActivityResult(int req, int res, Intent data) {
        if (req == REQ_OPEN) {
            ValueCallback<Uri[]> cb = fileCb;
            fileCb = null;
            if (cb != null) cb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
            return;
        }
        if (req == REQ_SAVE) {
            String p = pending;
            pending = null;
            if (res != RESULT_OK || data == null || p == null) { js("window.__esSaved&&window.__esSaved(2)"); return; }
            try {
                OutputStream os = getContentResolver().openOutputStream(data.getData());
                os.write(p.getBytes("UTF-8"));
                os.close();
                js("window.__esSaved&&window.__esSaved(1)");
            } catch (Throwable t) {
                js("window.__esSaved&&window.__esSaved(0)");
            }
        }
    }
}
