import { useEffect, useMemo, useRef, useState } from 'react';
import { DadanPet, type PetMood } from '../components/pet/DadanPet';
import { PetBubble } from '../components/pet/PetBubble';
import { PetDock } from '../components/pet/PetDock';
import { PetStatusBar } from '../components/pet/PetStatusBar';
import { usePetStore } from '../stores/petStore';
import type { PanelName } from '../types/electron';

type MomentKind = 'touch' | 'feed' | 'walk' | 'poop' | 'sleep' | 'egg';
type Moment = {
  key: number;
  kind: MomentKind;
  src: string;
  media: 'image' | 'video';
  egg?: boolean;
};

type FloatingFx = {
  id: number;
  text: string;
  className: string;
  style: React.CSSProperties;
};

const lines = [
  '汪！我是大单，悬停弹出互动坞，点击图标看动作。',
  '健康、养护、医疗、保障，毛孩子的事都可以问我。',
  '多互动能赚狗粮积分，彩蛋进度满了会解锁独家影像。'
];

const momentAssets: Record<Exclude<MomentKind, 'egg'>, { src: string; media: 'image' | 'video'; mood: PetMood; duration: number }> = {
  touch: { src: './assets/motion-touch.mp4', media: 'video', mood: 'happy', duration: 5000 },
  feed: { src: './assets/motion-feed.png', media: 'image', mood: 'eating', duration: 4200 },
  walk: { src: './assets/motion-walk.png', media: 'image', mood: 'walk', duration: 4500 },
  poop: { src: './assets/motion-poop.png', media: 'image', mood: 'scooping', duration: 4000 },
  sleep: { src: './assets/motion-sleep.png', media: 'image', mood: 'sleep', duration: 6500 }
};

const eggVideos = ['./assets/egg-1.mp4', './assets/egg-2.mp4'];
const EGG_EVERY = 5;

function pick<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

