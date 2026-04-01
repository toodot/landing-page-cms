document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const toolId = params.get('tool');
  const container = document.getElementById('tool-container');
  
  if (!toolId) {
    container.innerHTML = '<p class="text-red-500">No tool specified.</p>';
    return;
  }
  
  try {
    // Load tool fragment from extension package
    const fragmentUrl = chrome.runtime.getURL(`tool_fragments/${toolId}.html`);
    const resp = await fetch(fragmentUrl);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const html = await resp.text();
    container.innerHTML = html;
    
    // Load tool-specific script
    const script = document.createElement('script');
    script.src = chrome.runtime.getURL(`adverra_script/${toolId}.js`);
    script.onload = () => console.log(`Loaded ${toolId}`);
    script.onerror = () => console.error(`Failed to load ${toolId}`);
    document.body.appendChild(script);
  } catch (e) {
    console.error(e);
    container.innerHTML = `<p class="text-red-500">Error loading tool: ${e.message}</p>`;
  }
});