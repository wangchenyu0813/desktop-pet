import type { ReactNode } from 'react';
import { useState } from 'react';
import { usePetStore } from '../../stores/petStore';
import { GlassPanel } from '../common/GlassPanel';

type CenterTab = 'health' | 'policy' | 'hospital' | 'grooming' | 'shop';

const tabs: Array<{ key: CenterTab; label: string }> = [
  { key: 'health', label: '🐶 健康档案' },
  { key: 'policy', label: '📄 保单中心' },
  { key: 'hospital', label: '🏥 常去医院' },
  { key: 'grooming', label: '✂️ 美容洗护' },
  { key: 'shop', label: '🦴 积分商城' }
];

const hospitals = [
  ['瑞鹏宠物医院（国贸店）', '⭐ 常去 · ✓ 可药直赔', '距离 480m · 评分 4.8 · 24h 急诊 · 豆豆上次就诊 2026-05-18（皮肤过敏复查）'],
  ['芭比堂动物医院', '✓ 可药直赔', '距离 1.2km · 评分 4.7 · 专科骨科'],
  ['美联众合动物医院', '定点医院', '距离 1.6km · 评分 4.6 · 内科口碑好'],
  ['宠颐生动物医院', '定点医院', '距离 2.3km · 评分 4.5']
];

const grooming = [
  ['宠物家 Pet’em（合生汇店）', '⭐ 常去 · 会员卡余 6 次', '距离 1.1km · 评分 4.9 · 洗澡+吹毛 · 豆豆专属美容师：小柯'],
  ['萌爪造型工作室', 'SPA 药浴', '距离 2.0km · 评分 4.8 · 造型修剪'],
  ['PetSpa 宠物水疗中心', '大型犬友好', '距离 3.4km · 评分 4.7']
];

const goods = [
  ['🎟️', '宠物险首年 9 折券', '100 积分 · 投保时自动抵扣（支持京东保等合作产品）', 100],
  ['🛁', '洗澡立减 10 元券', '80 积分 · 合作美容门店通用', 80],
  ['🎀', '大单蝴蝶结装扮', '60 积分 · 正式版支持形象换装', 60]
] as const;

export function InsuranceCenter() {
  const [active, setActive] = useState<CenterTab>('health');
  const [ocrDone, setOcrDone] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [redeemed, setRedeemed] = useState<string[]>([]);
  const { stats, spendPoints } = usePetStore();

  function showToast(text: string) {
    setToast(text);
    window.setTimeout(() => setToast(''), 2400);
  }

  function runOcr() {
    setOcrLoading(true);
    window.setTimeout(() => {
      setOcrDone(true);
      setOcrLoading(false);
      showToast('识别完成：已生成电子保单，续保提醒已开启');
    }, 1400);
  }

  function redeem(name: string, cost: number) {
    if (redeemed.includes(name)) return;
    if (!spendPoints(cost)) {
      showToast('积分不足，多和大单互动赚积分吧');
      return;
    }
    setRedeemed((items) => [...items, name]);
    showToast(`兑换成功：${name}`);
  }

  return (
    <div>
      <PanelTitle eyebrow="GUARDIAN CENTER" title="大单守护中心" desc="健康档案、保障、医疗、洗护和积分权益集中管理，把桌宠陪伴转化为持续服务入口。" />
      {toast && <div className="fixed left-1/2 top-9 z-50 -translate-x-1/2 rounded-full bg-slate-900/86 px-5 py-2 text-sm text-white shadow-glass">{toast}</div>}
      <GlassPanel className="mt-6 overflow-hidden p-0">
        <div className="flex border-b border-slate-200/70 bg-white/55">
          {tabs.map((tab) => (
            <button className={`flex-1 px-3 py-4 text-sm font-semibold transition ${active === tab.key ? 'bg-blue-50 text-petblue' : 'text-muted hover:bg-white/70 hover:text-petblue'}`} key={tab.key} onClick={() => setActive(tab.key)}>
              {tab.label}
            </button>
          ))}
        </div>
        <div className="max-h-[500px] overflow-y-auto p-5">
          {active === 'health' && <HealthTab />}
          {active === 'policy' && <PolicyTab done={ocrDone} loading={ocrLoading} onRun={runOcr} />}
          {active === 'hospital' && <ListTab eyebrow="基于定位与就诊记录 · 已同步保单直赔/定点标识" action="🗺️ 导航" items={hospitals} onAction={() => showToast('Demo：此处调起高德导航')} />}
          {active === 'grooming' && <ListTab eyebrow="洗护提醒：豆豆上次洗澡 2026-06-28，本周末适合安排" action="📅 预约" items={grooming} onAction={() => showToast('Demo：调起门店预约，携带会员卡信息')} />}
          {active === 'shop' && <ShopTab points={stats.points} redeemed={redeemed} onRedeem={redeem} />}
        </div>
      </GlassPanel>
    </div>
  );
}

