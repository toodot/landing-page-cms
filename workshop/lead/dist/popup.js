document.addEventListener('DOMContentLoaded', async () => {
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
      const url = chrome.runtime.getURL(`tool_runner.html?tool=${toolId}`);
      chrome.tabs.create({ url });
    } else {
      alert('Please select a tool.');
    }
  });
});