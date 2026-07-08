import type { PanelName } from '../../types/electron';

type PetDockProps = {
  open: boolean;
  sick?: boolean;
  onAction: (action: string) => void;
  onOpenPanel: (panel: PanelName) => void;
};

const actionButtons = [
  { key: 'touch', icon: '🤚', label: '抚摸' },
  { key: 'feed', icon: '🍖', label: '喂食' },
  { key: 'walk', icon: '🐾', label: '遛弯' },
  { key: 'poop', icon: '💩', label: '铲屎' },
  { key: 'sleep', icon: '😴', label: '哄睡' }
];

const panelButtons: Array<{ key: PanelName; icon: string; label: string }> = [
  { key: 'studio', icon: '🎨', label: '工坊' },
  { key: 'chat', icon: '💬', label: '咨询' },
  { key: 'center', icon: '🛡️', label: '守护' },
  { key: 'claim', icon: '🚑', label: '理赔' }
];

export function PetDock({ open, sick, onAction, onOpenPanel }: PetDockProps) {
  if (!open) return null;

  return (
    <div className="pet-dock no-drag absolute bottom-3 left-1/2 rounded-[22px] border border-white/70 bg-white/88 p-2 shadow-glass backdrop-blur-xl">
      <div className="dock-row dock-row-actions">
        {actionButtons.map((button) => (
          <button className="dock-button" key={button.key} onClick={() => onAction(button.key)} title={button.label}>
            <span>{button.icon}</span>
            <small>{button.label}</small>
          </button>
        ))}
      </div>
      <div className="dock-divider" />
      <div className="dock-row dock-row-panels">
        {panelButtons.map((button) => (
          <button className={`dock-button ${sick && button.key === 'claim' ? 'dock-button-alert' : ''}`} key={button.key} onClick={() => onOpenPanel(button.key)} title={button.label}>
            <span>{button.icon}</span>
            <small>{button.label}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
