import { app } from 'electron';
import { createAppTray } from './tray.js';
import { registerIpcHandlers } from './ipc.js';
import { createPanelWindow, createPetWindow, getPetWindow } from './windowManager.js';

app.setName('大单智能桌宠');

const hasSingleInstanceLock = app.requestSingleInstanceLock();

if (!hasSingleInstanceLock) {
  app.quit();
} else {
  registerIpcHandlers();

  app.whenReady().then(() => {
    createPetWindow();
    createAppTray();

    app.on('activate', () => {
      if (!getPetWindow()) {
        createPetWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    // Keep the tray and desktop pet service alive until the user quits from tray.
  });

  app.on('second-instance', () => {
    const petWindow = getPetWindow();
    if (petWindow) {
      petWindow.show();
      petWindow.focus();
    } else {
      createPetWindow();
    }
    createPanelWindow('home');
  });
}
