$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$true
Set-Location (Split-Path $PSScriptRoot)
$jdk=Split-Path (Get-Command javac.exe).Source
$tools=Resolve-Path .android-tools/android-15
$platform=Resolve-Path .android-tools/android-35/android.jar
$work=New-Item -ItemType Directory -Path ('build/'+[guid]::NewGuid())
$classes=New-Item -ItemType Directory -Path "$work/classes"
$detector=(Get-Content -Raw detector.js).Split('=')[1].Trim().TrimEnd(';') | ConvertFrom-Json
$javaSource="package org.rescuegrid.trip; final class Model {static boolean unusual(double p,double r){return Math.hypot(p/$($detector.scale[0]),r/$($detector.scale[1]))>$($detector.threshold);}}"
[IO.File]::WriteAllText("$work/Model.java",$javaSource)
& "$jdk/javac.exe" -encoding UTF-8 --release 8 -classpath $platform -d $classes android/Home.java android/Trip.java "$work/Model.java"
& "$jdk/jar.exe" cf "$work/classes.jar" -C $classes .
& "$jdk/java.exe" -cp "$tools/lib/d8.jar" com.android.tools.r8.D8 --lib $platform --min-api 29 --output $work "$work/classes.jar"
& "$tools/aapt2.exe" link -I $platform --manifest android/AndroidManifest.xml -o "$work/base.apk"
& "$jdk/jar.exe" uf "$work/base.apk" -C $work classes.dex
& "$tools/zipalign.exe" 4 "$work/base.apk" "$work/aligned.apk"
if(!(Test-Path build/debug.jks)){
  & "$jdk/keytool.exe" -genkeypair -keystore build/debug.jks -storepass android -alias debug -keyalg RSA -keysize 2048 -validity 3650 -dname 'CN=RescueGrid Debug'
}
& "$jdk/java.exe" -jar "$tools/lib/apksigner.jar" sign --ks build/debug.jks --ks-pass pass:android --out RescueGrid-debug.apk "$work/aligned.apk"
& "$jdk/java.exe" -jar "$tools/lib/apksigner.jar" verify --verbose RescueGrid-debug.apk
