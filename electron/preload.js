const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('dadanAPI', {
  platform: process.platform,
  // AI 后端地址（可用环境变量 DADAN_API_BASE 覆盖；默认本机 8000）
  apiBase: process.env.DADAN_API_BASE || 'http://localhost:8000',
  // 鼠标穿透开关（true=透传桌面，false=可点大单/面板）
  setIgnoreMouse: (ignore) => ipcRenderer.send('set-ignore-mouse', ignore),
  // 系统浏览器打开外链（投保跳转持牌页面）
  openExternal: (url) => ipcRenderer.send('open-external', url),
  // 托盘指令回调
  onTray: (cb) => ipcRenderer.on('tray-cmd', (_e, cmd) => cb(cmd)),
})
