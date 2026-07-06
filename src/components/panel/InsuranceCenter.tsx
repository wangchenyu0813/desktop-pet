import { GlassPanel } from '../common/GlassPanel';

const products = [
  ['京东安联 · 宠物医疗保险', '画像匹配 92%', '保额 2 万/年 · 支持药直赔 · 疫苗/驱虫增值服务', '¥33/月起'],
  ['众安 · 宠物医疗保险', '匹配 85%', '全国合作医院覆盖广 · 常见病保障较完整', '¥39/月起'],
  ['大地 · 宠物责任险', '匹配 78%', '覆盖第三方人身伤害和财产损失', '¥15/月起']
];

export function InsuranceCenter() {
  return (
    <div>
      <PanelTitle eyebrow="INSURANCE CENTER" title="保险中心" desc="承接售前推荐、电子保单、附近医院、积分权益和续保提醒。" />
      <div className="mt-6 grid grid-cols-4 gap-3">
        {[
          ['咨询', 'AI 条款问答'],
          ['投保', '画像推荐'],
          ['理赔', '药直赔试算'],
          ['售后', '续保提醒']
        ].map(([title, desc]) => (
          <div className="rounded-2xl border border-white/70 bg-white/68 p-4 text-center shadow-soft" key={title}>
            <div className="font-bold text-petblue">{title}</div>
            <div className="mt-1 text-xs text-muted">{desc}</div>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4">
        {products.map(([name, match, desc, price]) => (
          <GlassPanel className="transition hover:-translate-y-0.5" key={name}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold">{name}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{desc}</p>
                <span className="mt-3 inline-block rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-petblue">{match}</span>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-jd">{price}</div>
                <button className="primary-button mt-4">查看方案</button>
              </div>
            </div>
          </GlassPanel>
        ))}
      </div>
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
