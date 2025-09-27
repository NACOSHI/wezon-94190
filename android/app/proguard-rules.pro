# Add project specific ProGuard rules here.
# Optimized for Capacitor/Ionic apps with R8

# Keep source file names and line numbers for better crash reports
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# === CAPACITOR SPECIFIC RULES ===
# Keep Capacitor core classes
-keep class com.getcapacitor.** { *; }
-keep class com.capacitorjs.** { *; }

# Keep all plugin classes
-keep class * extends com.getcapacitor.Plugin { *; }
-keep class * implements com.getcapacitor.PluginHandle { *; }

# Keep WebView JavaScript interface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Keep Cordova plugin classes
-keep class org.apache.cordova.** { *; }

# === WEBVIEW OPTIMIZATION ===
# Keep WebView classes for JavaScript bridge
-keep class android.webkit.** { *; }
-keep class * extends android.webkit.WebViewClient { *; }
-keep class * extends android.webkit.WebChromeClient { *; }

# === ANDROIDX & SUPPORT LIBRARY ===
# Keep AndroidX classes
-keep class androidx.** { *; }
-keep interface androidx.** { *; }

# Keep AppCompat
-keep class android.support.v7.** { *; }
-keep interface android.support.v7.** { *; }

# === NETWORKING & HTTP ===
# Keep OkHttp (if used)
-dontwarn okhttp3.**
-dontwarn okio.**
-keep class okhttp3.** { *; }
-keep class okio.** { *; }

# === JSON & SERIALIZATION ===
# Keep Gson (if used)
-keep class com.google.gson.** { *; }
-keep class * implements com.google.gson.TypeAdapterFactory
-keep class * implements com.google.gson.JsonSerializer
-keep class * implements com.google.gson.JsonDeserializer

# === PERFORMANCE OPTIMIZATIONS ===
# Optimize enums
-optimizations !code/simplification/enum

# Keep annotation classes
-keepattributes *Annotation*

# Keep native methods
-keepclasseswithmembernames class * {
    native <methods>;
}

# Keep classes with main methods
-keepclasseswithmembers public class * {
    public static void main(java.lang.String[]);
}

# === REFLECTION SUPPORT ===
# Keep classes accessed via reflection
-keepclassmembers class * {
    @java.lang.reflect.** *;
}

# === ERROR REPORTING ===
# Keep crash reporting classes
-keep class com.crashlytics.** { *; }
-keep class com.google.firebase.crashlytics.** { *; }

# === REMOVE DEBUG CODE ===
# Remove Log statements in release builds
-assumenosideeffects class android.util.Log {
    public static boolean isLoggable(java.lang.String, int);
    public static int v(...);
    public static int i(...);
    public static int w(...);
    public static int d(...);
    public static int e(...);
}

# === SECURITY ===
# Obfuscate sensitive string constants
-adaptclassstrings

# === OPTIMIZATION FLAGS ===
# Enable aggressive optimizations
-allowaccessmodification
-dontpreverify
-repackageclasses ''
-optimizations !code/simplification/arithmetic,!code/simplification/cast,!field/*,!class/merging/*
