# Zenran Mobile App

React Native mobile application for the Zenran food ordering platform.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start the development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

## 📱 Features

### Customer Features
- ✅ Browse restaurants
- ✅ View menus with images and prices
- ✅ Add items to cart
- ✅ Checkout with multiple payment options (Cash, Mobile Money, Card)
- ✅ View order history
- ✅ Real-time order status updates

### Owner Features
- ✅ Owner dashboard
- 🚧 Manage restaurants (coming soon)
- 🚧 Manage menus (coming soon)
- 🚧 View sales reports (coming soon)

## 🏗️ Project Structure

```
src/
├── contexts/          # React contexts (Auth, Cart)
├── navigation/        # Navigation configuration
├── screens/          # Screen components
├── services/         # API services
├── types/            # TypeScript type definitions
└── utils/            # Utility functions
```

## 🔧 Configuration

The app connects to the backend at: `https://zen-ful3.onrender.com`

To change the API URL, edit `src/services/config.ts`.

## 📦 Building for Android

```bash
# Build APK
eas build --platform android

# Or using Expo classic build
expo build:android
```

## 📦 Building for Android

### Quick Method (EAS Build - Recommended)

```bash
# 1. Install EAS CLI (already done)
npm install -g eas-cli

# 2. Login to Expo (create free account at expo.dev)
eas login

# 3. Build APK
eas build --platform android --profile preview
```

See [BUILD.md](./BUILD.md) for detailed instructions and alternative methods.

## 🎨 Tech Stack

- **React Native** with Expo
- **TypeScript**
- **React Navigation** for routing
- **Socket.io** for real-time updates
- **AsyncStorage** for local persistence
- **Axios** for API calls
