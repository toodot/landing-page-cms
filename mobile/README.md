# OpenClaw Mobile Companion App

React Native mobile app for managing OpenClaw tools on the go.

## Features

- **QR Pairing**: Scan QR codes to pair with desktop extension
- **Dashboard**: View and manage active tools (broadcasts, comment runners, exports)
- **Results**: Download and share CSV exports
- **Settings**: API configuration, notifications, account management

## Project Structure

```
mobile/
├── App.tsx                 # Main app entry with navigation
├── theme.ts                # React Native Paper theme
├── screens/
│   ├── LoginScreen.tsx    # QR scanner & pairing
│   ├── DashboardScreen.tsx # Active tools management
│   ├── ResultsScreen.tsx  # Export downloads
│   └── SettingsScreen.tsx # Config & preferences
├── components/            # (future) reusable components
├── services/              # (future) API & storage services
├── utils/                 # (future) helpers & constants
└── assets/                # (future) images, fonts
```

## Setup

### Prerequisites

- Node.js >= 18
- React Native CLI
- Android Studio (for Android)
- Xcode (for iOS, macOS only)
- iOS/Android simulator or physical device

### Installation

1. Install dependencies:
```bash
cd mobile
npm install
```

2. iOS setup:
```bash
cd ios
pod install
cd ..
```

3. Run on simulator:
```bash
npm run ios    # iOS
npm run android  # Android
```

### Key Dependencies

- **React Navigation**: Stack navigation
- **React Native Paper**: Material Design components
- **Vision Camera**: QR code scanning
- **Async Storage**: Local settings persistence
- **React Native FS**: File downloads

## Configuration

API endpoint and credentials are configured in Settings.

## Development Notes

- TypeScript enabled for type safety
- Uses React Native Paper for consistent UI
- Dark mode ready via theme
- Offline support via local storage
- Push notifications via Notifee (to be added)

## Build

### Android
```bash
cd android
./gradlew assembleRelease
```

### iOS
Open `ios/OpenClawMobile.xcworkspace` in Xcode and build.

## License

MIT © OpenClaw Team