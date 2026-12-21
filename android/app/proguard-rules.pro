# Keep Kotlinx Serialization models & generated serializers
-keepattributes *Annotation*,InnerClasses
-dontnote kotlinx.serialization.AnnotationsKt
-keepclassmembers class kotlinx.serialization.json.** {
    *** Companion;
}
-keepclasseswithmembers class kotlinx.serialization.json.** {
    kotlinx.serialization.KSerializer serializer(...);
}
-keep,includedescriptorclasses class com.drsudheer.clinic.data.**$$serializer { *; }
-keepclassmembers class com.drsudheer.clinic.data.** {
    *** Companion;
}
-keepclasseswithmembers class com.drsudheer.clinic.data.** {
    kotlinx.serialization.KSerializer serializer(...);
}

# Keep WebRTC JNI & native classes
-keep class org.webrtc.** { *; }
-dontwarn org.webrtc.**

# Keep notification Worker and BroadcastReceivers
-keep class com.drsudheer.clinic.notifications.** { *; }

# Keep Razorpay Checkout SDK & WebView JavaScript bridges
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.razorpay.** { *; }
-keep interface com.razorpay.** { *; }
-keepclassmembers class * implements com.razorpay.PaymentResultWithDataListener {
    public void onPaymentSuccess(java.lang.String, com.razorpay.PaymentData);
    public void onPaymentError(int, java.lang.String, com.razorpay.PaymentData);
}
-keepclassmembers class * implements com.razorpay.PaymentResultListener {
    public void onPaymentSuccess(java.lang.String);
    public void onPaymentError(int, java.lang.String);
}
-dontwarn com.razorpay.**
-optimizations !method/inlining/*

# Firebase / Google Play Services (safe keep rules)
-keep class com.google.firebase.** { *; }
-dontwarn com.google.firebase.**
-keep class com.google.android.gms.** { *; }
-dontwarn com.google.android.gms.**

# OkHttp / Okio
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn javax.annotation.**

# Strip verbose debug logs in release builds
-assumenosideeffects class android.util.Log {
    public static boolean isLoggable(java.lang.String, int);
    public static int v(...);
    public static int d(...);
    public static int i(...);
}