function HealthTab() {
  return (
    <div className="space-y-4">
      <InfoCard title="🐶 豆豆" badges={['金毛 · 3岁 · 弟弟', '健康状况良好']}>
        体重 28.4kg（近 3 月 +0.6kg，注意控制）· 已绝育 · 芯片号 CN-88231
        <br />
        过敏史：鸡肉蛋白（2024-11 确诊）· 常用粮：低敏鱼肉粮
      </InfoCard>
      <InfoCard title="💉 疫苗记录" badges={['狂犬疫苗 32 天后到期']}>
        狂犬疫苗：上次 2025-08-15 → 下次 2026-08-15
        <br />
        核心四联：上次 2026-03-12 → 下次 2027-03-12
        <br />
        <span className="text-muted">大单会提前 30 天提醒你预约。</span>
      </InfoCard>
      <InfoCard title="🪱 驱虫记录" badges={['体外驱虫本周到期']}>
        体外驱虫：上次 2026-06-10 → 下次 2026-07-10
        <br />
        体内驱虫：上次 2026-05-20 → 下次 2026-08-20
      </InfoCard>
      <button className="w-full rounded-2xl border border-dashed border-blue-200 bg-blue-50/50 p-5 text-sm font-semibold text-petblue">＋ 添加健康记录（体检 / 用药 / 体重 / 化验单拍照识别）</button>
    </div>
  );
}

function PolicyTab({ done, loading, onRun }: { done: boolean; loading: boolean; onRun: () => void }) {
  if (!done) {
    return (
      <button className="w-full rounded-2xl border border-dashed border-blue-200 bg-blue-50/60 p-10 text-center text-sm font-semibold text-petblue transition hover:bg-blue-50" onClick={onRun}>
        {loading ? '🔍 VLM 正在解析保单截图…' : '📷 上传保单截图 → AI 自动识别生成电子保单（任意保司均可管理）'}
        <br />
        <span className="mt-2 block text-xs font-normal text-muted">点击体验 VLM 多模态 OCR mock</span>
      </button>
    );
  }

  return (
    <div className="space-y-4">
      <InfoCard title="🐶 豆豆（金毛 · 3岁）" badges={['保障中', '距到期 28 天']}>
        京东保·宠物医疗险（药直赔版）· 升级版
        <br />
        累计限额 ¥80,000/年 · 已用 ¥1,240 · 0 免赔
        <br />
        保障期：2025-08-03 ~ 2026-08-02 · 直赔医院药品 100% 直付
        <button className="primary-button mt-4 w-full bg-gradient-to-r from-jd to-orange-400">一键续保（连续投保不重算等待期）</button>
      </InfoCard>
      <button className="w-full rounded-2xl border border-dashed border-blue-200 bg-blue-50/50 p-5 text-sm font-semibold text-petblue">📷 继续上传其他保单（任意保司均可管理）</button>
    </div>
  );
}

function ListTab({ eyebrow, items, action, onAction }: { eyebrow: string; items: string[][]; action: string; onAction: () => void }) {
  return (
    <div>
      <div className="mb-3 text-sm text-muted">{eyebrow}</div>
      <div className="space-y-3">
        {items.map(([name, tag, desc]) => (
          <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white/75 p-4 shadow-soft" key={name}>
            <div className="flex-1">
              <div className="font-bold text-ink">{name}</div>
              <div className="mt-1 text-xs font-semibold text-petblue">{tag}</div>
              <div className="mt-1 text-sm text-muted">{desc}</div>
            </div>
            <button className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-petblue" onClick={onAction}>
              {action}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ShopTab({ points, redeemed, onRedeem }: { points: number; redeemed: string[]; onRedeem: (name: string, cost: number) => void }) {
  return (
    <div>
      <div className="mb-4 rounded-2xl bg-amber-50 p-4 text-sm">
        我的狗粮积分：<b className="text-amber-600">{points}</b> 🦴
        <span className="ml-3 text-muted">抚摸+2 · 喂食+10 · 遛弯+15 · 铲屎+8</span>
      </div>
      <div className="space-y-3">
        {goods.map(([icon, name, desc, cost]) => (
          <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white/75 p-4 shadow-soft" key={name}>
            <span className="text-3xl">{icon}</span>
            <div className="flex-1">
              <div className="font-bold">{name}</div>
              <div className="mt-1 text-sm text-muted">{desc}</div>
            </div>
            <button className="rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-4 py-2 text-sm font-bold text-white disabled:bg-slate-200 disabled:from-slate-200 disabled:to-slate-200" disabled={redeemed.includes(name)} onClick={() => onRedeem(name, cost)}>
              {redeemed.includes(name) ? '已兑换' : '兑换'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function InfoCard({ title, badges, children }: { title: string; badges: string[]; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white/75 p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-blue-200">
      <h3 className="text-lg font-bold">
        {title}
        {badges.map((badge, index) => (
          <span className={`ml-2 rounded-full px-3 py-1 text-xs ${index % 2 === 0 ? 'bg-blue-50 text-petblue' : 'bg-emerald-50 text-emerald-600'}`} key={badge}>
            {badge}
          </span>
        ))}
      </h3>
      <div className="mt-3 text-sm leading-7 text-muted">{children}</div>
    </div>
  );
}

function PanelTitle({ eyebrow, title, desc }: { eyebrow: string; title: string; desc: string }) {
  return (
    <header>
      <div className="text-sm font-semibold text-petblue">{eyebrow}</div>
      <h2 className="mt-2 text-3xl font-bold">{title}</h2>
      <p className="mt-3 max-w-3xl leading-7 text-muted">{desc}</p>
    </header>
  );
}
