package com.eray.yaklasma;

import android.content.Intent;
import android.net.Uri;
import android.webkit.JsPromptResult;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;

/** prompt() bridge: "ES_EXIT" and "ES_SAVE\n<mime>\n<file name>\n<content>"; plus the file picker for imports. */
class Chrome extends WebChromeClient {
    final MainActivity a;

    Chrome(MainActivity a) { this.a = a; }

    @Override
    public boolean onJsPrompt(WebView v, String url, String msg, String def, JsPromptResult r) {
        if ("ES_EXIT".equals(msg)) { r.confirm(""); a.finish(); return true; }
        if (msg != null && msg.startsWith("ES_SAVE\n")) {
            try {
                String rest = msg.substring(8);
                int i = rest.indexOf(10);
                String mime = rest.substring(0, i);
                rest = rest.substring(i + 1);
                int j = rest.indexOf(10);
                String name = rest.substring(0, j);
                a.pending = rest.substring(j + 1);
                Intent it = new Intent("android.intent.action.CREATE_DOCUMENT");
                it.addCategory("android.intent.category.OPENABLE");
                it.setType(mime);
                it.putExtra("android.intent.extra.TITLE", name);
                a.startActivityForResult(it, MainActivity.REQ_SAVE);
                r.confirm("1");
            } catch (Throwable t) {
                a.pending = null;
                r.confirm("0");
            }
            return true;
        }
        return false;
    }

    @Override
    public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (a.fileCb != null) a.fileCb.onReceiveValue(null);
        a.fileCb = cb;
        try {
            a.startActivityForResult(p.createIntent(), MainActivity.REQ_OPEN);
            return true;
        } catch (Throwable t) {
            a.fileCb = null;
            return false;
        }
    }
}
