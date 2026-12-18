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

# OkHttp / Okio
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn javax.annotation.**
