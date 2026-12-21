package id.darfin.peluang;

import android.app.Activity;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.content.res.ColorStateList;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.net.Network;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.*;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final String HOST = "darfin-peluang.pages.dev";
    private static final String HOME = "https://" + HOST + "/";
    private static final String OFFLINE = HOME + "?dp-offline=1";
    private static final String LEGACY = "https://appassets.androidplatform.net/migrate.html";
    private static final String MIGRATION = "cloudflare_storage_v1";
    private static final int GREEN=Color.rgb(0,117,85), LIGHT=Color.rgb(245,249,247);
    private static final int INK=Color.rgb(18,56,45), MUTED=Color.rgb(77,106,97);
    private final Handler mainHandler=new Handler(Looper.getMainLooper());
    private WebView browser;
    private LinearLayout root, toolbar, splash, error;
    private FrameLayout content;
    private ProgressBar progress, splashProgress;
    private TextView status, splashSubtitle;
    private ImageButton refreshButton, shareButton;
    private volatile boolean migrating, offlineMode;
    private boolean readingLegacy, writingLegacy, loading, destroyed, dark;
    private int generation;
    private float downX,downY;
    private boolean pullCandidate;
    private String legacyData;
    private Runnable timeout;
    private ConnectivityManager connectivity;
    private ConnectivityManager.NetworkCallback networkCallback;

    private static boolean isHome(Uri uri) {
        return uri != null && "https".equals(uri.getScheme()) && HOST.equals(uri.getHost())
            && (uri.getPort() == -1 || uri.getPort() == 443) && uri.getUserInfo() == null;
    }
    private static String localFile(Uri uri) {
        String path=uri.getPath();
        if (path==null||"/".equals(path)) return "index.html";
        if (path.matches("/[a-zA-Z0-9_-]+[.][a-zA-Z0-9]+")) return path.substring(1);
        return null;
    }
    private static String mime(String file) {
        if(file.endsWith(".mjs")) return "text/javascript";
        if(file.endsWith(".css")) return "text/css";
        if(file.endsWith(".json")) return "application/json";
        if(file.endsWith(".webp")) return "image/webp";
        if(file.endsWith(".woff2")) return "font/woff2";
        if(file.endsWith(".svg")) return "image/svg+xml";
        if(file.endsWith(".png")) return "image/png";
        if(file.endsWith(".html")) return "text/html";
        return "text/plain";
    }
    private WebResourceResponse localResponse(Uri uri) {
        if(!isHome(uri)) return unavailable(503,"Offline");
        String file=localFile(uri);
        if(file==null) return unavailable(404,"Not Found");
        try {
            String type=mime(file);
            String charset=type.startsWith("text/")||"application/json".equals(type)||"image/svg+xml".equals(type)?"UTF-8":null;
            return new WebResourceResponse(type,charset,200,"OK",Collections.singletonMap("Cache-Control","no-store"),getAssets().open(file));
        } catch(IOException ignored) {
            return unavailable(404,"Not Found");
        }
    }
    private WebResourceResponse unavailable(int code,String reason) {
        return new WebResourceResponse("text/plain","UTF-8",code,reason,Collections.singletonMap("Cache-Control","no-store"),new ByteArrayInputStream(new byte[0]));
    }
    private int dp(float n) { return Math.round(n*getResources().getDisplayMetrics().density); }
    private GradientDrawable shape(int color,float radius) {
        GradientDrawable d=new GradientDrawable();
        d.setColor(color);d.setCornerRadius(dp(radius));return d;
    }
    private TextView label(String value,int size,int color,boolean bold) {
        TextView t=new TextView(this);
        t.setText(value);t.setTextSize(size);t.setTextColor(color);
        if(bold)t.setTypeface(Typeface.create("sans-serif-medium",Typeface.NORMAL));
        return t;
    }
    private ImageButton action(int icon,String description) {
        ImageButton b=new ImageButton(this);
        b.setImageResource(icon);
        b.setContentDescription(description);
        b.setScaleType(ImageView.ScaleType.CENTER);
        b.setPadding(dp(8),dp(8),dp(8),dp(8));
        b.setBackground(new RippleDrawable(ColorStateList.valueOf(0x22007555),null,shape(Color.WHITE,22)));
        if(android.os.Build.VERSION.SDK_INT>=26)b.setTooltipText(description);
        return b;
    }
    private boolean online() {
        try {
            ConnectivityManager manager=(ConnectivityManager)getSystemService(CONNECTIVITY_SERVICE);
            NetworkCapabilities c=manager.getNetworkCapabilities(manager.getActiveNetwork());
            return c!=null&&c.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)&&c.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
        } catch(Exception ignored) {return true;}
    }
    private boolean migrated() {return getPreferences(MODE_PRIVATE).getBoolean(MIGRATION,false);}
    private void finishMigration() {
        getPreferences(MODE_PRIVATE).edit().putBoolean(MIGRATION,true).apply();
        legacyData=null;migrating=false;
    }
    private void createLayout() {
        root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(LIGHT);
        toolbar=new LinearLayout(this);toolbar.setGravity(Gravity.CENTER_VERTICAL);
        toolbar.setPadding(dp(16),0,dp(6),0);
        status=label("Menghubungkan…",12,MUTED,true);
        status.setMaxLines(1);
        toolbar.addView(status,new LinearLayout.LayoutParams(0,dp(44),1));
        status.setGravity(Gravity.CENTER_VERTICAL);
        refreshButton=action(R.drawable.ic_refresh,"Muat ulang");
        shareButton=action(R.drawable.ic_share,"Bagikan Darfin Peluang");
        toolbar.addView(refreshButton,new LinearLayout.LayoutParams(dp(48),dp(48)));
        toolbar.addView(shareButton,new LinearLayout.LayoutParams(dp(48),dp(48)));
        refreshButton.setOnClickListener(new View.OnClickListener(){public void onClick(View v){refresh();}});
        shareButton.setOnClickListener(new View.OnClickListener(){public void onClick(View v){share();}});
        root.addView(toolbar,new LinearLayout.LayoutParams(-1,dp(48)));
        content=new FrameLayout(this);root.addView(content,new LinearLayout.LayoutParams(-1,0,1));
        browser=new WebView(this);
        browser.setBackgroundColor(LIGHT);
        content.addView(browser,new FrameLayout.LayoutParams(-1,-1));
        progress=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);
        progress.setMax(100);
        progress.setProgressTintList(ColorStateList.valueOf(GREEN));
        progress.setProgressBackgroundTintList(ColorStateList.valueOf(0x18007555));
        content.addView(progress,new FrameLayout.LayoutParams(-1,dp(3),Gravity.TOP));
        splash=new LinearLayout(this);splash.setOrientation(LinearLayout.VERTICAL);
        splash.setGravity(Gravity.CENTER);
        splash.setPadding(dp(24),dp(20),dp(24),dp(24));
        splash.setBackgroundColor(LIGHT);
        ImageView logo=new ImageView(this);logo.setImageResource(R.drawable.icon);
        splash.addView(logo,new LinearLayout.LayoutParams(dp(82),dp(82)));
        TextView brand=label("Darfin Peluang",27,INK,true);brand.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams brandParams=new LinearLayout.LayoutParams(-1,-2);brandParams.topMargin=dp(15);
        splash.addView(brand,brandParams);
        TextView motto=label("Temukan kesempatan, siapkan masa depan.",15,MUTED,false);motto.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams mottoParams=new LinearLayout.LayoutParams(-1,-2);mottoParams.topMargin=dp(6);
        splash.addView(motto,mottoParams);
        ImageView hero=new ImageView(this);hero.setScaleType(ImageView.ScaleType.CENTER_CROP);hero.setBackground(shape(Color.rgb(222,240,233),20));hero.setClipToOutline(true);
        try(InputStream in=getAssets().open("peluang.webp")) {
            Bitmap bitmap=BitmapFactory.decodeStream(in);
            hero.setImageBitmap(bitmap);
        } catch(IOException ignored){}
        LinearLayout.LayoutParams illustration=new LinearLayout.LayoutParams(-1,dp(130));illustration.topMargin=dp(24);illustration.bottomMargin=dp(22);
        splash.addView(hero,illustration);
        splashProgress=new ProgressBar(this,null,android.R.attr.progressBarStyleSmall);
        splashProgress.setIndeterminateTintList(ColorStateList.valueOf(GREEN));
        splash.addView(splashProgress,new LinearLayout.LayoutParams(dp(28),dp(28)));
        splashSubtitle=label("Menyiapkan peluang terbaru…",13,MUTED,false);splashSubtitle.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams sub=new LinearLayout.LayoutParams(-1,-2);sub.topMargin=dp(10);
        splash.addView(splashSubtitle,sub);
        content.addView(splash,new FrameLayout.LayoutParams(-1,-1));
        error=new LinearLayout(this);error.setOrientation(LinearLayout.VERTICAL);error.setGravity(Gravity.CENTER);
        error.setPadding(dp(24),dp(24),dp(24),dp(24));error.setBackgroundColor(LIGHT);
        TextView title=label("Halaman belum tersedia",22,INK,true);title.setGravity(Gravity.CENTER);error.addView(title);
        TextView detail=label("Coba muat kembali Darfin Peluang. Salinan lokal dapat membantu saat jaringan terganggu.",16,MUTED,false);
        detail.setGravity(Gravity.CENTER);detail.setPadding(0,dp(12),0,dp(22));error.addView(detail);
        Button retry=new Button(this);retry.setText("Coba lagi");
        retry.setOnClickListener(new View.OnClickListener(){public void onClick(View v){loadPage(!online(),true,"");}});
        error.addView(retry);content.addView(error,new FrameLayout.LayoutParams(-1,-1));error.setVisibility(View.GONE);
        setContentView(root);
        setBars(false);
        if(android.os.Build.VERSION.SDK_INT>=35){
            root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener(){public WindowInsets onApplyWindowInsets(View v,WindowInsets w){
                android.graphics.Insets i=w.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(i.left,i.top,i.right,i.bottom);return WindowInsets.CONSUMED;
            }});
            root.requestApplyInsets();
        }
    }
    private void setBars(boolean isDark) {
        dark=isDark;
        int paper=dark?Color.rgb(20,39,35):LIGHT;
        int color=dark?Color.rgb(183,217,204):MUTED;
        root.setBackgroundColor(paper);toolbar.setBackgroundColor(paper);browser.setBackgroundColor(paper);
        status.setTextColor(color);
        refreshButton.setColorFilter(dark?Color.rgb(137,224,187):GREEN);
        shareButton.setColorFilter(dark?Color.rgb(137,224,187):GREEN);
        getWindow().setStatusBarColor(paper);getWindow().setNavigationBarColor(paper);
        getWindow().getDecorView().setSystemUiVisibility(dark?0:View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    }
    private void updateTheme() {
        if(destroyed||!isHome(Uri.parse(browser.getUrl()==null?"":browser.getUrl())))return;
        browser.evaluateJavascript("document.documentElement.classList.contains('dark')",new ValueCallback<String>(){public void onReceiveValue(String value){
            if(!destroyed&&("true".equals(value)!=dark))setBars("true".equals(value));
        }});
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);createLayout();
        WebSettings settings=browser.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setBuiltInZoomControls(true);settings.setDisplayZoomControls(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        browser.setWebChromeClient(new WebChromeClient(){
            @Override public void onProgressChanged(WebView view,int value){if(loading){progress.setProgress(value);}}
        });
        browser.setOnTouchListener(new View.OnTouchListener(){public boolean onTouch(View v,MotionEvent e){
            switch(e.getActionMasked()){
                case MotionEvent.ACTION_DOWN:
                    downX=e.getX();downY=e.getY();pullCandidate=!loading&&browser.getScrollY()==0&&downY<dp(180);
                    break;
                case MotionEvent.ACTION_POINTER_DOWN:case MotionEvent.ACTION_CANCEL:pullCandidate=false;break;
                case MotionEvent.ACTION_UP:
                    float dy=e.getY()-downY,dx=Math.abs(e.getX()-downX);
                    if(pullCandidate&&dy>dp(115)&&dy>dx*2&&browser.getScrollY()==0){
                        browser.evaluateJavascript("!document.querySelector('dialog[open]')",new ValueCallback<String>(){public void onReceiveValue(String value){if("true".equals(value))refresh();}});
                    }
                    pullCandidate=false;
                    mainHandler.postDelayed(new Runnable(){public void run(){updateTheme();}},180);
                    break;
            }
            return false;
        }});
        browser.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req){
                Uri uri=req.getUrl();
                if(isHome(uri)||(migrating&&LEGACY.equals(uri.toString())))return false;
                if(req.isForMainFrame()&&"https".equals(uri.getScheme())){
                    try{startActivity(new Intent(Intent.ACTION_VIEW,uri).addCategory(Intent.CATEGORY_BROWSABLE));}
                    catch(ActivityNotFoundException ex){Toast.makeText(MainActivity.this,"Browser tidak ditemukan",Toast.LENGTH_SHORT).show();}
                }
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest req){
                if(migrating&&LEGACY.equals(req.getUrl().toString())){
                    String stub="<!doctype html><html lang='id'><meta charset='utf-8'><title>Darfin Peluang</title></html>";
                    return new WebResourceResponse("text/html","UTF-8",new ByteArrayInputStream(stub.getBytes(StandardCharsets.UTF_8)));
                }
                return offlineMode?localResponse(req.getUrl()):null;
            }
            @Override public void onPageFinished(WebView view,String url){
                if(destroyed||error.getVisibility()==View.VISIBLE)return;
                if(migrating&&LEGACY.equals(url)&&!readingLegacy){
                    readingLegacy=true;
                    view.evaluateJavascript("(function(){try{var d={};['dp.records','dp.profile','dp.radars','dp.dark','dp.jobs2','dp.checked2'].forEach(function(k){var v=localStorage.getItem(k);if(v!==null)d[k]=v});return JSON.stringify(d)}catch(e){return null}})()",new ValueCallback<String>(){public void onReceiveValue(String value){
                        if(destroyed)return;
                        try{
                            String json=(String)new org.json.JSONTokener(value).nextValue();
                            JSONObject saved=new JSONObject(json);legacyData=saved.toString();
                            if(saved.length()==0)finishMigration();
                        }catch(Exception ignored){}
                        loadPage(!online(),false,"");
                    }});
                    return;
                }
                Uri uri=Uri.parse(url);
                if(!isHome(uri)||offlineMode!=("1".equals(uri.getQueryParameter("dp-offline"))))return;
                if(legacyData!=null&&!writingLegacy){
                    writingLegacy=true;
                    String payload=JSONObject.quote(legacyData).replace("\u2028","\\u2028").replace("\u2029","\\u2029");
                    view.evaluateJavascript("(function(){try{if(location.origin!=='https://darfin-peluang.pages.dev')return false;var d=JSON.parse("+payload+");Object.keys(d).forEach(function(k){if(localStorage.getItem(k)===null)localStorage.setItem(k,d[k])});return true}catch(e){return false}})()",new ValueCallback<String>(){public void onReceiveValue(String value){
                        if(destroyed)return;writingLegacy=false;
                        if("true".equals(value)){finishMigration();browser.reload();}else completePage();
                    }});
                }else completePage();
            }
            @Override public void onReceivedError(WebView view,WebResourceRequest req,WebResourceError ex){
                if(req.isForMainFrame()&&isHome(req.getUrl()))failed(req.getUrl());
            }
            @Override public void onReceivedHttpError(WebView view,WebResourceRequest req,WebResourceResponse ex){
                if(req.isForMainFrame()&&isHome(req.getUrl()))failed(req.getUrl());
            }
        });
        watchNetwork();
        if(!migrated()){
            migrating=true;
            status.setText("Menyiapkan data lama…");
            browser.loadUrl(LEGACY);
        }else loadPage(!online(),false,"");
    }
    private String currentSection(){
        String url=browser.getUrl();
        String section=url==null?null:Uri.parse(url).getFragment();
        return section!=null&&section.matches("jelajah|peta|tersimpan|lamaran")?"#"+section:"";
    }
    private void loadPage(boolean local,boolean force,String section) {
        if(destroyed)return;
        // Ignore callbacks from the previous navigation before changing transport mode.
        loading=false;
        browser.stopLoading();
        offlineMode=local;loading=true;
        int token=++generation;
        if(timeout!=null)mainHandler.removeCallbacks(timeout);
        error.setVisibility(View.GONE);
        status.setText(local?"Salinan offline · data dapat berubah":"Memuat versi terbaru…");
        splashSubtitle.setText(local?"Membuka salinan di perangkat…":"Menyiapkan peluang terbaru…");
        progress.setProgress(0);progress.setVisibility(View.VISIBLE);
        refreshButton.setEnabled(false);refreshButton.setAlpha(.5f);
        if(local)browser.getSettings().setCacheMode(WebSettings.LOAD_NO_CACHE);
        else browser.getSettings().setCacheMode(force?WebSettings.LOAD_NO_CACHE:WebSettings.LOAD_DEFAULT);
        timeout=new Runnable(){public void run(){
            if(destroyed||!loading||generation!=token)return;
            if(!offlineMode)loadPage(true,false,section);else showError();
        }};
        mainHandler.postDelayed(timeout,local?8000:12000);
        browser.loadUrl((local?OFFLINE:HOME)+section);
    }
    private void completePage(){
        if(destroyed)return;
        loading=false;
        if(timeout!=null)mainHandler.removeCallbacks(timeout);
        splash.setVisibility(View.GONE);progress.setVisibility(View.GONE);
        error.setVisibility(View.GONE);
        refreshButton.setEnabled(true);refreshButton.setAlpha(1f);
        if(!offlineMode)browser.getSettings().setCacheMode(WebSettings.LOAD_DEFAULT);
        updateStatus();updateTheme();
    }
    private void updateStatus(){
        if(destroyed||loading||status==null||error.getVisibility()==View.VISIBLE)return;
        if(offlineMode)status.setText(online()?"Online · muat ulang":"Offline · salinan lokal");
        else status.setText(online()?"Online · Darfin Peluang":"Offline · muat ulang");
    }
    private void watchNetwork(){
        connectivity=(ConnectivityManager)getSystemService(CONNECTIVITY_SERVICE);
        if(connectivity==null)return;
        networkCallback=new ConnectivityManager.NetworkCallback(){
            private void changed(){mainHandler.post(new Runnable(){public void run(){updateStatus();}});}
            @Override public void onAvailable(Network n){changed();}
            @Override public void onLost(Network n){changed();}
            @Override public void onCapabilitiesChanged(Network n,NetworkCapabilities c){changed();}
        };
        try{connectivity.registerDefaultNetworkCallback(networkCallback);}catch(Exception ignored){networkCallback=null;}
    }
    private void failed(Uri uri){
        if(destroyed||!loading)return;
        if(offlineMode!=("1".equals(uri.getQueryParameter("dp-offline"))))return;
        if(!offlineMode)loadPage(true,false,currentSection());else showError();
    }
    private void showError(){
        loading=false;
        if(timeout!=null)mainHandler.removeCallbacks(timeout);
        browser.stopLoading();splash.setVisibility(View.GONE);progress.setVisibility(View.GONE);error.setVisibility(View.VISIBLE);
        refreshButton.setEnabled(true);refreshButton.setAlpha(1f);status.setText("Gagal memuat · coba lagi");
    }
    private void refresh(){
        if(destroyed||loading)return;
        refreshButton.performHapticFeedback(android.view.HapticFeedbackConstants.CLOCK_TICK);
        loadPage(!online(),true,currentSection());
    }
    private void share(){
        Intent send=new Intent(Intent.ACTION_SEND);
        send.setType("text/plain");
        send.putExtra(Intent.EXTRA_SUBJECT,"Darfin Peluang");
        send.putExtra(Intent.EXTRA_TEXT,"Temukan beasiswa, lowongan, magang, dan pelatihan di Darfin Peluang. "+HOME);
        startActivity(Intent.createChooser(send,"Bagikan Darfin Peluang"));
    }
    @Override protected void onResume(){super.onResume();updateStatus();}
    @Override public void onBackPressed(){
        if(error.getVisibility()==View.VISIBLE||!isHome(Uri.parse(browser.getUrl()==null?"":browser.getUrl()))){finish();return;}
        browser.evaluateJavascript("(function(){var d=document.querySelector('#picker[open],dialog[open]');if(d){d.close();return true}return false})()",new ValueCallback<String>(){public void onReceiveValue(String value){
            if(destroyed||"true".equals(value))return;
            WebBackForwardList list=browser.copyBackForwardList();int prev=list.getCurrentIndex()-1;
            if(prev>=0){
                Uri uri=Uri.parse(list.getItemAtIndex(prev).getUrl());
                if(isHome(uri)&&offlineMode==("1".equals(uri.getQueryParameter("dp-offline")))){browser.goBack();return;}
            }
            finish();
        }});
    }
    @Override protected void onDestroy(){destroyed=true;
        if(networkCallback!=null&&connectivity!=null){try{connectivity.unregisterNetworkCallback(networkCallback);}catch(Exception ignored){}}mainHandler.removeCallbacksAndMessages(null);browser.stopLoading();browser.destroy();super.onDestroy();}
}
