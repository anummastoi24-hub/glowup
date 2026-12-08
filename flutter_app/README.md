# GlowUp — Flutter Skincare Routine & Cabinet App

A warm blush-pink skincare routine, product cabinet, skin journal, and profile app built with Flutter, Firebase Auth (Email Sign In, Email Sign Up, Email Password Reset), and Cloud Firestore.

## Build Android APK in VS Code

1. Extract this ZIP folder and open the `glowup_flutter` folder in **VS Code**.
2. Open the VS Code Terminal (`Ctrl + ~`) and run:
   ```bash
   flutter pub get
   ```
3. Make sure **Email/Password** is enabled in your Firebase Console (`atlantean-athlete-0v9wh` -> **Authentication -> Sign-in method**).
4. Build the release APK:
   ```bash
   flutter build apk --release
   ```
   *(If Flutter asks for Android Gradle wrapper binaries on your machine, run `flutter create --platforms=android .` once without overwriting `lib/`, then re-run `flutter build apk --release`.)*
5. Find your APK at:
   `build/app/outputs/flutter-apk/app-release.apk`
