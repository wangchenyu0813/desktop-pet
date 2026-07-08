const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('dadanAPI', {
  platform: process.platform,
  // 鼠标穿透开关（true=透传桌面，false=可点大单/面板）
  setIgnoreMouse: (ignore) => ipcRenderer.send('set-ignore-mouse', ignore),
  // 系统浏览器打开外链（投保跳转持牌页面）
  openExternal: (url) => ipcRenderer.send('open-external', url),
  // 托盘指令回调
  onTray: (cb) => ipcRenderer.on('tray-cmd', (_e, cmd) => cb(cmd)),
})
