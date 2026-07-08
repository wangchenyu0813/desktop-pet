const { app, BrowserWindow, Tray, Menu, ipcMain, shell, screen, nativeImage } = require('electron')
const path = require('node:path')

let win = null
let tray = null
let hitRegions = []
let mouseIgnoring = true
let interactionLocked = false
let mouseGate = null

function setMouseIgnoring (ignore) {
  if (!win || mouseIgnoring === ignore) return
  mouseIgnoring = ignore
  win.setIgnoreMouseEvents(ignore, { forward: true })
}

function pointInRegion (x, y, r) {
  return x >= r.x && y >= r.y && x <= r.x + r.width && y <= r.y + r.height
}

function startMouseGate () {
  if (mouseGate) clearInterval(mouseGate)
  mouseGate = setInterval(() => {
    if (!win || win.isDestroyed()) return
    const cursor = screen.getCursorScreenPoint()
    const bounds = win.getBounds()
    const x = cursor.x - bounds.x
    const y = cursor.y - bounds.y
    const hit = interactionLocked || hitRegions.some(region => pointInRegion(x, y, region))
    setMouseIgnoring(!hit)
  }, 60)
}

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
  // 默认整窗穿透；主进程用系统鼠标坐标命中桌宠/面板后再解除穿透
  win.setIgnoreMouseEvents(true, { forward: true })
  win.loadFile(path.join(__dirname, 'renderer', 'pet.html'))
  startMouseGate()

  win.on('closed', () => {
    if (mouseGate) clearInterval(mouseGate)
    mouseGate = null
    win = null
    hitRegions = []
    interactionLocked = false
  })
}

// 兼容旧渲染逻辑：只有大单本体/互动坞/面板可点，其余透传桌面
ipcMain.on('set-ignore-mouse', (_e, ignore) => {
  setMouseIgnoring(!!ignore)
})
ipcMain.on('set-hit-regions', (_e, regions) => {
  hitRegions = Array.isArray(regions)
    ? regions.filter(r => r && Number.isFinite(r.x) && Number.isFinite(r.y) && r.width > 0 && r.height > 0)
    : []
})
ipcMain.on('set-interaction-lock', (_e, locked) => {
  interactionLocked = !!locked
  if (interactionLocked) setMouseIgnoring(false)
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
