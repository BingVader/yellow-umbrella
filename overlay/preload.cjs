const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('overlayAPI', {
  onUpdateOptions: (callback) => {
    ipcRenderer.on('overlay:update-options', (_event, options) => callback(options));
  },
  onToggleRunning: (callback) => {
    ipcRenderer.on('overlay:toggle-running', (_event, running) => callback(running));
  },
});
