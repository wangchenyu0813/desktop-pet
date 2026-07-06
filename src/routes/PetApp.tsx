import { useEffect, useMemo, useRef, useState } from 'react';
import { DadanPet } from '../components/pet/DadanPet';
import { PetBubble } from '../components/pet/PetBubble';
import { PetDock } from '../components/pet/PetDock';
import { PetStatusBar } from '../components/pet/PetStatusBar';
import { usePetStore } from '../stores/petStore';
import type { PanelName } from '../types/electron';

const lines = [
  '汪！我是大单，点我互动，右上角可打开面板或退出。',
  '有宠物险、理赔、医院直赔问题，可以随时叫我。',
  '主人工作久了，记得喝水，也记得摸摸大单。'
];

export function PetApp() {
  const { stats, addMood, addFood, addHealth, addPoints, decay } = usePetStore();
  const [bubble, setBubble] = useState(lines[0]);
  const [dockOpen, setDockOpen] = useState(false);
  const [mood, setMood] = useState<'idle' | 'happy' | 'eating' | 'walk' | 'sick' | 'sleep'>('idle');
  const [sickEvent, setSickEvent] = useState(false);
  const dockTimer = useRef<number>();

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 6) return '夜深了，大单小声陪你。';
    if (hour < 12) return '早上好，今天也要元气满满。';
    if (hour < 18) return '下午好，大单正在桌面巡逻。';
    return '晚上好，适合复盘和轻松陪伴。';
  }, []);

  function speak(text: string) {
    setBubble(text);
  }

  function openDock() {
    window.clearTimeout(dockTimer.current);
    setDockOpen(true);
  }

  function closeDockSoon() {
    window.clearTimeout(dockTimer.current);
    dockTimer.current = window.setTimeout(() => setDockOpen(false), 900);
  }

  function touchPet() {
    if (mood === 'sick') {
      speak('呜…大单不太舒服。可以点 Dock 里的理赔，演示药直赔闭环。');
      setDockOpen(true);
      return;
    }
    setMood('happy');
    addMood(6);
    addPoints(2);
    speak('嘿嘿，抚摸成功，心情值 +6，狗粮积分 +2。');
    window.setTimeout(() => setMood('idle'), 1800);
  }

  function runAction(action: string) {
    if (action === 'feed') {
      setMood('eating');
      addFood(16);
      addHealth(2);
      addPoints(10);
      speak('咔嚓咔嚓，狗粮真香！积分 +10。');
      window.setTimeout(() => setMood('idle'), 2200);
      return;
    }

    if (action === 'walk') {
      setMood('walk');
      addMood(10);
      addHealth(5);
      addPoints(15);
      speak('出发遛弯，健康守护中。积分 +15。');
      window.setTimeout(() => setMood('idle'), 2400);
      return;
    }

    if (action === 'poop') {
      addMood(4);
      addPoints(8);
      speak('环境清爽啦，铲屎官辛苦，积分 +8。');
      return;
    }

    if (action === 'soothe') {
      addMood(8);
      speak('大单被安抚好了，可以继续陪你。');
      return;
    }
  }

  function openPanel(panel: PanelName) {
    window.desktopPet?.openPanel(panel);
    if (panel === 'claim') {
      speak('理赔试算已打开：这就是从桌宠事件到保险服务的转化路径。');
    } else if (panel === 'center') {
      speak('保险中心已打开，可以看保单、推荐和附近直赔医院。');
    } else if (panel === 'chat') {
      speak('AI 咨询已打开，我会用条款知识库回答宠物险问题。');
    } else if (panel === 'studio') {
      speak('毛毡工坊已打开，后续可以把真实宠物生成桌宠形象。');
    }
  }

  function hidePet() {
    window.desktopPet?.hidePet();
  }

  function quitApp() {
    window.desktopPet?.quitApp();
  }

  useEffect(() => {
    speak(greeting);
  }, [greeting]);

  useEffect(() => {
    const timers = [
      window.setTimeout(() => speak('续保提醒：豆豆的保单还有 28 天到期，大单会提前帮主人守着。'), 9000),
      window.setTimeout(() => speak('天气提醒：今天紫外线强，建议傍晚再带毛孩子遛弯。'), 17000),
      window.setTimeout(() => {
        setSickEvent(true);
        setMood('sick');
        addHealth(-48);
        speak('模拟事件：大单突然肠胃不舒服。点理赔试算，演示从陪伴到保险服务。');
        setDockOpen(true);
      }, 28000)
    ];

    const decayTimer = window.setInterval(() => decay(), 12000);

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.clearInterval(decayTimer);
      window.clearTimeout(dockTimer.current);
    };
  }, [addHealth, decay, greeting]);

  return (
    <main
      className="pet-window"
      onMouseEnter={openDock}
      onMouseLeave={closeDockSoon}
    >
      <section className="pet-card group">
        <div className="pet-topbar no-drag">
          <button className="pet-mini-button pet-mini-primary" onClick={() => openPanel('home')} title="打开业务中心">
            面板
          </button>
          <button className="pet-mini-button" onClick={hidePet} title="隐藏到菜单栏">
            隐藏
          </button>
          <button className="pet-mini-button pet-mini-danger" onClick={quitApp} title="退出大单智能桌宠">
            退出
          </button>
        </div>
        <PetStatusBar stats={stats} />
        <PetBubble text={bubble || greeting} />
        <button className="pet-hit-area no-drag" onClick={touchPet} aria-label="抚摸大单">
          <DadanPet mood={mood} />
        </button>
        <PetDock open={dockOpen} sick={sickEvent} onAction={runAction} onOpenPanel={openPanel} />
      </section>
    </main>
  );
}
