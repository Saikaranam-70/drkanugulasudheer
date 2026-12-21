import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("org.jetbrains.kotlin.plugin.serialization")
}

val keystorePropsFile = rootProject.file("keystore.properties")
val keystoreProps = Properties().apply {
    if (keystorePropsFile.exists()) {
        keystorePropsFile.inputStream().use { load(it) }
    }
}

android {
    namespace = "com.drsudheer.clinic"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.drsudheer.clinic"
        minSdk = 26
        targetSdk = 36
        versionCode = 2
        versionName = "1.0.0"

        ndk {
            abiFilters += listOf("arm64-v8a", "armeabi-v7a")
        }
    }

    signingConfigs {
        if (keystoreProps.getProperty("storeFile") != null) {
            create("release") {
                storeFile = file(keystoreProps.getProperty("storeFile"))
                storePassword = keystoreProps.getProperty("storePassword")
                keyAlias = keystoreProps.getProperty("keyAlias")
                keyPassword = keystoreProps.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        debug {
            // Uses adb reverse tcp:4000 / tcp:5173 for physical USB devices; change to 10.0.2.2 for emulator without adb reverse
            buildConfigField("String", "API_BASE_URL", "\"http://127.0.0.1:4000\"")
            buildConfigField("String", "WEB_BASE_URL", "\"http://127.0.0.1:5173\"")
            buildConfigField("boolean", "ENABLE_LOGGING", "true")
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            signingConfig = signingConfigs.findByName("release") ?: signingConfigs.getByName("debug")
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            // Production Render backend + plussixty.in live web domain
            buildConfigField("String", "API_BASE_URL", "\"https://dr-kanugula-sudheer-platform.onrender.com\"")
            buildConfigField("String", "WEB_BASE_URL", "\"https://plussixty.in\"")
            buildConfigField("boolean", "ENABLE_LOGGING", "false")
        }
    }

    packaging {
        jniLibs {
            useLegacyPackaging = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2025.02.00")
    implementation(composeBom)

    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.activity:activity-compose:1.10.1")

    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.navigation:navigation-compose:2.8.8")

    // Networking & JSON
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.8.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.10.1")

    // Image loading for clinic/speciality photography
    implementation("io.coil-kt.coil3:coil-compose:3.1.0")
    implementation("io.coil-kt.coil3:coil-network-okhttp:3.1.0")

    // Native Android WebRTC (1.3.10+ includes 16 KB ELF page alignment for Android 15/16)
    implementation("io.getstream:stream-webrtc-android:1.3.10")

    // Reliable background notification sync even when app is closed
    implementation("androidx.work:work-runtime-ktx:2.10.0")

    // Razorpay Official Android Checkout SDK (UPI, GPay, PhonePe, Cards, NetBanking)
    implementation("com.razorpay:checkout:1.6.41")

    debugImplementation("androidx.compose.ui:ui-tooling")
}

configurations.all {
    resolutionStrategy {
        force(
            "androidx.fragment:fragment:1.5.1",
            "com.google.android.gms:play-services-base:18.5.0",
            "com.google.android.gms:play-services-tasks:18.2.0",
            "com.google.android.gms:play-services-basement:18.4.0",
        )
    }
}
