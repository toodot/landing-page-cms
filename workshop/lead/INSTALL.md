# AdFaceBook (Adverra Tool) - Installation Guide

**Version:** 1.0.0  
**Release Date:** 2026-03-27  

This guide walks you through installing and running AdFaceBook on your machine.

---

## Prerequisites

- **Node.js** 18.x or higher (tested on 24.x) - [Download](https://nodejs.org)
- **Git** (optional, for cloning)
- **Google Chrome** (for the extension)

---

## Step 1: Extract the Release Package

1. Download `mytool-extension-v1.0.0.zip`
2. Extract the zip to a location of your choice, e.g., `C:\AdFaceBook\`
   - The extracted folder should contain:
     - `dist/` (Chrome extension)
     - `backend/` (Node.js server)
     - `README.md`
     - `LICENSE`
     - `install.bat` (Windows installer script)

---

## Step 2: Install Backend Dependencies

### Option A: Automatic (Windows)

Double-click `install.bat` in the extracted folder. This script will:
- Check for Node.js
- Install backend dependencies (`npm install` in `backend/`)
- Start the backend server
- Display instructions for loading the extension

### Option B: Manual

Open a terminal (PowerShell or Command Prompt) in the extracted folder:

```bash
cd backend
npm install
```

After dependencies are installed, start the server:

```bash
npm start
```

The backend API will run on `http://localhost:3000`. Leave this terminal window open.

---

## Step 3: Load the Chrome Extension

1. Open Google Chrome.
2. Navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle in the top right corner.
4. Click **Load unpacked**.
5. In the file picker, select the `dist` folder from your extracted package.
6. The extension icon (puzzle piece) should appear in your toolbar.

---

## Step 4: Using the Tools

1. Click the extension icon in the Chrome toolbar.
2. A popup will appear with a dropdown of available tools.
3. Select a tool and click **Open Tool**.
4. A new tab will open with the tool interface.
5. Follow the on-screen instructions within the tool.

---

## Step 5: Configuration (Optional)

### Backend Environment Variables

The backend uses a `.env` file for configuration. An example is provided at `backend/.env.example`. To customize:

1. Copy `backend/.env.example` to `backend/.env`.
2. Edit the values as needed. Important variables:

| Variable | Description |
|----------|-------------|
| `OPENROUTER_API_KEY` | API key for Sentiment Analysis feature (get from [OpenRouter](https://openrouter.ai)). Required for AI features. |
| `APP_URL` | Your public domain (used for API referer). |
| `NODE_ENV` | `dev` for SQLite, `prod` for PostgreSQL. |
| Database settings | Configure if using PostgreSQL; otherwise SQLite is used by default. |

3. Restart the backend server after changing `.env`.

### Facebook Access

Some tools require a Facebook access token. The extension can obtain it automatically if you are logged into Facebook in Chrome. If not, you may need to generate a token manually and store it via the tool's UI.

---

## Troubleshooting

### Backend not starting
- Ensure Node.js is installed and in your PATH.
- Check that port 3000 is not in use by another application.

### Extension not showing tools
- Ensure the backend server is running on `http://localhost:3000`.
- Open the Chrome DevTools (F12) in the tool tab and check the Console for errors.
- Verify that `dist/` was selected correctly in `chrome://extensions/`.

### CORS errors
- The backend is configured to allow all origins (`*`). If you changed this, ensure your extension origin (`chrome-extension://<id>`) is permitted.

### Tool scripts fail to load
- The extension loads tool scripts from `adverra_script/` and HTML fragments from `tool_fragments/`. These must be present inside `dist/`.

---

## Uninstallation

1. Go to `chrome://extensions/` and remove AdFaceBook.
2. Stop the backend server (close terminal or kill the process).
3. Delete the extracted folder.

---

## Support

For issues, feature requests, or documentation, refer to:
- `README.md` for full project documentation.
- `ADVERRA_TOOLS_DOCS.md` for detailed tool guides (Thai).
- `ADVERRA_TOOLS_REFERENCE.md` for API reference.

---

**Enjoy automating your Facebook workflow!**
