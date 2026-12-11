package com.netibalasiksha.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.graphics.Color;
import android.os.Build;
import android.view.View;
import android.view.WindowInsets;
import android.view.Window;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Locale;

/**
 * Neti Bala Siksha (నేటి బాల శిక్ష) — Android app.
 * Shows the live website full-screen and gives it Android's own
 * Indian-English text-to-speech and speech recognition.
 */
public class MainActivity extends Activity {

    static final String HOME = "https://netibalasiksha.vercel.app/";
    static final String HOST = "netibalasiksha.vercel.app";
    static final int REQ_SPEECH = 42;

    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady = false;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        requestWindowFeature(Window.FEATURE_NO_TITLE);

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#FAF7F0"));
        android.widget.FrameLayout root = new android.widget.FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#13235B")); // shows behind the status bar
        root.addView(web, new android.widget.FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        // Keep the page clear of the status bar and navigation bar (Android 15+ draws edge-to-edge)
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            int top, bottom, left, right;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                top = i.top; bottom = i.bottom; left = i.left; right = i.right;
            } else {
                top = insets.getSystemWindowInsetTop(); bottom = insets.getSystemWindowInsetBottom();
                left = insets.getSystemWindowInsetLeft(); right = insets.getSystemWindowInsetRight();
            }
            v.setPadding(left, top, right, bottom);
            return insets;
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " NetiBalaSikshaApp/1.0");
        CookieManager.getInstance().setAcceptCookie(true);

        web.addJavascriptInterface(new Bridge(), "NBSAndroid");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (isTrusted(u)) return false; // stay in app
                openOutside(u); // Instagram, WhatsApp, YouTube, email, APK… open in their own apps
                return true;
            }

            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                currentUrl = url;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError err) {
                if (req.isForMainFrame()) {
                    view.loadDataWithBaseURL(null, OFFLINE_HTML, "text/html", "utf-8", null);
                }
            }
        });

        // PDFs (Spell Bee material) cannot be shown inside a WebView: save them to Downloads.
        web.setDownloadListener((url, agent, disposition, mime, length) -> {
            Uri u = Uri.parse(url);
            if (!isTrusted(u)) return;
            try {
                android.app.DownloadManager.Request r = new android.app.DownloadManager.Request(u);
                String name = android.webkit.URLUtil.guessFileName(url, disposition, mime);
                r.setNotificationVisibility(android.app.DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                r.setDestinationInExternalPublicDir(android.os.Environment.DIRECTORY_DOWNLOADS, name);
                ((android.app.DownloadManager) getSystemService(DOWNLOAD_SERVICE)).enqueue(r);
                Toast.makeText(this, "Downloading to Downloads: " + name, Toast.LENGTH_LONG).show();
            } catch (Exception e) {
                openOutside(u); // older Android without storage permission
            }
        });

        tts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS) {
                ttsReady = true;
                tts.setLanguage(new Locale("en", "IN"));
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String id) { report(id, "__nbsLine"); }
                    @Override public void onDone(String id) { if (id.endsWith("_last")) report(id, "__nbsDone"); }
                    @Override public void onError(String id) { if (id.endsWith("_last")) report(id, "__nbsDone"); }
                });
            }
        });

        Uri link = getIntent() != null ? getIntent().getData() : null;
        web.loadUrl(isTrusted(link) ? link.toString() : HOME);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (isTrusted(intent.getData())) web.loadUrl(intent.getData().toString());
    }

    /** Only our own site may load inside the app (and use the speech bridge). */
    static boolean isTrusted(Uri u) {
        return u != null && "https".equals(u.getScheme()) && HOST.equalsIgnoreCase(u.getHost());
    }

    private volatile String currentUrl = HOME;

    private boolean onOurSite() {
        return isTrusted(Uri.parse(currentUrl == null ? "" : currentUrl));
    }

    private void openOutside(Uri u) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "No app found to open this link", Toast.LENGTH_SHORT).show();
        }
    }

    /** Android Back: previous page in the site, else the home page, and only leave the app from home. */
    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else if (!atHome()) web.loadUrl(HOME);
        else super.onBackPressed();
    }

    private boolean atHome() {
        Uri u = Uri.parse(currentUrl == null ? HOME : currentUrl);
        String path = u.getPath();
        return path == null || path.isEmpty() || path.equals("/");
    }

    @Override
    protected void onActivityResult(int req, int result, Intent data) {
        super.onActivityResult(req, result, data);
        if (req != REQ_SPEECH) return;
        JSONArray arr = new JSONArray();
        if (result == RESULT_OK && data != null) {
            ArrayList<String> heard = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (heard != null) for (String h : heard) arr.put(h);
        }
        final String js = "window.__nbsSpeechResult && window.__nbsSpeechResult(" + arr.toString() + ")";
        web.post(() -> web.evaluateJavascript(js, null));
    }

    @Override
    protected void onDestroy() {
        if (tts != null) { tts.stop(); tts.shutdown(); }
        if (web != null) web.destroy();
        super.onDestroy();
    }

    private volatile int queueGen = 0;

    /** Utterance ids look like "q<gen>_<index>" or "q<gen>_<index>_last". Tells the page which line is being read. */
    private void report(String id, String fn) {
        if (id == null || !id.startsWith("q")) return;
        String[] p = id.substring(1).split("_");
        if (p.length < 2 || !String.valueOf(queueGen).equals(p[0])) return; // an old, stopped queue
        final String js = "window." + fn + " && window." + fn + "(" + Integer.parseInt(p[1]) + ")";
        web.post(() -> web.evaluateJavascript(js, null));
    }

    private Locale localeFor(String lang) {
        return Locale.forLanguageTag(lang == null || lang.isEmpty() ? "en-IN" : lang);
    }

    /** Functions the website can call: window.NBSAndroid.speak(...) / listen() */
    class Bridge {
        @JavascriptInterface
        public boolean speak(String text, float rate, String lang) {
            if (!onOurSite() || !ttsReady || text == null) return false;
            Locale loc = Locale.forLanguageTag(lang == null || lang.isEmpty() ? "en-IN" : lang);
            if (tts.isLanguageAvailable(loc) < 0) loc = new Locale("en", "IN");
            tts.setLanguage(loc);
            tts.setSpeechRate(Math.max(0.3f, Math.min(1.5f, rate)));
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "nbs");
            return true;
        }

        /** Reads many lines in order, each waiting for the last to finish. JSON: [{text, lang, rate}, ...]. */
        @JavascriptInterface
        public boolean speakQueue(String json) {
            if (!onOurSite() || !ttsReady || json == null) return false;
            try {
                JSONArray arr = new JSONArray(json);
                int gen = ++queueGen;
                tts.stop();
                int n = arr.length();
                for (int i = 0; i < n; i++) {
                    JSONObject o = arr.getJSONObject(i);
                    Locale loc = localeFor(o.optString("lang", "en-IN"));
                    String text = o.optString("text", "");
                    if (tts.isLanguageAvailable(loc) < 0) {
                        // No voice for this language on the phone (often Telugu): skip it rather than read it wrongly.
                        text = " ";
                        loc = new Locale("en", "IN");
                    }
                    tts.setLanguage(loc);
                    tts.setSpeechRate(Math.max(0.3f, Math.min(1.5f, (float) o.optDouble("rate", 0.9) * 1.05f)));
                    tts.speak(text, TextToSpeech.QUEUE_ADD, null, "q" + gen + "_" + i + (i == n - 1 ? "_last" : ""));
                }
                tts.setLanguage(new Locale("en", "IN"));
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /** Saves a file the page made (flyer PNG/PDF) to Downloads, then opens the share sheet. */
        @JavascriptInterface
        public boolean saveFile(String base64, String name, String mime, boolean share) {
            if (!onOurSite() || base64 == null || name == null) return false;
            if (!("image/png".equals(mime) || "application/pdf".equals(mime))) return false;
            final String safe = name.replaceAll("[^A-Za-z0-9._-]", "_");
            try {
                byte[] bytes = android.util.Base64.decode(base64, android.util.Base64.DEFAULT);
                Uri uri = saveToDownloads(bytes, safe, mime);
                if (uri == null) return false;
                runOnUiThread(() -> {
                    Toast.makeText(MainActivity.this, "Saved to Downloads: " + safe, Toast.LENGTH_LONG).show();
                    if (share && "content".equals(uri.getScheme())) {
                        Intent send = new Intent(Intent.ACTION_SEND);
                        send.setType(mime);
                        send.putExtra(Intent.EXTRA_STREAM, uri);
                        send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        try { startActivity(Intent.createChooser(send, "Send the flyer")); } catch (ActivityNotFoundException ignored) { }
                    }
                });
                return true;
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "Could not save the file", Toast.LENGTH_LONG).show());
                return false;
            }
        }

        @JavascriptInterface
        public void stopSpeaking() { queueGen++; if (tts != null) tts.stop(); }

        @JavascriptInterface
        public boolean hasVoice(String lang) { return ttsReady && tts.isLanguageAvailable(localeFor(lang)) >= 0; }

        @JavascriptInterface
        public boolean canSpeak() { return onOurSite() && ttsReady; }

        @JavascriptInterface
        public void listen() {
            if (!onOurSite()) return;
            runOnUiThread(() -> {
                Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-IN");
                i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 10);
                i.putExtra(RecognizerIntent.EXTRA_PROMPT, "Say the word");
                try {
                    startActivityForResult(i, REQ_SPEECH);
                } catch (ActivityNotFoundException e) {
                    Toast.makeText(MainActivity.this, "Speech recognition is not available on this phone", Toast.LENGTH_LONG).show();
                    web.evaluateJavascript("window.__nbsSpeechResult && window.__nbsSpeechResult([])", null);
                }
            });
        }
    }

    /** Android 10+: MediaStore Downloads (no permission needed). Older: public Downloads folder (asks storage permission once). */
    private Uri saveToDownloads(byte[] bytes, String name, String mime) throws java.io.IOException {
        if (Build.VERSION.SDK_INT >= 29) {
            android.content.ContentValues v = new android.content.ContentValues();
            v.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, name);
            v.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, mime);
            v.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, android.os.Environment.DIRECTORY_DOWNLOADS);
            Uri uri = getContentResolver().insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
            if (uri == null) return null;
            try (java.io.OutputStream out = getContentResolver().openOutputStream(uri)) { out.write(bytes); }
            return uri;
        }
        if (checkSelfPermission(android.Manifest.permission.WRITE_EXTERNAL_STORAGE) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
            runOnUiThread(() -> {
                requestPermissions(new String[]{android.Manifest.permission.WRITE_EXTERNAL_STORAGE}, 7);
                Toast.makeText(this, "Allow storage, then tap Download again", Toast.LENGTH_LONG).show();
            });
            return null;
        }
        java.io.File dir = android.os.Environment.getExternalStoragePublicDirectory(android.os.Environment.DIRECTORY_DOWNLOADS);
        dir.mkdirs();
        java.io.File f = new java.io.File(dir, name);
        try (java.io.FileOutputStream out = new java.io.FileOutputStream(f)) { out.write(bytes); }
        android.media.MediaScannerConnection.scanFile(this, new String[]{f.getAbsolutePath()}, new String[]{mime}, null);
        // Older Android: share through the media store so other apps can read it.
        String img = "image/png".equals(mime) ? android.provider.MediaStore.Images.Media.insertImage(getContentResolver(), f.getAbsolutePath(), name, null) : null;
        return img != null ? Uri.parse(img) : Uri.fromFile(f);
    }

    static final String OFFLINE_HTML =
        "<html><head><meta name='viewport' content='width=device-width,initial-scale=1'></head>"
        + "<body style='font-family:sans-serif;background:#faf7f0;color:#20242c;text-align:center;padding:60px 24px'>"
        + "<h2 style='color:#d81f26'>నేటి బాల శిక్ష</h2><p>No internet connection.</p>"
        + "<p>Please connect to the internet and try again.</p>"
        + "<button onclick=\"location.href='" + HOME + "'\" style='padding:12px 24px;border-radius:12px;border:0;background:#13235b;color:#fff;font-size:16px'>Try again</button>"
        + "</body></html>";
}
