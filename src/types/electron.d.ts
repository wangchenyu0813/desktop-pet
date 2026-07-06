export type PanelName = 'home' | 'chat' | 'center' | 'claim' | 'studio';

export type DesktopPetApi = {
  openPanel: (panel: PanelName) => Promise<{ ok: boolean }>;
  togglePet: () => Promise<{ ok: boolean }>;
  showPet: () => Promise<{ ok: boolean }>;
  hidePet: () => Promise<{ ok: boolean }>;
  resetPetPosition: () => Promise<{ ok: boolean }>;
  setAlwaysOnTop: (enabled: boolean) => Promise<{ ok: boolean }>;
  quitApp: () => Promise<{ ok: boolean }>;
  onPanelNavigate: (callback: (panel: PanelName) => void) => () => void;
};

declare global {
  interface Window {
    desktopPet?: DesktopPetApi;
  }
}
