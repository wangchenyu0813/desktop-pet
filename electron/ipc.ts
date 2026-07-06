import { app, ipcMain } from 'electron';
import { createPanelWindow, createPetWindow, getPetWindow, quitAppWindows, resetPetPosition, setPetAlwaysOnTop, togglePetWindow } from './windowManager.js';

export function registerIpcHandlers() {
  ipcMain.handle('pet:open-panel', (_event, panel: string) => {
    createPanelWindow(panel);
    return { ok: true };
  });

  ipcMain.handle('pet:toggle', () => {
    togglePetWindow();
    return { ok: true };
  });

  ipcMain.handle('pet:show', () => {
    const window = getPetWindow() ?? createPetWindow();
    window.show();
    return { ok: true };
  });

  ipcMain.handle('pet:hide', () => {
    getPetWindow()?.hide();
    return { ok: true };
  });

  ipcMain.handle('pet:reset-position', () => {
    resetPetPosition();
    return { ok: true };
  });

  ipcMain.handle('pet:set-always-on-top', (_event, enabled: boolean) => {
    setPetAlwaysOnTop(enabled);
    return { ok: true };
  });

  ipcMain.handle('pet:quit', () => {
    quitAppWindows();
    app.quit();
    return { ok: true };
  });
}
