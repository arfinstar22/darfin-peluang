package id.darfin.peluang;

import android.app.Activity;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.*;
import android.graphics.Color;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final String HOST = "darfin-peluang.pages.dev";
    private static final String HOME = "https://" + HOST + "/";
    private static final String LEGACY = "https://appassets.androidplatform.net/migrate.html";
    private static final String MIGRATION = "cloudflare_storage_v1";
    private WebView browser;
    private LinearLayout offline;
    private volatile boolean migrating;
    private boolean readingLegacy, writingLegacy, pageFailed;
    private String legacyData;
    private static boolean isHome(Uri uri) {
        return uri != null && "https".equals(uri.getScheme()) && HOST.equals(uri.getHost())
            && (uri.getPort() == -1 || uri.getPort() == 443) && uri.getUserInfo() == null;
    }
    private boolean migrated() {
        return getPreferences(MODE_PRIVATE).getBoolean(MIGRATION, false);
    }
    private void finishMigration() {
        getPreferences(MODE_PRIVATE).edit().putBoolean(MIGRATION, true).apply();
        legacyData = null;
        migrating = false;
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        browser = new WebView(this);
        root.addView(browser, new FrameLayout.LayoutParams(-1,-1));
        offline = new LinearLayout(this);
        offline.setOrientation(LinearLayout.VERTICAL);
        offline.setGravity(Gravity.CENTER);
        offline.setPadding(32,32,32,32);
        offline.setBackgroundColor(Color.rgb(245,249,247));
        TextView title = new TextView(this);
        title.setText("Koneksi belum tersedia");
        title.setTextColor(Color.rgb(11,73,57));
        title.setTextSize(23);
        title.setGravity(Gravity.CENTER);
        offline.addView(title);
        TextView message = new TextView(this);
        message.setText("Darfin Peluang memerlukan internet untuk membuka versi terbaru.");
        message.setTextColor(Color.rgb(52,78,70));
        message.setTextSize(16);
        message.setGravity(Gravity.CENTER);
        message.setPadding(0,16,0,24);
        offline.addView(message);
        Button retry = new Button(this);
        retry.setText("Coba lagi");
        retry.setOnClickListener(new View.OnClickListener(){ public void onClick(View v){loadHome();} });
        offline.addView(retry);
        root.addView(offline,new FrameLayout.LayoutParams(-1,-1));
        offline.setVisibility(View.GONE);
        setContentView(root);
        if (android.os.Build.VERSION.SDK_INT >= 35) {
            root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener(){ public WindowInsets onApplyWindowInsets(View v,WindowInsets w){
                android.graphics.Insets i=w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left,i.top,i.right,i.bottom);
                return WindowInsets.CONSUMED;
            }});
            root.requestApplyInsets();
        }
        WebSettings settings = browser.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setBuiltInZoomControls(true);
        settings.setDisplayZoomControls(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        browser.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri uri=req.getUrl();
                if (isHome(uri) || (migrating && LEGACY.equals(uri.toString()))) return false;
                if (req.isForMainFrame() && "https".equals(uri.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW,uri).addCategory(Intent.CATEGORY_BROWSABLE)); }
                    catch (ActivityNotFoundException error) {
                        Toast.makeText(view.getContext(),"Browser tidak ditemukan",Toast.LENGTH_SHORT).show();
                    }
                }
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                if (migrating && LEGACY.equals(req.getUrl().toString())) {
                    String html="<!doctype html><html lang='id'><meta charset='utf-8'><title>Darfin Peluang</title></html>";
                    return new WebResourceResponse("text/html","UTF-8",new ByteArrayInputStream(html.getBytes(StandardCharsets.UTF_8)));
                }
                return null;
            }
            @Override public void onPageFinished(WebView view,String url) {
                if (migrating && LEGACY.equals(url) && !readingLegacy) {
                    readingLegacy = true;
                    view.evaluateJavascript("(function(){try{var d={};['dp.records','dp.profile','dp.radars','dp.dark'].forEach(function(k){var v=localStorage.getItem(k);if(v!==null)d[k]=v});return JSON.stringify(d)}catch(e){return null}})()", new ValueCallback<String>(){public void onReceiveValue(String value){
                        try {
                            String json = (String)new org.json.JSONTokener(value).nextValue();
                            JSONObject saved = new JSONObject(json);
                            legacyData = saved.toString();
                            if (saved.length() == 0) finishMigration();
                        } catch (Exception ignored) {}
                        loadHome();
                    }});
                } else if (!pageFailed && isHome(Uri.parse(url)) && legacyData != null && !writingLegacy) {
                    writingLegacy=true;
                    String payload=JSONObject.quote(legacyData).replace("\u2028","\\u2028").replace("\u2029","\\u2029");
                    view.evaluateJavascript("(function(){try{if(location.origin!=='https://darfin-peluang.pages.dev')return false;var d=JSON.parse("+payload+");Object.keys(d).forEach(function(k){if(localStorage.getItem(k)===null)localStorage.setItem(k,d[k])});return true}catch(e){return false}})()", new ValueCallback<String>(){public void onReceiveValue(String value){
                        writingLegacy=false;
                        if ("true".equals(value)) {
                            finishMigration();
                            browser.reload();
                        }
                    }});
                } else if (!pageFailed && isHome(Uri.parse(url))) {
                    offline.setVisibility(View.GONE);
                }
            }
            @Override public void onReceivedError(WebView view,WebResourceRequest req,WebResourceError error) {
                if (req.isForMainFrame() && isHome(req.getUrl())) showOffline();
            }
            @Override public void onReceivedHttpError(WebView view,WebResourceRequest req,WebResourceResponse error) {
                if (req.isForMainFrame() && isHome(req.getUrl())) showOffline();
            }
        });
        if (!migrated()) {
            migrating = true;
            browser.loadUrl(LEGACY);
        } else loadHome();
    }
    private void loadHome() {
        pageFailed=false;
        offline.setVisibility(View.GONE);
        browser.loadUrl(HOME);
    }
    private void showOffline() {
        pageFailed=true;
        offline.setVisibility(View.VISIBLE);
    }
    @Override public void onBackPressed(){
        if (pageFailed || !isHome(Uri.parse(browser.getUrl()==null?"":browser.getUrl()))) {finish(); return;}
        browser.evaluateJavascript("(function(){const d=document.querySelector('#picker[open]')||document.querySelector('dialog[open]'); if(d){d.close();return true}return false})()",new ValueCallback<String>(){public void onReceiveValue(String value){
            if ("true".equals(value)) return;
            if (browser.canGoBack()) {
                WebBackForwardList history=browser.copyBackForwardList();
                int prev=history.getCurrentIndex()-1;
                if(prev>=0 && isHome(Uri.parse(history.getItemAtIndex(prev).getUrl()))) {
                    browser.goBack();
                    return;
                }
            }
            finish();
        }});
    }
    @Override protected void onDestroy(){
        browser.destroy();
        super.onDestroy();
    }
}
