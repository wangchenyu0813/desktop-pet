const { app, BrowserWindow, Tray, Menu, ipcMain, shell, screen, nativeImage } = require('electron')
const path = require('node:path')

let win = null
let tray = null

function createWindow () {
  const { workArea } = screen.getPrimaryDisplay()
  win = new BrowserWindow({
    x: workArea.x, y: workArea.y,
    width: workArea.width, height: workArea.height,
    transparent: true,          // 窗口透明——桌宠背景为透明色
    backgroundColor: '#00000000',
    frame: false,
    resizable: false,
    movable: false,
    hasShadow: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    fullscreenable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  })

  win.setAlwaysOnTop(true, 'screen-saver')
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
  // 默认整窗穿透，鼠标事件透传到桌面；命中大单/面板时由渲染层动态取消穿透
  win.setIgnoreMouseEvents(true, { forward: true })
  win.loadFile(path.join(__dirname, 'renderer', 'pet.html'))
}

// 渲染层命中检测：只有大单本体/互动坞/面板可点，其余透传桌面
ipcMain.on('set-ignore-mouse', (_e, ignore) => {
  if (win) win.setIgnoreMouseEvents(!!ignore, { forward: true })
})
// 投保等外链一律走系统浏览器打开持牌页面
ipcMain.on('open-external', (_e, url) => {
  if (typeof url === 'string' && /^https?:\/\//.test(url)) shell.openExternal(url)
})
// 互动坞/右键菜单主动退出
ipcMain.on('quit-app', () => app.quit())
ipcMain.on('show-pet-menu', () => {
  if (!win) return
  Menu.buildFromTemplate([
    { label: '打开守护中心', click: () => sendTray('center') },
    { label: 'AI 咨询', click: () => sendTray('chat') },
    { type: 'separator' },
    { label: '退出大单', click: () => app.quit() },
  ]).popup({ window: win })
})

function sendTray (cmd) { if (win) win.webContents.send('tray-cmd', cmd) }

function createTray () {
  const img = nativeImage.createFromPath(path.join(__dirname, 'assets', 'trayTemplate.png'))
  img.setTemplateImage(true)
  tray = new Tray(img)
  tray.setToolTip('大单智能桌宠')
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: '显示 / 隐藏 大单', click: () => sendTray('toggle') },
    { label: '打开守护中心', click: () => sendTray('center') },
    { label: 'AI 咨询', click: () => sendTray('chat') },
    { type: 'separator' },
    { label: '退出大单', click: () => app.quit() },
  ]))
}

app.whenReady().then(() => {
  createWindow()
  createTray()
  if (process.platform === 'darwin' && app.dock) app.dock.hide() // 菜单栏常驻，不占程序坞
})

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow() })
