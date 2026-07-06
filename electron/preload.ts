import { contextBridge, ipcRenderer } from 'electron';

type PanelName = 'home' | 'chat' | 'center' | 'claim' | 'studio';

const api = {
  openPanel: (panel: PanelName) => ipcRenderer.invoke('pet:open-panel', panel),
  togglePet: () => ipcRenderer.invoke('pet:toggle'),
  showPet: () => ipcRenderer.invoke('pet:show'),
  hidePet: () => ipcRenderer.invoke('pet:hide'),
  resetPetPosition: () => ipcRenderer.invoke('pet:reset-position'),
  setAlwaysOnTop: (enabled: boolean) => ipcRenderer.invoke('pet:set-always-on-top', enabled),
  quitApp: () => ipcRenderer.invoke('pet:quit'),
  onPanelNavigate: (callback: (panel: PanelName) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, panel: PanelName) => callback(panel);
    ipcRenderer.on('panel:navigate', listener);
    return () => ipcRenderer.removeListener('panel:navigate', listener);
  }
};

contextBridge.exposeInMainWorld('desktopPet', api);
