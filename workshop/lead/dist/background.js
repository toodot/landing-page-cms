const EXT_ORIGIN = chrome.runtime.getURL('');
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
