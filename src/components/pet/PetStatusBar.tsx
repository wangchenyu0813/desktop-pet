import type { PetStats } from '../../stores/petStore';

type PetStatusBarProps = {
  stats: PetStats;
};

const bars = [
  ['food', '🍖', '饱腹'],
  ['mood', '😊', '心情'],
  ['health', '❤️', '健康']
] as const;

export function PetStatusBar({ stats }: PetStatusBarProps) {
  return (
    <div className="no-drag absolute left-6 right-6 top-[112px] rounded-2xl border border-white/70 bg-white/78 p-3 text-[11px] text-slate-600 opacity-0 shadow-glass backdrop-blur-xl transition group-hover:opacity-100">
      {bars.map(([key, icon, label]) => (
        <div className="mb-2 flex items-center gap-2 last:mb-0" key={key}>
          <span>{icon}</span>
          <span className="w-8">{label}</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
            <i
              className="block h-full rounded-full bg-gradient-to-r from-petblue to-petcyan"
              style={{ width: `${stats[key]}%` }}
            />
          </div>
          <span className="w-6 text-right">{stats[key]}</span>
        </div>
      ))}
      <div className="mt-2 border-t border-slate-200 pt-2 text-center font-semibold text-amber-600">狗粮积分 {stats.points}</div>
    </div>
  );
}
