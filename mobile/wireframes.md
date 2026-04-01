# Companion App Wireframes

## 1. Login/QR Screen
```
┌─────────────────────────────┐
│          LOGIN              │
│                             │
│   ╔═══════════════════╗     │
│   ║                   ║     │
│   ║    [QR CODE]      ║     │
│   ║   Placeholder     ║     │
│   ║                   ║     │
│   ╚═══════════════════╝     │
│                             │
│   Scan QR to pair with      │
│   OpenClaw Desktop         │
│                             │
│   [Manual Pairing]         │
│   [Refresh QR]             │
│                             │
│   • Camera permission needed│
└─────────────────────────────┘
```

## 2. Dashboard
```
┌─────────────────────────────┐
│  ☰  Dashboard         🔔    │
├─────────────────────────────┤
│  Active Tools (3)          │
├─────────────────────────────┤
│  📢 Broadcast Tool        │
│  Running • 12:45          │
│  Target: @channel         │
│  Status: Active          ▢│
├─────────────────────────────┤
│  💬 Comment Runner        │
│  Paused • 2h ago          │
│  150 comments processed  │
│  Status: Paused          ▢│
├─────────────────────────────┤
│  📊 Export Tool           │
│  Completed • 10:30        │
│  CSV ready for download  │
│  Status: Completed       ▢│
├─────────────────────────────┤
│  [ + Add New Tool ]       │
│  [ View All History ]     │
└─────────────────────────────┘
```

## 3. Results/Exports
```
┌─────────────────────────────┐
│  ← Results            ⚙️    │
├─────────────────────────────┤
│  Recent Exports            │
├─────────────────────────────┤
│  📄 export_20260327.csv   │
│  Broadcast Results        │
│  245 rows • 15KB          │
│  10:30 AM Today          ▼│
│              [Download]   │
├─────────────────────────────┤
│  📄 comments_export.csv   │
│  Comment Data             │
│  1,500 rows • 125KB       │
│  Mar 25, 2026            ▼│
│              [Download]   │
├─────────────────────────────┤
│  📄 analytics_report.csv  │
│  Weekly Summary           │
│  89 rows • 42KB           │
│  Mar 24, 2026            ▼│
│              [Download]   │
├─────────────────────────────┤
│  [Refresh] [Filter by Date]│
└─────────────────────────────┘
```

## 4. Settings
```
┌─────────────────────────────┐
│  ← Settings                 │
├─────────────────────────────┤
│  Account                   │
│  • API Key: ••••••••••••• │
│  • Device Name: iPhone 14 │
│  • Status: Connected     ✓│
├─────────────────────────────┤
│  API Configuration         │
│  • Endpoint URL           │
│    https://api.example.com│
│  • Timeout: 30s           │
│  • Retries: 3             │
├─────────────────────────────┤
│  Notifications             │
│  ☐ Tool status changes    │
│  ☑ New exports ready      │
│  ☐ Errors & warnings      │
│  ☐ Weekly summaries       │
├─────────────────────────────┤
│  About                     │
│  Version 1.2.3 (Build 42) │
│  Check for updates        │
│  View docs & support      │
├─────────────────────────────┤
│  [Logout] [Clear Cache]   │
└─────────────────────────────┘
```

## Feature Highlights

- **QR Scanner**: Uses React Native Camera for QR code detection
- **Dashboard**: Real-time status updates, actionable buttons
- **Results**: File management with download/sharing capabilities
- **Settings**: Local API config, push notifications toggle

## Design Principles

- Clean minimal UI with white background
- Clear visual hierarchy with consistent spacing
- Touch-friendly targets (min 44x44pt)
- Loading states and error handling
- Dark mode support via react-native-paper