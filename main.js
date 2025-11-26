// main.js
const { app, BrowserWindow, ipcMain, screen } = require("electron");
const path = require("path");

let buttonWindow;  // 右下角小圓按鈕
let chatWindow;    // 聊天室視窗

function createButtonWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  buttonWindow = new BrowserWindow({
    width: 80,
    height: 80,
    x: width - 100,       // 大概右下角（可以之後再微調）
    y: height - 120,
    frame: false,
    transparent: true,
    resizable: false,
    movable: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  buttonWindow.loadFile("float.html");

  buttonWindow.on("closed", () => {
    buttonWindow = null;
  });
}

function createChatWindow() {
  chatWindow = new BrowserWindow({
    width: 400,
    height: 650,
    frame: false,          // 用我們自製的 Mac 樣式 titlebar
    transparent: true,     // 配合 chatrobot.html 的透明背景
    resizable: true,       // ✅ 四個角可以縮放
    minWidth: 460,
    minHeight: 500,
    fullscreenable: true,
    show: false,           // 一開始先不要顯示，按小圓球再打開
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  chatWindow.loadFile("chatrobot.html");

  chatWindow.on("closed", () => {
    chatWindow = null;
  });
}

app.whenReady().then(() => {
  createButtonWindow();
  createChatWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createButtonWindow();
      createChatWindow();
    }
  });
});

app.on("window-all-closed", () => {
  // mac 上通常關完視窗程式還活著，不過你這個是小工具
  // 如果你希望 command+Q 可以完全結束就這樣寫：
  if (process.platform !== "darwin") {
    app.quit();
  }
});

/* ========= IPC：小圓球 ↔ 聊天室 視窗控制 ========= */

// 浮動按鈕那邊按下「開啟」：顯示聊天室
ipcMain.on("open-main", () => {
  if (!chatWindow) return;
  chatWindow.show();
  chatWindow.focus();
});

// 🔴 紅燈：關閉聊天室（但小圓球還在）
ipcMain.on("close-main", () => {
  if (!chatWindow) return;
  chatWindow.hide();
});

// 🟡 黃燈：縮小 → 回到只剩小圓球
ipcMain.on("minimize-main", () => {
  if (!chatWindow) return;
  chatWindow.hide();    // 不丟到 Dock，直接隱藏
});

// 🟢 綠燈：切換全螢幕 / 還原
ipcMain.on("maximize-main", () => {
  if (!chatWindow) return;

  if (chatWindow.isFullScreen()) {
    chatWindow.setFullScreen(false);
  } else {
    chatWindow.setFullScreen(true);
  }

  // 如果你比較想單純「最大化 / 還原」而非全螢幕，可以改成這段：
  /*
  if (chatWindow.isMaximized()) {
    chatWindow.unmaximize();
  } else {
    chatWindow.maximize();
  }
  */
});
