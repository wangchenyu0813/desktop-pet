import { useEffect, useState } from 'react';
import { ChatPanel } from '../components/panel/ChatPanel';
import { ClaimSimulator } from '../components/panel/ClaimSimulator';
import { FeltStudio } from '../components/panel/FeltStudio';
import { InsuranceCenter } from '../components/panel/InsuranceCenter';
import type { PanelName } from '../types/electron';

const tabs: Array<{ key: PanelName; label: string; icon: string }> = [
  { key: 'home', label: '总览', icon: '🐾' },
  { key: 'chat', label: 'AI 咨询', icon: '💬' },
  { key: 'center', label: '保险中心', icon: '🛡️' },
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
            <p className="mt-2 text-sm leading-6 text-muted">宠物险售前、投保、理赔、售后的陪伴式入口。</p>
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
        <div className="text-sm font-semibold text-petblue">老板/投资人演示版 MVP</div>
        <h2 className="mt-2 text-4xl font-bold tracking-normal">大单是桌面宠物，也是宠物险服务 Agent。</h2>
        <p className="mt-4 max-w-3xl text-base leading-8 text-muted">
          桌宠负责陪伴、提醒和触达；业务面板承接咨询、投保、理赔、续保和毛毡形象生成。当前版本先跑通真实桌面应用结构。
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {[
          ['chat', '💬', 'AI 智能咨询', '宠物险问答、条款解释、推荐理由。'],
          ['center', '🛡️', '保险中心', '电子保单、附近医院、积分权益。'],
          ['claim', '🚑', '理赔试算', '模拟生病事件和直赔闭环。'],
          ['studio', '🎨', '毛毡工坊', '上传照片生成专属桌宠形象。']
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
