import { useState } from 'react';
import { usePetStore } from '../../stores/petStore';
import { GlassPanel } from '../common/GlassPanel';

export function ClaimSimulator() {
  const [submitted, setSubmitted] = useState(false);
  const [showRecommend, setShowRecommend] = useState(false);
  const { setHealth } = usePetStore();

  function submitClaim() {
    setSubmitted(true);
    setShowRecommend(false);
    setHealth(90);
  }

  function learnInsurance() {
    setShowRecommend(true);
    setSubmitted(false);
    setHealth(85);
  }

  return (
    <div>
      <PanelTitle eyebrow="CLAIM SIMULATOR" title="大单生病了：理赔试算" desc="从桌宠异常状态触发理赔服务，演示药直赔如何把陪伴、提醒和售后闭环连起来。" />
      <GlassPanel className="mt-6 max-w-3xl">
        <div className="rounded-2xl bg-rose-50 p-4 text-sm leading-7 text-rose-900">
          模拟事件：大单突发急性肠胃炎，前往瑞鹏宠物医院（国贸店）就诊。该医院在药直赔合作网络内。
        </div>
        <div className="mt-5 space-y-3 text-sm">
          {[
            ['诊疗+化验费（定点 70%）', '¥460'],
            ['药品费（直赔目录内 100%）', '¥400'],
            ['免赔额', '¥0'],
            ['预计报销', '¥722']
          ].map(([label, value], index) => (
            <div className={`flex justify-between ${index === 3 ? 'border-t border-dashed border-slate-300 pt-3 text-lg font-bold text-jd' : ''}`} key={label}>
              <span>{label}</span>
              <span>{value}</span>
            </div>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button className="primary-button" onClick={submitClaim}>
            已投保 · 一键理赔
          </button>
          <button className="primary-button bg-gradient-to-r from-jd to-orange-400" onClick={learnInsurance}>
            未投保 · 了解宠物险
          </button>
        </div>
        {submitted && <ResultCard tone="ok" title="理赔申请已提交" desc="Demo：直赔医院免垫付，预计 ¥722 直接抵扣。大单恢复健康，售后闭环完成。" />}
        {showRecommend && <ResultCard tone="warn" title="保障建议" desc="像急性肠胃炎这类常见病，投保后在直赔医院药品可 100% 直付。建议优先比较 0 免赔、合作医院和等待期。" />}
      </GlassPanel>
    </div>
  );
}

function ResultCard({ tone, title, desc }: { tone: 'ok' | 'warn'; title: string; desc: string }) {
  return (
    <div className={`mt-5 rounded-2xl border p-4 text-sm leading-7 ${tone === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
      <b>{title}</b>
      <p>{desc}</p>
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
