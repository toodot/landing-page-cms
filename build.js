const fs = require('fs');
const path = require('path');

console.log('Starting build...');

const root = process.cwd();
const dist = path.join(root, 'dist');
const publicScripts = path.join(root, 'public', 'scripts');
const toolsDir = path.join(root, 'tools');
const toolDumpsDir = path.join(root, 'tool_dumps');

// Clean dist if exists
if (fs.existsSync(dist)) {
  fs.rmSync(dist, { recursive: true, force: true });
}
fs.mkdirSync(dist);

// Create subdirectories
fs.mkdirSync(path.join(dist, 'scripts'));
fs.mkdirSync(path.join(dist, 'adverra_script'));
fs.mkdirSync(path.join(dist, 'tool_fragments'));
fs.mkdirSync(path.join(dist, 'icons'));

// Copy scripts from public/scripts to dist/scripts
if (fs.existsSync(publicScripts)) {
  fs.cpSync(publicScripts, path.join(dist, 'scripts'), { recursive: true });
} else {
  console.warn('public/scripts not found, skipping.');
}

// Copy tool scripts from tools to dist/adverra_script
if (fs.existsSync(toolsDir)) {
  fs.cpSync(toolsDir, path.join(dist, 'adverra_script'), { recursive: true });
} else {
  console.warn('tools directory not found, skipping.');
}

// Process and copy tool fragments (HTML) to dist/tool_fragments
if (fs.existsSync(toolDumpsDir)) {
  const toolFiles = fs.readdirSync(toolDumpsDir).filter(f => f.endsWith('.html'));
  toolFiles.forEach(file => {
    const src = path.join(toolDumpsDir, file);
    let content = fs.readFileSync(src, 'utf8');
    // Replace internal navigation links to point to tool_runner
    content = content.replace(/href="\.\.\/app\/index\.html#([^"]+)"/g, 'href="tool_runner.html?tool=$1"');
    // Write to dist/tool_fragments
    fs.writeFileSync(path.join(dist, 'tool_fragments', file), content);
  });
  console.log(`Processed ${toolFiles.length} tool fragments.`);
} else {
  console.warn('tool_dumps directory not found, skipping.');
}

// Generate tools.json with tool names
if (fs.existsSync(path.join(dist, 'tool_fragments'))) {
  const fragmentsDir = path.join(dist, 'tool_fragments');
  const files = fs.readdirSync(fragmentsDir).filter(f => f.endsWith('.html'));
  const tools = files.map(file => {
    const id = path.parse(file).name;
    let name = '';
    const content = fs.readFileSync(path.join(fragmentsDir, file), 'utf8');
    const titleMatch = content.match(/<title>(.*?)<\/title>/i);
    if (titleMatch) {
      name = titleMatch[1].trim();
      // Remove any BOM or extra whitespace
      name = name.replace(/^\s+|\s+$/g, '');
    } else {
      name = id.replace(/^adverra_/, '').replace(/_/g, ' ');
    }
    return { id, name };
  });
  fs.writeFileSync(path.join(dist, 'tools.json'), JSON.stringify(tools, null, 2));
  console.log(`Generated tools.json with ${tools.length} tools.`);
}

