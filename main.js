const { app, BrowserWindow, ipcMain, dialog, screen } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

// 打开即以三栏布局呈现：按屏幕可用区域取窗口尺寸，下限保证左/中/右三栏不被挤压
function getDefaultWindowSize() {
    let workArea = { width: 1600, height: 900 };
    try {
        workArea = screen.getPrimaryDisplay().workAreaSize;
    } catch (e) { /* 取不到屏幕信息时用兜底值 */ }
    const width = Math.min(1720, Math.max(1180, workArea.width - 48));
    const height = Math.min(1060, Math.max(680, workArea.height - 48));
    return { width, height };
}

function createWindow() {
    const { width, height } = getDefaultWindowSize();
    mainWindow = new BrowserWindow({
        width,
        height,
        minWidth: 1180,
        minHeight: 680,
        center: true,
        title: '图片转 PPTX / PDF 工具 V6',
        icon: path.join(__dirname, 'app_icon.ico'),
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        }
    });

    mainWindow.setMenuBarVisibility(false);
    mainWindow.autoHideMenuBar = true;
    mainWindow.loadFile('image-to-pptx-pdf-tool.html');

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

ipcMain.handle('save-file', async (event, { buffer, fileName }) => {
    const result = await dialog.showSaveDialog(mainWindow, {
        defaultPath: fileName,
        filters: [{ name: 'All Files', extensions: ['*'] }],
    });
    if (!result.canceled && result.filePath) {
        fs.writeFileSync(result.filePath, Buffer.from(buffer));
        return { success: true, path: result.filePath };
    }
    return { success: false };
});

app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
