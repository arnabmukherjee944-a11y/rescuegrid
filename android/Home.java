package org.rescuegrid.trip;
import android.app.*;
import android.os.*;
import android.content.*;
import android.widget.*;
import android.graphics.Color;
import java.net.URI;

public class Home extends Activity {
  SharedPreferences prefs;
  TextView state;
  EditText url,key;
  CheckBox share;
  String[] permissions;
  TextView label(LinearLayout view,String s,int size){
    TextView t=new TextView(this);t.setText(s);t.setTextSize(size);t.setPadding(0,24,0,24);view.addView(t);return t;
  }
  public void onCreate(Bundle bundle){
    super.onCreate(bundle);
    prefs=getSharedPreferences("trip",0);
    ScrollView scroll=new ScrollView(this);
    LinearLayout view=new LinearLayout(this);view.setOrientation(LinearLayout.VERTICAL);view.setPadding(42,95,42,100);
    scroll.addView(view);setContentView(scroll);
    label(view,"RescueGrid Trip",32).setTextColor(Color.rgb(255,110,85));
    label(view,"Experimental motion monitor. Start before driving. Can miss crashes or trigger false alerts. No direct emergency calls. Keep GPS and notifications on. Uses extra battery.",16);
    state=label(view,"",18);
    url=new EditText(this);url.setHint("Approved HTTPS incident endpoint");url.setSingleLine();url.setText(prefs.getString("url",""));view.addView(url);
    key=new EditText(this);key.setHint("Device token");key.setInputType(129);key.setSaveEnabled(false);view.addView(key);
    share=new CheckBox(this);share.setText("After 30 seconds without cancellation, send location and time to this endpoint for configured contact and dispatch alerts. Otherwise save on phone only.");view.addView(share);
    Button start=new Button(this);start.setText("Start monitoring");view.addView(start);
    Button stop=new Button(this);stop.setText("Cancel alert / stop trip");view.addView(stop);
    permissions=Build.VERSION.SDK_INT>=33?new String[]{"android.permission.ACCESS_FINE_LOCATION","android.permission.ACCESS_COARSE_LOCATION","android.permission.POST_NOTIFICATIONS"}:new String[]{"android.permission.ACCESS_FINE_LOCATION","android.permission.ACCESS_COARSE_LOCATION"};
    start.setOnClickListener(v->{
      for(String p:permissions)if(checkSelfPermission(p)!=0){requestPermissions(permissions,7);return;}
      begin();
    });
    stop.setOnClickListener(v->{stopService(new Intent(this,Trip.class));refresh();});
    Button refresh=new Button(this);refresh.setText("Refresh status");view.addView(refresh);refresh.setOnClickListener(v->refresh());
  }
  public void onRequestPermissionsResult(int code,String[] names,int[] result){
    super.onRequestPermissionsResult(code,names,result);
    for(String p:permissions)if(checkSelfPermission(p)!=0){state.setText("Precise GPS and notification permission required.");return;}
    if(code==7)begin();
  }
  void begin(){
    if(Trip.running){refresh();return;}
    String target=url.getText().toString().trim(), token=key.getText().toString().trim();
    if(share.isChecked()){
      try{
        URI u=URI.create(target);
        if(!"https".equals(u.getScheme())||u.getHost()==null||u.getUserInfo()!=null||u.getQuery()!=null||token.length()<32)throw new Exception();
      }catch(Exception e){state.setText("Check HTTPS endpoint and token of at least 32 characters.");return;}
      prefs.edit().putString("url",target).apply();
    }
    startForegroundService(new Intent(this,Trip.class).putExtra("url",share.isChecked()?target:"").putExtra("token",token));
    state.setText("Starting…");state.postDelayed(this::refresh,1000);
  }
  public void onResume(){super.onResume();refresh();}
  void refresh(){
    state.setText((Trip.running?"Trip active":"Stopped")+"\n"+prefs.getString("status","Ready")+"\n"+prefs.getString("last",""));
  }
}
