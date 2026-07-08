const { contextBridge, ipcRenderer } = require('electron')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const assetRoot = __dirname.includes('app.asar')
  ? path.join(process.resourcesPath, 'app.asar.unpacked', 'electron', 'assets')
  : path.join(__dirname, 'assets')

contextBridge.exposeInMainWorld('dadanAPI', {
  platform: process.platform,
  // AI 后端地址（可用环境变量 DADAN_API_BASE 覆盖；默认本机 8000）
  apiBase: process.env.DADAN_API_BASE || 'http://localhost:8000',
  assetUrl: (name) => pathToFileURL(path.join(assetRoot, name)).toString(),
  // 鼠标穿透开关（true=透传桌面，false=可点大单/面板）
  setIgnoreMouse: (ignore) => ipcRenderer.send('set-ignore-mouse', ignore),
  setHitRegions: (regions) => ipcRenderer.send('set-hit-regions', regions),
  setInteractionLock: (locked) => ipcRenderer.send('set-interaction-lock', locked),
  // 系统浏览器打开外链（投保跳转持牌页面）
  openExternal: (url) => ipcRenderer.send('open-external', url),
  // 明确退出应用（互动坞电源键 / 右键菜单兜底）
  quitApp: () => ipcRenderer.send('quit-app'),
  showPetMenu: () => ipcRenderer.send('show-pet-menu'),
  // 托盘指令回调
  onTray: (cb) => ipcRenderer.on('tray-cmd', (_e, cmd) => cb(cmd)),
})