// Create manifest.json
const manifest = {
  manifest_version: 3,
  name: "AdFaceBook",
  version: "1.0.0",
  description: "Facebook Automation Suite - 25+ tools for managing Facebook pages, groups, and interactions",
  permissions: [
    "storage",
    "tabs",
    "activeTab",
    "scripting",
    "webRequest",
    "webRequestBlocking"
  ],
  host_permissions: [
    "*://*.facebook.com/*",
    "http://localhost:3000/*",
    "https://localhost:3000/*"
  ],
  action: {
    default_popup: "popup.html"
  },
  background: {
    service_worker: "background.js"
  }
};
fs.writeFileSync(path.join(dist, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('Created manifest.json.');

// Create popup.html
const popupHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>AdFaceBook Tools</title>
  <style>
    body { width: 320px; padding: 15px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    h3 { margin: 0 0 10px; font-size: 16px; }
    select, button { width: 100%; margin: 5px 0; padding: 8px; }
    select { font-size: 14px; }
  </style>
</head>
<body>
  <h3>AdFaceBook Tools</h3>
  <select id="tool-select"><option value="">Select a tool...</option></select>
  <button id="open-tool">Open Tool</button>
  <script src="popup.js"></script>
</body>
</html>`;
fs.writeFileSync(path.join(dist, 'popup.html'), popupHtml);
console.log('Created popup.html.');

// Create popup.js
const popupJs = `document.addEventListener('DOMContentLoaded', async () => {
  const select = document.getElementById('tool-select');
  const openBtn = document.getElementById('open-tool');
  
  // Load tools list
  try {
    const resp = await fetch(chrome.runtime.getURL('tools.json'));
    const tools = await resp.json();
    tools.sort((a, b) => a.name.localeCompare(b.name));
    tools.forEach(tool => {
      const opt = document.createElement('option');
      opt.value = tool.id;
      opt.textContent = tool.name;
      select.appendChild(opt);
    });
  } catch (e) {
    console.error('Failed to load tools:', e);
    select.innerHTML = '<option value="">Error loading tools</option>';
  }
  
  openBtn.addEventListener('click', () => {
    const toolId = select.value;
    if (toolId) {
      const url = chrome.runtime.getURL(\`tool_runner.html?tool=\${toolId}\`);
      chrome.tabs.create({ url });
    } else {
      alert('Please select a tool.');
    }
  });
});`;
fs.writeFileSync(path.join(dist, 'popup.js'), popupJs);
console.log('Created popup.js.');

// Create background.js
const backgroundJs = `const EXT_ORIGIN = chrome.runtime.getURL('');
const API_PREFIX = EXT_ORIGIN + 'api_new/';

// Redirect extension-internal API requests to local backend
chrome.webRequest.onBeforeRequest.addListener(
  function(details) {
    if (details.url.startsWith(API_PREFIX)) {
      const newPath = details.url.substring(EXT_ORIGIN.length);
      return { redirectUrl: 'http://localhost:3000' + newPath };
    }
  },
  { urls: ["<all_urls>"] },
  ["blocking"]
);

// Show a notification on install
chrome.runtime.onInstalled.addListener(() => {
  console.log('AdFaceBook extension installed.');
});
`;
fs.writeFileSync(path.join(dist, 'background.js'), backgroundJs);
console.log('Created background.js.');

// Create tool_runner.html
const toolRunnerHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Tool Runner</title>
  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Font Awesome -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <style>
    .glass-effect { background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.2); }
    .btn-pink { background-color: #ec4899; color: white; }
    .pulse { animation: pulse 2s infinite; }
    @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
  </style>
</head>
<body class="bg-gray-100 dark:bg-gray-900 min-h-screen p-4">
  <div id="tool-container"></div>

  <!-- Load jQuery -->
  <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
  <!-- SweetAlert -->
  <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
  <!-- Extension's global functions -->
  <script src="scripts/global_functions.js"></script>
  <!-- Tool runner logic -->
  <script src="tool_runner.js"></script>
</body>
</html>`;
fs.writeFileSync(path.join(dist, 'tool_runner.html'), toolRunnerHtml);
console.log('Created tool_runner.html.');

// Create tool_runner.js
const toolRunnerJs = `document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const toolId = params.get('tool');
  const container = document.getElementById('tool-container');
  
  if (!toolId) {
    container.innerHTML = '<p class="text-red-500">No tool specified.</p>';
    return;
  }
  
  try {
    // Load tool fragment from extension package
    const fragmentUrl = chrome.runtime.getURL(\`tool_fragments/\${toolId}.html\`);
    const resp = await fetch(fragmentUrl);
    if (!resp.ok) throw new Error(\`HTTP \${resp.status}\`);
    const html = await resp.text();
    container.innerHTML = html;
    
    // Load tool-specific script
    const script = document.createElement('script');
    script.src = chrome.runtime.getURL(\`adverra_script/\${toolId}.js\`);
    script.onload = () => console.log(\`Loaded \${toolId}\`);
    script.onerror = () => console.error(\`Failed to load \${toolId}\`);
    document.body.appendChild(script);
  } catch (e) {
    console.error(e);
    container.innerHTML = \`<p class="text-red-500">Error loading tool: \${e.message}</p>\`;
  }
});`;
fs.writeFileSync(path.join(dist, 'tool_runner.js'), toolRunnerJs);
console.log('Created tool_runner.js.');

console.log('Build completed successfully. dist/ folder created.');