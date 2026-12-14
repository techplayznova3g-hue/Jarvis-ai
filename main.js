const { app, BrowserWindow, Tray, Menu, globalShortcut, ipcMain, shell, nativeImage, safeStorage } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');

let win, tray;
app.isQuitting = false;
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => showWin());

function createWin() {
  win = new BrowserWindow({
    width: 1100, height: 760, show: false, backgroundColor: '#041218',
    autoHideMenuBar: true, icon: path.join(__dirname, 'assets/icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true }
  });
  win.loadFile('index.html');
  // Closing the window hides it; JARVIS keeps running in the tray.
  win.on('close', (e) => { if (!app.isQuitting) { e.preventDefault(); win.hide(); } });
}
function showWin() { if (!win) return; win.show(); win.focus(); win.webContents.send('focus-input'); }
function toggleWin() { win.isVisible() && win.isFocused() ? win.hide() : showWin(); }

app.whenReady().then(() => {
  createWin();
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'assets/icon.png')).resize({ width: 20, height: 20 }));
  tray.setToolTip('JARVIS - standing by');
  const startup = () => app.getLoginItemSettings().openAtLogin;
  const menu = () => Menu.buildFromTemplate([
    { label: 'Open JARVIS (Ctrl+Shift+J)', click: showWin },
    { label: 'Start with Windows', type: 'checkbox', checked: startup(),
      click: (i) => { app.setLoginItemSettings({ openAtLogin: i.checked }); } },
    { type: 'separator' },
    { label: 'Quit', click: () => { app.isQuitting = true; app.quit(); } }
  ]);
  tray.setContextMenu(menu());
  tray.on('click', toggleWin);
  globalShortcut.register('Control+Shift+J', toggleWin);
  if (!process.argv.includes('--hidden')) showWin();
});
app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => {});

// ---- IPC ----
ipcMain.handle('open', async (_e, target) => {
  // Only allow web links and known app protocols.
  if (!/^(https?:|[a-z-]+:\/\/|ms-[a-z-]+:|spotify:|calculator:|mailto:)/i.test(target)) return false;
  try { await shell.openExternal(target); return true; } catch { return false; }
});
let last = os.cpus().map(c => ({ ...c.times }));
ipcMain.handle('stats', () => {
  const now = os.cpus().map(c => ({ ...c.times }));
  let idle = 0, total = 0;
  now.forEach((t, i) => {
    const p = last[i];
    const d = Object.keys(t).reduce((s, k) => s + t[k] - p[k], 0);
    idle += t.idle - p.idle; total += d;
  });
  last = now;
  return {
    cpu: total ? Math.round(100 - (idle / total) * 100) : 0,
    mem: Math.round((1 - os.freemem() / os.totalmem()) * 100),
    uptime: Math.round(os.uptime() / 3600 * 10) / 10,
    host: os.hostname()
  };
});

// ---- Fish Audio voice ----
const DEFAULT_VOICE = 'd13f84b987ad4f22b56d2b47f4eb838e'; // Mortal Kombat voice (not a secret)
const cfgPath = () => path.join(app.getPath('userData'), 'config.json');
const loadCfg = () => { try { return JSON.parse(fs.readFileSync(cfgPath(), 'utf8')); } catch { return {}; } };
const getKey = (c) => !c.key ? null : c.key.startsWith('enc:')
  ? safeStorage.decryptString(Buffer.from(c.key.slice(4), 'base64')) : c.key.slice(4);
ipcMain.handle('getCfg', () => { const c = loadCfg(); return { voiceId: c.voiceId || DEFAULT_VOICE, hasKey: !!c.key }; });
ipcMain.handle('setCfg', (_e, { key, voiceId }) => {
  const c = loadCfg();
  if (voiceId) c.voiceId = voiceId;
  if (key) c.key = safeStorage.isEncryptionAvailable()
    ? 'enc:' + safeStorage.encryptString(key).toString('base64') : 'raw:' + key;
  fs.writeFileSync(cfgPath(), JSON.stringify(c));
  return true;
});
ipcMain.handle('tts', async (_e, text) => {
  const c = loadCfg(), key = getKey(c);
  if (!key) throw new Error('No Fish Audio key set');
  const r = await fetch('https://api.fish.audio/v1/tts', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', model: 's3-pro' },
    body: JSON.stringify({ text, reference_id: c.voiceId || DEFAULT_VOICE, format: 'mp3' })
  });
  if (!r.ok) throw new Error('Fish Audio error ' + r.status);
  return Buffer.from(await r.arrayBuffer());
});
