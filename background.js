// Create context menu when extension is installed
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "viewJSON",
    title: "View JSON",
    contexts: ["selection"]
  });
});

// Handle context menu click
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "viewJSON") {
    const selectedText = info.selectionText;
    
    chrome.storage.local.set({ jsonData: selectedText }, () => {
      var w = 1200;
      var h = 800;
      chrome.windows.getCurrent(function (currentWin) {
        var left = Math.round(currentWin.left + (currentWin.width - w) / 2);
        var top = Math.round(currentWin.top + (currentWin.height - h) / 2);
        chrome.windows.create({
          url: chrome.runtime.getURL("viewer.html"),
          type: "popup",
          width: w,
          height: h,
          left: Math.max(left, 0),
          top: Math.max(top, 0)
        });
      });
    });
  }
});

