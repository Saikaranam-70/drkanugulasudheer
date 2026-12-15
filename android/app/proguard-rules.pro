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

# OkHttp / Okio
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn javax.annotation.**
