const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'), // 可选
      nodeIntegration: false, // 如果需要 Node.js API
      contextIsolation: false
    }
  });

  // 生产环境加载打包好的 Vue 文件
  win.loadFile(path.join(__dirname, 'dist/index.html'));

  // 开发时打开 DevTools
  // win.webContents.openDevTools();
}

app.on('ready', createWindow);

// 所有窗口关闭时退出
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
