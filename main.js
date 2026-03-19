const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let mainWindow;
let isAlwaysOnTop = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 280,
    height: 280,
    frame: false,
    transparent: true,
    resizable: false, // Prevents unintended resizing outside logic
    alwaysOnTop: isAlwaysOnTop,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true
    }
  });

  mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// IPC Handlers
ipcMain.handle('toggle-always-on-top', () => {
  isAlwaysOnTop = !isAlwaysOnTop;
  if (mainWindow) {
    mainWindow.setAlwaysOnTop(isAlwaysOnTop);
  }
  return isAlwaysOnTop;
});

ipcMain.handle('toggle-mini-mode', (event, isMini) => {
  if (mainWindow) {
    if (isMini) {
      mainWindow.setSize(140, 140);
      mainWindow.setAlwaysOnTop(true);
    } else {
      mainWindow.setSize(280, 280);
      mainWindow.setAlwaysOnTop(isAlwaysOnTop);
    }
  }
});

// Minimal sound play stub if needed from main, but handled best contextually
ipcMain.on('play-sound', (event, fileName) => {
  // If we wanted to play audio out of main process we'd use external libs 
  // Normally played via Audio DOM API in renderer
});

ipcMain.on('drag-window', (e, x, y) => {
  if (mainWindow) mainWindow.setPosition(x, y);
});

ipcMain.on('minimize', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.on('close', () => {
  if (mainWindow) mainWindow.close();
});
