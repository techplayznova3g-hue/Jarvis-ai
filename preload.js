const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('jarvis', {
  open: (t) => ipcRenderer.invoke('open', t),
  tts: (t) => ipcRenderer.invoke('tts', t),
  getCfg: () => ipcRenderer.invoke('getCfg'),
  setCfg: (c) => ipcRenderer.invoke('setCfg', c),
  stats: () => ipcRenderer.invoke('stats'),
  onFocus: (cb) => ipcRenderer.on('focus-input', cb)
});
