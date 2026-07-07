import { useEffect, useState } from 'react';
import { ChatPanel } from '../components/panel/ChatPanel';
import { ClaimSimulator } from '../components/panel/ClaimSimulator';
import { FeltStudio } from '../components/panel/FeltStudio';
import { InsuranceCenter } from '../components/panel/InsuranceCenter';
import type { PanelName } from '../types/electron';

const tabs: Array<{ key: PanelName; label: string; icon: string }> = [
  { key: 'home', label: '总览', icon: '🐾' },
  { key: 'chat', label: 'AI 守护助手', icon: '💬' },
  { key: 'center', label: '守护中心', icon: '🛡️' },
  { key: 'claim', label: '理赔试算', icon: '🚑' },
  { key: 'studio', label: '毛毡工坊', icon: '🎨' }
];

function initialPanel(): PanelName {
  const panel = new URLSearchParams(window.location.search).get('panel');
  return tabs.some((tab) => tab.key === panel) ? (panel as PanelName) : 'home';
}

export function PanelApp() {
  const [activePanel, setActivePanel] = useState<PanelName>(initialPanel);

  useEffect(() => {
    return window.desktopPet?.onPanelNavigate((panel) => setActivePanel(panel));
  }, []);

  return (
    <main className="min-h-screen bg-desktop p-6 text-ink">
      <section className="mx-auto flex min-h-[calc(100vh-48px)] max-w-6xl overflow-hidden rounded-[22px] border border-white/70 bg-white/72 shadow-glass backdrop-blur-2xl">
        <aside className="w-64 border-r border-slate-200/70 bg-white/54 p-5">
          <div className="mb-7">
            <div className="text-xs font-semibold text-petblue">DADAN DESKTOP PET</div>
            <h1 className="mt-2 text-2xl font-bold tracking-normal">大单智能桌宠</h1>
            <p className="mt-2 text-sm leading-6 text-muted">宠物全生命周期陪伴 + 宠物险服务 Agent。</p>
          </div>
          <nav className="space-y-2">
            {tabs.map((tab) => (
              <button
                className={`panel-tab ${activePanel === tab.key ? 'panel-tab-active' : ''}`}
                key={tab.key}
                onClick={() => setActivePanel(tab.key)}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </aside>
        <section className="flex-1 overflow-auto p-7">
          {activePanel === 'home' && <HomePanel onOpen={setActivePanel} />}
          {activePanel === 'chat' && <ChatPanel />}
          {activePanel === 'center' && <InsuranceCenter />}
          {activePanel === 'claim' && <ClaimSimulator />}
          {activePanel === 'studio' && <FeltStudio />}
        </section>
      </section>
    </main>
  );
}

function HomePanel({ onOpen }: { onOpen: (panel: PanelName) => void }) {
  return (
    <div>
      <div className="mb-8">
        <div className="text-sm font-semibold text-petblue">产品 Demo v6 · Electron MVP</div>
        <h2 className="mt-2 text-4xl font-bold tracking-normal">大单是会陪伴、会提醒、会转化的宠物 AI 桌宠。</h2>
        <p className="mt-4 max-w-3xl text-base leading-8 text-muted">
          桌宠负责日常陪伴、互动状态、动作素材、彩蛋和主动触达；业务面板承接健康养护问答、保单 OCR、直赔医院、洗护预约、积分权益、投保推荐和理赔试算。
        </p>
      </div>
      <div className="mb-6 grid grid-cols-4 gap-3">
        {[
          ['互动', '抚摸/喂食/遛弯/铲屎/哄睡'],
          ['陪伴', '情绪承接、礼物卡、喝水提醒'],
          ['服务', '健康档案、医院洗护、保单 OCR'],
          ['转化', '宠物险推荐、药直赔、续保']
        ].map(([title, desc]) => (
          <div className="rounded-2xl border border-white/70 bg-white/68 p-4 shadow-soft" key={title}>
            <div className="font-bold text-petblue">{title}</div>
            <div className="mt-1 text-xs leading-5 text-muted">{desc}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4">
        {[
          ['chat', '💬', '宠物 AI 守护助手', '健康、养护、医疗、保障问答，支持情绪陪伴和中立保险推荐。'],
          ['center', '🛡️', '大单守护中心', '健康档案、电子保单、常去医院、美容洗护、积分商城。'],
          ['claim', '🚑', '理赔试算', '模拟急性肠胃炎事件和药直赔闭环，展示售后价值。'],
          ['studio', '🎨', '毛毡形象工坊', '上传照片生成专属毛毡桌宠，预留多姿态/动作视频管线。']
        ].map(([key, icon, title, desc]) => (
          <button className="feature-card text-left" key={key} onClick={() => onOpen(key as PanelName)}>
            <span className="text-3xl">{icon}</span>
            <span className="mt-4 block text-lg font-bold">{title}</span>
            <span className="mt-2 block text-sm leading-6 text-muted">{desc}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