export function PetApp() {
  const { stats, addMood, addFood, addHealth, addPoints, decay } = usePetStore();
  const [bubble, setBubble] = useState(lines[0]);
  const [dockOpen, setDockOpen] = useState(false);
  const [mood, setMood] = useState<PetMood>('idle');
  const [moment, setMoment] = useState<Moment | null>(null);
  const [eggCount, setEggCount] = useState(0);
  const [fx, setFx] = useState<FloatingFx[]>([]);
  const [claimHot, setClaimHot] = useState(false);
  const dockTimer = useRef<number>();
  const revertTimer = useRef<number>();
  const momentTimer = useRef<number>();
  const fxSeq = useRef(0);
  const momentSeq = useRef(0);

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

  function setTimedMood(nextMood: PetMood, duration?: number, text?: string) {
    window.clearTimeout(revertTimer.current);
    setMood(nextMood);
    if (text) speak(text);
    if (duration) {
      revertTimer.current = window.setTimeout(() => {
        setMood(stats.health < 35 ? 'sick' : stats.food < 25 ? 'hungry' : 'idle');
        setMoment(null);
      }, duration);
    }
  }

  function addFloating(text: string, className = 'pet-float') {
    const id = fxSeq.current++;
    const item: FloatingFx = {
      id,
      text,
      className,
      style: {
        left: `${42 + Math.random() * 18}%`,
        top: `${36 + Math.random() * 16}%`,
        '--tx': `${Math.random() * 70 - 35}px`,
        '--ty': `${-48 - Math.random() * 40}px`
      } as React.CSSProperties
    };
    setFx((items) => [...items, item]);
    window.setTimeout(() => setFx((items) => items.filter((fxItem) => fxItem.id !== id)), 1500);
  }

  function addPointsFx(points: number) {
    addPoints(points);
    addFloating(`+${points} 🦴`, 'pet-points-fx');
  }

  function showMoment(kind: Exclude<MomentKind, 'egg'>) {
    const asset = momentAssets[kind];
    window.clearTimeout(momentTimer.current);
    setMoment({ key: momentSeq.current++, kind, src: asset.src, media: asset.media });
    momentTimer.current = window.setTimeout(() => setMoment(null), asset.duration);
  }

  function countInteraction() {
    setEggCount((count) => {
      const next = count + 1;
      if (next % EGG_EVERY === 0) {
        window.setTimeout(playEgg, 120);
      } else if (EGG_EVERY - (next % EGG_EVERY) === 1) {
        speak('嘘…再互动 1 次，好像有惊喜要发生。');
      }
      return next;
    });
  }

  function playEgg() {
    const src = pick(eggVideos);
    window.clearTimeout(momentTimer.current);
    setMoment({ key: momentSeq.current++, kind: 'egg', src, media: 'video', egg: true });
    setTimedMood('happy', 5200, '彩蛋解锁！这是大单珍藏的小片段，只给最爱我的主人看。');
    addPointsFx(20);
    Array.from({ length: 14 }).forEach((_, index) => {
      window.setTimeout(() => addFloating(pick(['🎉', '✨', '⭐', '💛']), 'pet-confetti-fx'), index * 45);
    });
    momentTimer.current = window.setTimeout(() => setMoment(null), 5200);
  }

  function touchPet() {
    if (mood === 'sick') {
      speak('呜…大单不太舒服，先看看理赔试算吧。');
      setClaimHot(true);
      openPanel('claim');
      return;
    }
    if (mood === 'sleep') {
      setTimedMood('idle', undefined, '唔…被摸醒了，主人好。');
      setMoment(null);
      return;
    }
    addMood(6);
    addPointsFx(2);
    setTimedMood('happy', momentAssets.touch.duration, pick(['嘿嘿，最喜欢主人的抚摸。', '汪！心情值 +6。', '蹭蹭，今天也要元气满满。']));
    showMoment('touch');
    countInteraction();
  }

  function runAction(action: string) {
    if (action === 'touch') {
      touchPet();
      return;
    }

    if (action === 'feed') {
      addFood(18);
      addHealth(3);
      addPointsFx(10);
      setTimedMood('eating', momentAssets.feed.duration, '咔嚓咔嚓，狗粮真香！积分 +10。');
      showMoment('feed');
      countInteraction();
      return;
    }

    if (action === 'walk') {
      addMood(12);
      addHealth(5);
      addPointsFx(15);
      setTimedMood('walk', momentAssets.walk.duration, '出发遛弯咯，运动使大单健康！积分 +15。');
      showMoment('walk');
      countInteraction();
      return;
    }

    if (action === 'poop') {
      addMood(5);
      addPointsFx(8);
      setTimedMood('scooping', momentAssets.poop.duration, '铲屎官辛苦啦！干净整洁大单最棒！积分 +8。');
      showMoment('poop');
      countInteraction();
      return;
    }

    if (action === 'sleep') {
      setTimedMood('sleep', momentAssets.sleep.duration, '呼噜…呼噜…大单睡个小觉。');
      showMoment('sleep');
      countInteraction();
    }
  }

  function openPanel(panel: PanelName) {
    window.desktopPet?.openPanel(panel);
    if (panel === 'claim') {
      speak('理赔试算已打开：演示从桌宠事件到药直赔服务。');
    } else if (panel === 'center') {
      speak('守护中心已打开：健康档案、保单、医院、洗护、积分都在这里。');
    } else if (panel === 'chat') {
      speak('AI 守护助手已打开：健康、养护、医疗、保障都能问。');
    } else if (panel === 'studio') {
      speak('毛毡工坊已打开：后续可生成专属桌宠形象和动作素材。');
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
      window.setTimeout(() => speak('天气播报：今天晴 32°C，傍晚再带毛孩子遛弯哦。'), 8000),
      window.setTimeout(() => speak('喝水提醒：工作 1 小时了，起来喝杯水，顺便摸摸大单。'), 22000),
      window.setTimeout(() => {
        setTimedMood('happy', 3500, '和主人在一起的每一天，大单都想好好守护。');
        window.setTimeout(() => {
          openPanel('chat');
          speak('我翻了翻豆豆的档案：体外驱虫本周到期，狂犬疫苗 32 天后到期。');
        }, 2400);
      }, 40000)
    ];

    const idleShow = window.setInterval(() => {
      if (mood !== 'idle') return;
      const show = pick([
        { kind: 'walk' as const, text: '大单自己出来遛个弯，巡逻桌面中。' },
        { kind: 'feed' as const, text: '偷偷加个餐，嘿嘿。' },
        { kind: 'sleep' as const, text: '有点困了，眯一会儿。' },
        { kind: 'poop' as const, text: '自己收拾一下小窝，干净整洁。' }
      ]);
      const asset = momentAssets[show.kind];
      setTimedMood(asset.mood, asset.duration, show.text);
      showMoment(show.kind);
    }, 30000);

    const decayTimer = window.setInterval(() => {
      decay();
      if (stats.food < 25 && mood === 'idle') {
        setTimedMood('hungry', undefined, '肚子咕咕叫了，主人喂点狗粮嘛。');
      }
    }, 12000);

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.clearInterval(idleShow);
      window.clearInterval(decayTimer);
      window.clearTimeout(dockTimer.current);
      window.clearTimeout(revertTimer.current);
      window.clearTimeout(momentTimer.current);
    };
  }, [decay, greeting, mood, stats.food]);

  const eggProgress = eggCount % EGG_EVERY;

  return (
    <main className="pet-window" onMouseEnter={openDock} onMouseLeave={closeDockSoon}>
      <section className="pet-card group">
        <div className="pet-topbar no-drag">
          <button className="pet-mini-button pet-mini-primary" onClick={() => openPanel('center')} title="打开守护中心">
            守护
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
        <div className="pet-actor">
          <button className={`pet-hit-area no-drag ${moment ? 'pet-sprite-hidden' : ''}`} onClick={touchPet} aria-label="抚摸大单">
            <DadanPet mood={mood} />
          </button>
          {moment && (
            <div className={`pet-moment no-drag ${moment.egg ? 'pet-moment-egg' : ''}`}>
              {moment.egg && <div className="pet-egg-banner">彩蛋解锁！大单独家影像</div>}
              {moment.media === 'video' ? (
                <video key={moment.key} src={moment.src} autoPlay muted playsInline className="h-full w-full object-cover" />
              ) : (
                <img src={moment.src} alt="大单互动动作" className="h-full w-full object-cover" />
              )}
            </div>
          )}
          {eggProgress > 0 && <div className="pet-egg-progress no-drag">🥚 彩蛋 {eggProgress}/{EGG_EVERY}</div>}
          {claimHot && <div className="pet-claim-hot no-drag">🚑 点理赔看药直赔闭环</div>}
          {fx.map((item) => (
            <span className={item.className} key={item.id} style={item.style}>
              {item.text}
            </span>
          ))}
        </div>
        <PetDock open={dockOpen} sick={claimHot} onAction={runAction} onOpenPanel={openPanel} />
      </section>
    </main>
  );
}
