import { Menu, Tray, app, nativeImage } from 'electron';
import {
  createPanelWindow,
  createPetWindow,
  getPetWindow,
  isPetAlwaysOnTop,
  quitAppWindows,
  resetPetPosition,
  setPetAlwaysOnTop,
  togglePetWindow
} from './windowManager.js';

let tray: Tray | null = null;

function createTrayIcon() {
  const image = nativeImage.createFromDataURL(
    'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#f4f9ff"/><path d="M10.4 14.2c1.6 0 2.8 1.5 2.8 3.2s-1.2 3.2-2.8 3.2-2.8-1.5-2.8-3.2 1.2-3.2 2.8-3.2Zm11.2 0c1.6 0 2.8 1.5 2.8 3.2s-1.2 3.2-2.8 3.2-2.8-1.5-2.8-3.2 1.2-3.2 2.8-3.2ZM16 10.5c1.7 0 3 1.7 3 3.8 0 2.1-1.3 3.8-3 3.8s-3-1.7-3-3.8c0-2.1 1.3-3.8 3-3.8Zm-5.1 11.4c1.1-2 2.6-3 5.1-3s4 .9 5.1 3c.8 1.5-.2 3.1-1.9 3.1h-6.4c-1.7 0-2.7-1.6-1.9-3.1Z" fill="#1769e0"/></svg>'
      )
  );
  image.setTemplateImage(process.platform === 'darwin');
  return image;
}

function refreshMenu() {
  const petWindow = getPetWindow();
  const isPetVisible = Boolean(petWindow?.isVisible());
  const alwaysOnTop = isPetAlwaysOnTop();
  tray?.setContextMenu(
    Menu.buildFromTemplate([
      {
        label: isPetVisible ? '隐藏大单' : '显示大单',
        click: () => togglePetWindow()
      },
      {
        label: '重置到屏幕右下角',
        click: () => {
          resetPetPosition();
          refreshMenu();
        }
      },
      {
        label: '保持桌面置顶',
        type: 'checkbox',
        checked: alwaysOnTop,
        click: (item) => {
          setPetAlwaysOnTop(item.checked);
          refreshMenu();
        }
      },
      { type: 'separator' },
      {
        label: '打开保险中心',
        click: () => createPanelWindow('center')
      },
      {
        label: '打开 AI 咨询',
        click: () => createPanelWindow('chat')
      },
      {
        label: '打开毛毡工坊',
        click: () => createPanelWindow('studio')
      },
      {
        label: '打开理赔试算',
        click: () => createPanelWindow('claim')
      },
      { type: 'separator' },
      {
        label: '退出大单智能桌宠',
        click: () => {
          quitAppWindows();
          app.quit();
        }
      }
    ])
  );
}

export function createAppTray() {
  if (tray) return tray;
  tray = new Tray(createTrayIcon());
  tray.setToolTip('大单智能桌宠');
  tray.on('click', () => {
    const petWindow = getPetWindow() ?? createPetWindow();
    petWindow.isVisible() ? petWindow.hide() : petWindow.show();
    refreshMenu();
  });
  refreshMenu();
  return tray;
}
