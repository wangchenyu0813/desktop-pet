import { GlassPanel } from '../common/GlassPanel';

export function ClaimSimulator() {
  return (
    <div>
      <PanelTitle eyebrow="CLAIM SIMULATOR" title="理赔试算" desc="模拟大单生病后的直赔试算闭环，用于演示宠物险售后价值。" />
      <GlassPanel className="mt-6 max-w-2xl">
        <div className="rounded-2xl bg-amber-50 p-4 text-sm leading-7 text-amber-900">
          桌宠事件已接入：大单突发急性肠胃炎，前往药直赔合作医院就诊。以下为 Demo 试算结果。
        </div>
        <div className="mt-5 space-y-3 text-sm">
          {[
            ['诊疗+化验费', '¥460'],
            ['药品费（药直赔目录内）', '¥400'],
            ['免赔额', '- ¥100'],
            ['预计报销 70%', '¥532']
          ].map(([label, value], index) => (
            <div className={`flex justify-between ${index === 3 ? 'border-t border-dashed border-slate-300 pt-3 text-lg font-bold text-jd' : ''}`} key={label}>
              <span>{label}</span>
              <span>{value}</span>
            </div>
          ))}
        </div>
        <button className="primary-button mt-6 w-full">一键提交理赔申请</button>
        <p className="mt-4 text-center text-xs leading-6 text-muted">演示价值：桌宠不是装饰，而是把陪伴、风险提醒和保险服务连接起来。</p>
      </GlassPanel>
    </div>
  );
}

function PanelTitle({ eyebrow, title, desc }: { eyebrow: string; title: string; desc: string }) {
  return (
    <header>
      <div className="text-sm font-semibold text-petblue">{eyebrow}</div>
      <h2 className="mt-2 text-3xl font-bold">{title}</h2>
      <p className="mt-3 max-w-2xl leading-7 text-muted">{desc}</p>
    </header>
  );
}
