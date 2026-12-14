const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('jarvis', {
  open: (t) => ipcRenderer.invoke('open', t),
  stats: () => ipcRenderer.invoke('stats'),
  onFocus: (cb) => ipcRenderer.on('focus-input', cb)
});
