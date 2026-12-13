plugins { id("com.android.application") }

android {
    namespace = "id.hci.hoksquad"
    compileSdk = 36
    defaultConfig {
        applicationId = "id.hci.hoksquad"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "0.1"
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
