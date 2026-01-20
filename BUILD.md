# Zenran Mobile - Build Instructions

## 📱 Building for Android

### Option 1: EAS Build (Recommended - Cloud Build)

1. **Install EAS CLI** (already done):
   ```bash
   npm install -g eas-cli
   ```

2. **Login to Expo**:
   ```bash
   eas login
   ```
   - Create a free account at expo.dev if you don't have one

3. **Configure the project**:
   ```bash
   eas build:configure
   ```

4. **Build APK**:
   ```bash
   # For preview/testing (APK)
   eas build --platform android --profile preview
   
   # For production
   eas build --platform android --profile production
   ```

5. **Download**: Once complete, you'll get a download link for the APK

### Option 2: Local Build with Expo (Simpler but deprecated)

```bash
# Install expo-cli globally
npm install -g expo-cli

# Build locally (requires Android Studio)
expo build:android -t apk
```

### Option 3: React Native CLI (Advanced)

If you want full control:

1. **Eject from Expo**:
   ```bash
   expo eject
   ```

2. **Build with Gradle**:
   ```bash
   cd android
   ./gradlew assembleRelease
   ```

## 🧪 Testing Without Building

You can test the app immediately without building:

1. **Install Expo Go** on your Android phone from Play Store
2. **Run the dev server**:
   ```bash
   npm start
   ```
3. **Scan the QR code** with Expo Go app

## 📦 What You Get

- **APK file**: Can be installed on any Android device
- **Size**: ~50-80MB (includes React Native runtime)
- **Compatibility**: Android 5.0+ (API 21+)

## 🔑 Important Notes

- **First build takes 10-20 minutes** (cloud build)
- **Free tier**: 30 builds/month on EAS
- **Signing**: EAS handles app signing automatically
- **Updates**: Use `expo publish` for OTA updates without rebuilding

## 🚀 Quick Start (Recommended)

```bash
# 1. Login to Expo
eas login

# 2. Build preview APK
eas build --platform android --profile preview

# 3. Wait for build to complete
# 4. Download and install APK on your phone
```
