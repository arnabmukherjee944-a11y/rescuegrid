package org.rescuegrid.trip;
import android.app.*;
import android.content.*;
import android.os.*;
import android.hardware.*;
import android.location.*;
import java.net.*;
import java.util.*;
import org.json.*;

public class Trip extends Service implements SensorEventListener,LocationListener {
  static volatile boolean running;
  final Handler handler=new Handler(Looper.getMainLooper());
  SensorManager sensors;
  LocationManager gps;
  PowerManager.WakeLock lock;
  NotificationManager notices;
  SharedPreferences prefs;
  Location fix;
  long start,last;
  int samples,windows;
  double peak,squares;
  boolean pending;
  String endpoint,token;
  public IBinder onBind(Intent i){return null;}
  Notification notice(String text,boolean alert){
    PendingIntent open=PendingIntent.getActivity(this,1,new Intent(this,Home.class),PendingIntent.FLAG_IMMUTABLE);
    PendingIntent cancel=PendingIntent.getService(this,2,new Intent(this,Trip.class).setAction("stop"),PendingIntent.FLAG_IMMUTABLE);
    Notification.Builder b=new Notification.Builder(this,alert?"impact":"monitor")
      .setSmallIcon(android.R.drawable.ic_dialog_alert).setOngoing(true).setContentIntent(open)
      .setContentTitle(alert?"Possible impact — cancel within 30 seconds":"RescueGrid Trip")
      .setContentText(text).addAction(new Notification.Action.Builder(null,alert?"Cancel and stop":"Stop trip",cancel).build());
    if(alert)b.setWhen(System.currentTimeMillis()+30000).setUsesChronometer(true).setChronometerCountDown(true);
    return b.build();
  }
  void status(String s){
    prefs.edit().putString("status",s).apply();
    notices.notify(1,notice(s,false));
  }
  void fail(String s){prefs.edit().putString("status",s).apply();stopSelf();}
  public int onStartCommand(Intent i,int flags,int id){
    if(i==null||"stop".equals(i.getAction())){stopSelf();return START_NOT_STICKY;}
    if(running)return START_NOT_STICKY;
    running=true;
    prefs=getSharedPreferences("trip",0);
    notices=getSystemService(NotificationManager.class);
    notices.createNotificationChannel(new NotificationChannel("monitor","Trip status",NotificationManager.IMPORTANCE_LOW));
    notices.createNotificationChannel(new NotificationChannel("impact","Motion warnings",NotificationManager.IMPORTANCE_HIGH));
    endpoint=i.getStringExtra("url");token=i.getStringExtra("token");
    try{
      startForeground(1,notice("Waiting for GPS",false));
      if(!notices.areNotificationsEnabled()||notices.getNotificationChannel("impact").getImportance()<NotificationManager.IMPORTANCE_DEFAULT)
        throw new IllegalStateException();
      sensors=getSystemService(SensorManager.class);gps=getSystemService(LocationManager.class);
      Sensor sensor=sensors.getDefaultSensor(Sensor.TYPE_LINEAR_ACCELERATION);
      if(sensor==null||!sensors.registerListener(this,sensor,20000)||!gps.isProviderEnabled("gps"))throw new IllegalStateException();
      gps.requestLocationUpdates("gps",1000,0,this);
      lock=getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK,"rescuegrid:trip");
      lock.acquire(4*60*60*1000L);
      handler.postDelayed(()->fail("Four-hour session ended"),4*60*60*1000L);
      start=last=SystemClock.elapsedRealtime();
      status("Waiting for GPS · up to four hours");
      handler.postDelayed(new Runnable(){public void run(){
        if(pending)return;
        if(SystemClock.elapsedRealtime()-last>10000||!notices.areNotificationsEnabled()){fail("Sensor or notifications unavailable");return;}
        if(!fresh())status("Paused · waiting for precise GPS");
        handler.postDelayed(this,10000);
      }},10000);
    }catch(Exception e){fail("Check GPS, linear motion sensor and alert permissions");}
    return START_NOT_STICKY;
  }
  boolean fresh(){return fix!=null&&fix.hasAccuracy()&&fix.getAccuracy()<=100&&SystemClock.elapsedRealtimeNanos()-fix.getElapsedRealtimeNanos()<20000000000L;}
  public void onLocationChanged(Location l){
    if(!fresh()&&!pending){windows=samples=0;peak=squares=0;start=SystemClock.elapsedRealtime();status("Calibrating · keep phone mounted");}
    fix=l;
  }
  public void onProviderEnabled(String s){}
  public void onProviderDisabled(String s){fix=null;}
  public void onStatusChanged(String s,int a,Bundle b){}
  public void onAccuracyChanged(Sensor s,int i){}
  public void onSensorChanged(SensorEvent e){
    last=SystemClock.elapsedRealtime();
    if(pending||!fresh())return;
    double sq=0;for(int i=0;i<3;i++)sq+=e.values[i]*e.values[i];
    peak=Math.max(peak,Math.sqrt(sq));squares+=sq;samples++;
    if(last-start<1000)return;
    if(samples>=15&&last-start<1500){
      if(windows>=30&&Model.unusual(peak,Math.sqrt(squares/samples))&&peak>25)alert(new Location(fix));
      if(++windows==30)status("Monitoring · "+(endpoint.isEmpty()?"local only":"sharing enabled"));
    }
    start=last;peak=squares=samples=0;
  }
  void alert(Location position){
    pending=true;
    long time=System.currentTimeMillis();
    notices.notify(2,notice(endpoint.isEmpty()?"Will save on phone only":"Will send an unverified alert with GPS",true));
    handler.postDelayed(()->{
      notices.cancel(2);
      String id=UUID.randomUUID().toString();
      String record="{\"sensor\":true,\"share\":true,\"id\":\""+id+"\",\"coords\":["+position.getLatitude()+","+position.getLongitude()+"],\"observedAt\":"+time+"}";
      prefs.edit().putString("last",new Date(time)+" · "+position.getLatitude()+", "+position.getLongitude()).putString(id,record).commit();
      if(endpoint.isEmpty()){fail("Unverified alert saved on phone only");return;}
      status("Submitting unverified report");
      send(record,0);
    },30000);
  }
  void send(String record,int attempt){
    new Thread(()->{
      boolean ok=false;
      HttpURLConnection c=null;
      try{
        c=(HttpURLConnection)new URL(endpoint).openConnection();
        c.setInstanceFollowRedirects(false);c.setConnectTimeout(8000);c.setReadTimeout(8000);
        c.setDoOutput(true);c.setRequestMethod("POST");c.setRequestProperty("Authorization","Bearer "+token);
        c.setRequestProperty("Content-Type","application/json");
        try(java.io.OutputStream out=c.getOutputStream()){out.write(record.getBytes("UTF-8"));}
        int code=c.getResponseCode();ok=code>=200&&code<300;
      }catch(Exception ignored){}finally{if(c!=null)c.disconnect();}
      final boolean accepted=ok;
      handler.post(()->{
        if(!running)return;
        if(accepted)fail("Submitted to server · response unconfirmed");
        else if(attempt>=2)fail("Submission failed · saved on phone only");
        else handler.postDelayed(()->send(record,attempt+1),15000);
      });
    }).start();
  }
  public void onDestroy(){
    running=false;handler.removeCallbacksAndMessages(null);
    if(sensors!=null)sensors.unregisterListener(this);
    if(gps!=null)gps.removeUpdates(this);
    if(lock!=null&&lock.isHeld())lock.release();
    if(notices!=null)notices.cancel(2);
    stopForeground(STOP_FOREGROUND_REMOVE);super.onDestroy();
  }
}
