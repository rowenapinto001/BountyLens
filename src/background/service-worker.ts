chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {
    // Older Chrome builds may not support this helper yet.
  });
});

chrome.action.onClicked.addListener((tab) => {
  if (typeof tab.windowId === "number") {
    chrome.sidePanel.open({ windowId: tab.windowId }).catch(() => {
      // Ignore if the side panel cannot be opened for this window.
    });
  }
});
