# OpenClaw Mobile - Project Structure

## Overview

React Native TypeScript app for mobile companion functionality.

## File Structure

```
mobile/
├── App.tsx              # Root component with navigation setup
├── index.js            # Entry point for React Native
├── app.json            # App metadata
├── babel.config.js     # Babel transpiler config
├── metro.config.js     # Metro bundler config
├── tsconfig.json       # TypeScript configuration
├── package.json        # Dependencies & scripts
├── theme.ts            # React Native Paper theme
├── types.ts            # Shared TypeScript interfaces
├── README.md           # Project docs
│
├── screens/            # Screen components
│   ├── LoginScreen.tsx      # QR scanning & pairing
│   ├── DashboardScreen.tsx  # Tools management
│   ├── ResultsScreen.tsx    # Export downloads
│   └── SettingsScreen.tsx   # Config & prefs
│
├── components/         # Reusable UI components (future)
│
├── services/           # Business logic layer (implementation needed)
│   ├── api.ts         # REST API client
│   ├── storage.ts     # AsyncStorage wrapper
│   └── notifications.ts # Push notification handling
│
├── utils/              # Helper functions (future)
│   ├── constants.ts
│   ├── formatters.ts
│   └── validators.ts
│
└── assets/             # Images, fonts (future)
    ├── icons/
    ├── images/
    └── fonts/
```

## Navigation

Stack Navigator with 4 main routes:
- `Login` - QR scanner, manual pairing entry
- `Dashboard` - Main tools list
- `Results` - File downloads
- `Settings` - Configuration

## State Management

Currently using local state with AsyncStorage for persistence.

Future: Could integrate Zustand or Redux for complex state.

## Theming

Based on React Native Paper with custom colors:
- Primary: Indigo #4F46E5
- Accent: Teal #06D6A0
- Background: Gray #F9FAFB

## Next Steps for Implementation

1. Install dependencies: `npm install`
2. Set up native projects:
   - Android: `cd android && ./gradlew wrapper`
   - iOS: `cd ios && pod install`
3. Implement services layer (see `services/BLUEPRINT.md`)
4. Connect real API endpoints
5. Add error handling & loading states
6. Implement push notifications
7. Add tests (Jest + React Native Testing Library)
8. CI/CD setup

## Key Libraries

| Library | Purpose |
|---------|---------|
| @react-navigation | Routing |
| react-native-paper | UI components |
| react-native-vision-camera | QR scanning |
| react-native-fs | File storage |
| @react-native-async-storage | Key-value storage |
| react-native-permissions | Permission handling |
| react-native-share | Native share sheet |

## Platform Notes

- iOS: Info.plist needs camera usage description
- Android: AndroidManifest.xml needs camera permission
- Both: Need to configure deep linking for pairing

## Design System

Consistent spacing (8px grid), rounded corners (12px), minimum touch target 44x44pt.

All screens follow:
- Header with back navigation (except Login)
- Scrollable content
- Consistent padding (16px)
- Material icons throughout

## Deliverables Summary

✅ Wireframes in `wireframes.md`
✅ App structure with navigation
✅ 4 screen components (Login, Dashboard, Results, Settings)
✅ Theme configuration
✅ Type definitions
✅ Project scaffolding complete

Ready for implementation phase.