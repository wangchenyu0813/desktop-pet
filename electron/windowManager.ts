import { BrowserWindow, Menu, app, screen } from 'electron';
import Store from 'electron-store';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

type WindowBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type AppStore = {
  petBounds?: WindowBounds;
  petAlwaysOnTop?: boolean;
  petLayoutVersion?: number;
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isDev = Boolean(process.env.VITE_DEV_SERVER_URL);
const store = new Store<AppStore>();

let petWindow: BrowserWindow | null = null;
let panelWindow: BrowserWindow | null = null;

const PET_WINDOW_SIZE = {
  width: 350,
  height: 550
};
const PET_LAYOUT_VERSION = 3;

function rendererUrl(view: 'pet' | 'panel', panel = 'home') {
  if (isDev) {
    const baseUrl = process.env.VITE_DEV_SERVER_URL!;
    return `${baseUrl}?view=${view}&panel=${panel}`;
  }
  return path.join(__dirname, '../../dist/index.html');
}

function loadRenderer(window: BrowserWindow, view: 'pet' | 'panel', panel = 'home') {
  if (isDev) {
    window.loadURL(rendererUrl(view, panel));
    return;
  }
  window.loadFile(rendererUrl(view, panel), {
    query: {
      view,
      panel
    }
  });
}

function defaultPetBounds(): WindowBounds {
  const display = screen.getPrimaryDisplay();
  const { width, height } = display.workAreaSize;
  return {
    ...PET_WINDOW_SIZE,
    x: Math.max(32, width - PET_WINDOW_SIZE.width - 48),
    y: Math.max(32, height - PET_WINDOW_SIZE.height - 52)
  };
}

function ensureVisibleBounds(bounds: WindowBounds): WindowBounds {
  const display = screen.getDisplayMatching(bounds);
  const { x, y, width, height } = display.workArea;
  return {
    ...PET_WINDOW_SIZE,
    x: Math.min(Math.max(bounds.x, x + 8), x + width - PET_WINDOW_SIZE.width - 8),
    y: Math.min(Math.max(bounds.y, y + 8), y + height - PET_WINDOW_SIZE.height - 8)
  };
}

function initialPetBounds(): WindowBounds {
  const savedLayoutVersion = store.get('petLayoutVersion');
  if (savedLayoutVersion !== PET_LAYOUT_VERSION) {
    const bounds = defaultPetBounds();
    store.set('petBounds', bounds);
    store.set('petLayoutVersion', PET_LAYOUT_VERSION);
    return bounds;
  }
  return ensureVisibleBounds(store.get('petBounds') ?? defaultPetBounds());
}

function showPetWindowNow() {
  if (!petWindow || petWindow.isDestroyed()) return;
  petWindow.showInactive();
  petWindow.moveTop();
}

export function createPetWindow() {
  if (petWindow && !petWindow.isDestroyed()) {
    showPetWindowNow();
    return petWindow;
  }

  const savedBounds = initialPetBounds();
  const petAlwaysOnTop = store.get('petAlwaysOnTop') ?? true;
  petWindow = new BrowserWindow({
    ...savedBounds,
    title: '大单桌宠',
    transparent: true,
    frame: false,
    resizable: false,
    hasShadow: false,
    alwaysOnTop: petAlwaysOnTop,
    skipTaskbar: true,
    backgroundColor: '#00000000',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  petWindow.setAlwaysOnTop(petAlwaysOnTop, 'floating');
  petWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  petWindow.webContents.on('context-menu', () => {
    Menu.buildFromTemplate([
      {
        label: '打开业务中心',
        click: () => createPanelWindow('home')
      },
      {
        label: '隐藏大单',
        click: () => petWindow?.hide()
      },
      {
        label: '回到屏幕右下角',
        click: () => resetPetPosition()
      },
      { type: 'separator' },
      {
        label: '退出大单智能桌宠',
        click: () => {
          quitAppWindows();
          app.quit();
        }
      }
    ]).popup();
  });
  petWindow.once('ready-to-show', showPetWindowNow);
  petWindow.webContents.once('did-finish-load', showPetWindowNow);
  setTimeout(showPetWindowNow, 800);
  petWindow.on('moved', () => {
    if (petWindow && !petWindow.isDestroyed()) {
      store.set('petBounds', petWindow.getBounds());
    }
  });
  petWindow.on('closed', () => {
    petWindow = null;
  });

  loadRenderer(petWindow, 'pet');
  return petWindow;
}

export function createPanelWindow(panel = 'home') {
  if (panelWindow && !panelWindow.isDestroyed()) {
    panelWindow.show();
    panelWindow.focus();
    panelWindow.webContents.send('panel:navigate', panel);
    return panelWindow;
  }

  panelWindow = new BrowserWindow({
    width: 1080,
    height: 720,
    minWidth: 960,
    minHeight: 640,
    title: '大单保险服务中心',
    backgroundColor: '#eef8ff',
    show: false,
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    trafficLightPosition: { x: 18, y: 16 },
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  panelWindow.once('ready-to-show', () => panelWindow?.show());
  panelWindow.on('closed', () => {
    panelWindow = null;
  });

  loadRenderer(panelWindow, 'panel', panel);
  return panelWindow;
}

export function getPetWindow() {
  return petWindow;
}

export function getPanelWindow() {
  return panelWindow;
}

export function togglePetWindow() {
  const window = petWindow ?? createPetWindow();
  if (window.isVisible()) {
    window.hide();
  } else {
    window.show();
    window.focus();
  }
}

export function resetPetPosition() {
  const window = petWindow ?? createPetWindow();
  const bounds = defaultPetBounds();
  window.setBounds(bounds);
  window.show();
  store.set('petBounds', bounds);
}

export function setPetAlwaysOnTop(enabled: boolean) {
  const window = petWindow ?? createPetWindow();
  window.setAlwaysOnTop(enabled, 'floating');
  store.set('petAlwaysOnTop', enabled);
}

export function isPetAlwaysOnTop() {
  return store.get('petAlwaysOnTop') ?? true;
}

export function quitAppWindows() {
  petWindow?.destroy();
  panelWindow?.destroy();
}
