package id.darfin.peluang;

import android.app.Activity;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.Toast;
import java.io.IOException;
import java.io.ByteArrayInputStream;

public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView browser;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        browser = new WebView(this);
        setContentView(browser);
        if (android.os.Build.VERSION.SDK_INT >= 35) {
            browser.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener(){
                public WindowInsets onApplyWindowInsets(View v, WindowInsets w) {
                    android.graphics.Insets insets = w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                    v.setPadding(insets.left,insets.top,insets.right,insets.bottom);
                    return WindowInsets.CONSUMED;
                }
            });
            browser.requestApplyInsets();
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
        browser.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri uri=req.getUrl();
                if (!"https".equals(uri.getScheme())) return true;
                if (HOST.equals(uri.getHost())) return false;
                if (req.isForMainFrame()) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW,uri).addCategory(Intent.CATEGORY_BROWSABLE)); }
                    catch (ActivityNotFoundException error) {
                        Toast.makeText(view.getContext(),"Browser tidak ditemukan",Toast.LENGTH_SHORT).show();
                    }
                }
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                Uri u=req.getUrl();
                if ("https".equals(u.getScheme()) && ("boards-api.greenhouse.io".equals(u.getHost()) || "api.smartrecruiters.com".equals(u.getHost())) && !req.isForMainFrame()) return null;
                String path=u.getPath();
                if (HOST.equals(u.getHost()) && path!=null && path.matches("/[a-zA-Z0-9_-]+[.][a-zA-Z0-9]+")) {
                    String mime=path.endsWith(".mjs")?"text/javascript":path.endsWith(".css")?"text/css":
                       path.endsWith(".webp")?"image/webp":path.endsWith(".woff2")?"font/woff2":
                       path.endsWith(".json")?"application/json":path.endsWith(".svg")?"image/svg+xml":
                       path.endsWith(".png")?"image/png":"text/html";
                    try {return new WebResourceResponse(mime, mime.startsWith("text")?"UTF-8":null,getAssets().open(path.substring(1)));}
                    catch(IOException ignored) {}
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",null,new ByteArrayInputStream(new byte[0]));
            }
        });
        browser.loadUrl("https://"+HOST+"/index.html");
    }
    @Override public void onBackPressed(){
        browser.evaluateJavascript("(function(){const d=document.querySelector('#picker[open]')||document.querySelector('dialog[open]'); if(d){d.close();return true}return false})()",new ValueCallback<String>(){
            public void onReceiveValue(String handled) {
                if ("true".equals(handled)) return;
                if(browser.canGoBack()) browser.goBack(); else finish();
            }
        });
    }
    @Override protected void onDestroy(){
        browser.destroy();
        super.onDestroy();
    }
}
