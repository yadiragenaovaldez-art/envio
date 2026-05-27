import { app, BrowserWindow } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
    icon: path.join(__dirname, '../public/manifest.json') // Electron will look for icons
  });

  // In production, load the index.html from dist
  if (process.env.NODE_ENV === 'production' || app.isPackaged) {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  } else {
    // In development, load from the vite dev server
    win.loadURL('http://localhost:3000');
    // Open DevTools in dev mode
    win.webContents.openDevTools();
  }

  // If the user sees a white screen, they can press Ctrl+Shift+I to see errors
  // We can also force it open for debugging if needed
  // win.webContents.openDevTools();
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
