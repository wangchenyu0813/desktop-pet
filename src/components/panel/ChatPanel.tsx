import { useMemo, useState } from 'react';
import { GlassPanel } from '../common/GlassPanel';

type Message =
  | { id: number; role: 'ai' | 'me'; text: string; source?: string }
  | { id: number; role: 'gift'; icon: string; title: string; sub: string }
  | { id: number; role: 'compare'; upgraded: boolean };

type Option = {
  label: string;
  next: () => void;
};

const JD_BUY_URL = 'https://bao.tjjt360.com/insurance/jmiProduct/p-pro?extSkuId=10214435813636&merchantNo=1018120002&pid=2053509122&resourcePlace=aipetagent';

const chips = ['今天上班好累…', '好想我家毛孩子', '帮我做疫苗计划', '狗狗软便怎么办？', '多久驱虫一次？', '帮我推荐宠物险', '附近好评宠物医院'];

const knowledge = [
  {
    keys: ['疫苗'],
    text:
      '💉 一句话：**幼犬核心苗 3 针 + 狂犬 1 针，成年后每年加强 1 次**\n\n🔔 豆豆的狂犬疫苗 **32 天后到期**，常去的瑞鹏国贸店就能打，到时我提醒你。\n---more---\n• 6-8 周龄起打第 1 针，每 3-4 周一针，共 3 针\n• 3 月龄后打狂犬\n• 疫苗齐全是多数医疗险的投保前提，但接种本身不报销\n• 接种后 2-3 天注意观察精神状态',
    source: 'WSAVA 疫苗指南 · 豆豆健康档案'
  },
  {
    keys: ['驱虫'],
    text:
      '🪱 一句话：**体外每月 1 次，体内每 3 个月 1 次**\n\n🔔 豆豆的体外驱虫 **本周到期（7-10）**，周末遛弯回来滴上正好。\n---more---\n• 幼犬幼猫 6 周龄即可首驱\n• 夏季跳蚤蜱虫高发，体外千万别断\n• 心丝虫预防每月 1 次，南方地区尤其重要\n• 体内驱虫下次：8-20',
    source: '宠物医师协会驱虫共识 · 豆豆健康档案'
  },
  {
    keys: ['软便', '拉肚子', '腹泻', '呕吐'],
    text:
      '💩 别急，先自查三件事：**换粮了吗 / 偷吃了吗 / 受惊了吗**。\n\n⚠️ 但出现 **便血、呕吐+精神差、持续超 48 小时**，马上就医。\n---more---\n• 换粮引起：换回旧粮，7 日换粮法重新过渡\n• 偷吃人食/骨头：禁食 12 小时观察，水不断\n• 应激：安静休息即可\n• 豆豆有鸡肉过敏史，检查最近零食成分',
    source: '小动物内科临床指南（仅供参考，异常请就医）'
  },
  {
    keys: ['洗澡', '美容', '洗护'],
    text:
      '🛁 一句话：**狗狗 7-15 天一次，猫咪 1-3 个月一次**，过频伤皮肤。\n\n📋 豆豆上次洗澡 6-28，**这周末正合适**，常去的宠物家会员卡还剩 6 次。\n---more---\n• 幼宠疫苗未打齐前别水洗，可用干洗粉\n• 洗后彻底吹干，尤其耳朵和腋下\n• 守护中心 → 美容洗护，可直接预约常去门店',
    source: '豆豆洗护记录 · 宠物家会员信息'
  },
  {
    keys: ['绝育'],
    text:
      '✂️ 一句话：**公 6-12 月龄，母首次发情前后**，具体听医生评估。\n\n核心收益：显著降低生殖系统疾病风险。\n---more---\n• 费用参考：公猫 300-800，母猫/犬 800-2500\n• 术后代谢下降，注意控制体重\n• 绝育属非疾病治疗，医疗险通常不报销',
    source: '小动物外科共识'
  },
  {
    keys: ['换粮', '挑食', '喂什么'],
    text:
      '🍚 一句话：**七日换粮法**，新粮比例每两天加 25%，第 7 天完全换新。\n\n⚠️ 豆豆有**鸡肉蛋白过敏史**，选粮避开鸡肉成分。\n---more---\n• D1-2：新粮 25%\n• D3-4：50%\n• D5-6：75%\n• D7：100%\n• 期间盯便便，软便就退回上一档多过渡两天',
    source: '豆豆健康档案'
  },
  {
    keys: ['药直赔', '直赔'],
    text:
      '💊 一句话：**直赔医院看病，药品费 100% 直付，不用垫钱不用交发票**。\n\n全国 **835 家**直赔医院，你常去的瑞鹏国贸店就在清单里。\n---more---\n• 直赔医院：直赔药品 100%，非直赔药品 70%\n• 定点医院：药品 70%\n• 非定点：20%\n• 传统报销要垫付、交材料、等打款，直赔省掉这几步',
    source: '京东保·宠物医疗险（药直赔版）迭代方案'
  },
  {
    keys: ['等待期'],
    text:
      '⏳ 一句话：**意外 10 天 / 一般疾病 30 天 / 结石肿瘤口腔 60 天**。\n\n最重要的一条：**连续投保不重算等待期**，尽量别断保。\n---more---\n• 投保前或等待期内已患疾病通常不赔\n• 幼宠满 60 天即可投保\n• 断保后重投，等待期重新计算',
    source: '京东保·宠物医疗险条款'
  },
  {
    keys: ['不赔', '免除', '免责'],
    text:
      '📋 记住四大类常见不赔：\n\n❌ **先天/遗传性疾病**\n❌ **投保前已有的伤病**\n❌ 牙科病、髌骨脱位\n❌ 美容、疫苗、体检、绝育等非疾病项目\n---more---\n买前重点看「责任免除」和「健康告知」，如实告知可以避免后续拒赔纠纷。',
    source: '京东保·宠物医疗险责任免除'
  },
  {
    keys: ['医院'],
    text:
      '🏥 帮你整理好了：**瑞鹏宠物医院（国贸店）**，480m，24h 急诊，可药直赔。\n\n守护中心里已经标注常去医院、直赔医院和定点医院。',
    source: '高德地图 POI · 就诊记录 · 直赔医院白名单比对'
  },
  {
    keys: ['蚂蚁', '支付宝', '众安'],
    text:
      '🐜 一句话：蚂蚁保（众安承保）**档位多、门槛低**，169/399/769 元/年三档。\n\n主要差异：京东保 **0 免赔 + 药品直付**；蚂蚁保 **门诊 200 元起赔**、定点报销 70%。\n---more---\n两家都是大平台，核心选择标准是：你常去的医院在哪家的网络里。',
    source: '蚂蚁保公开产品页 · 京东保迭代方案横向对比'
  }
];

const emotionRules = [
  {
    test: /累|加班|下不了班|好忙|卷|搬砖/,
    icon: '🌹',
    title: '大单送你一朵玫瑰',
    sub: '谢谢你这么努力，还回来陪我',
    replies: [
      '抱抱主人。**你已经很棒了**，没做完的事明天再收拾它。现在深呼吸 3 秒，摸摸我，充电 5 分钟再出发。',
      '辛苦值 +100，心疼值 +10000。**工资是老板的，快乐是自己的**。来，把肩膀借给我蹭蹭。'
    ]
  },
  {
    test: /老板|同事|领导|甲方|开会|骂|批评|背锅/,
    icon: '🌹',
    title: '大单送你一朵玫瑰',
    sub: '在我这儿，你永远是第一名',
    replies: ['谁欺负我主人了，大单帮你汪汪两声出气。**情绪是真的，但它会过去**。他们不懂你，我懂。']
  },
  {
    test: /难过|想哭|哭了|心情不好|emo|沮丧|崩溃|委屈|焦虑|压力/,
    icon: '💗',
    title: '大单把心贴给你',
    sub: '不用马上好起来，我陪你慢慢来',
    replies: ['过来，把头靠在我毛茸茸的背上。**不用马上好起来，我陪你慢慢来**。你难过的时候，我尾巴都翘不起来了。']
  },
  {
    test: /想(你|它|他|她|狗|猫|大单|豆豆)|想我家|好想/,
    icon: '💗',
    title: '大单把爪印盖在你心上',
    sub: '我们的思念是双向的',
    replies: ['我也在想你呀，**每一分钟都在**。想念不苦，因为知道你会回来。今晚我留门口第一个位置给你。']
  },
  {
    test: /开心|升职|加薪|发工资|好消息|搞定了|通过了|中了/,
    icon: '🎉',
    title: '大单撒花庆祝',
    sub: '你的好消息就是我的鸡腿',
    replies: ['哇！尾巴要摇出残影了。**主人的好消息就是我的狗粮加鸡腿**。今晚必须庆祝。']
  }
];

let messageId = 0;

function nextId() {
  messageId += 1;
  return messageId;
}

function pick<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

export function ChatPanel() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: nextId(),
      role: 'ai',
      text:
        '汪！我是大单，豆豆的 AI 守护助手。\n**健康、养护、医疗、保障**，毛孩子的事都能问我。\n\n🔔 本周提醒：**体外驱虫到期**、狂犬疫苗 32 天后到期。\n---more---\n• 我管着豆豆的健康档案\n• 疫苗驱虫、软便呕吐、洗澡美容、换粮挑食、保险对比都能问\n• 到期事项会提前提醒你'
    }
  ]);
  const [options, setOptions] = useState<Option[]>([]);
  const [rec, setRec] = useState<{ species?: 'dog' | 'cat'; age?: 'young' | 'adult' | 'senior'; budget?: 'low' | 'high' }>({});

  const quickActions = useMemo(() => chips, []);

  function push(...items: Message[]) {
    setMessages((current) => [...current, ...items]);
  }

  function askRecommend() {
    push({ id: nextId(), role: 'ai', text: '好嘞！大单帮你按需求挑。先告诉我毛孩子的情况。' });
    setOptions([
      { label: '🐶 狗狗', next: () => recStep({ species: 'dog' }) },
      { label: '🐱 猫咪', next: () => recStep({ species: 'cat' }) }
    ]);
  }

  function recStep(next: Partial<typeof rec>) {
    const merged = { ...rec, ...next };
    setRec(merged);
    setOptions([]);

    if (!merged.age) {
      push({ id: nextId(), role: 'ai', text: '年龄段是？' });
      setOptions([
        { label: '幼年（<1岁）', next: () => recStep({ age: 'young' }) },
        { label: '壮年（1-7岁）', next: () => recStep({ age: 'adult' }) },
        { label: '老年（7-10岁）', next: () => recStep({ age: 'senior' }) }
      ]);
      return;
    }

    if (!merged.budget) {
      push({ id: nextId(), role: 'ai', text: '预算取向？' });
      setOptions([
        { label: '性价比优先', next: () => recStep({ budget: 'low' }) },
        { label: '保障全面优先', next: () => recStep({ budget: 'high' }) }
      ]);
      return;
    }

    const upgraded = merged.budget === 'high' || merged.age === 'senior';
    const reasons = [
      merged.species === 'cat' ? '猫咪常见泌尿结石，越早投保越好' : '狗狗肠胃炎/皮肤病高发，医疗险实用性高',
      upgraded ? '升级版 8 万累计限额 + 2000/次诊疗更抗风险' : '基础版 5 万限额 + 0 免赔，日常看病够用'
    ];
    push(
      {
        id: nextId(),
        role: 'ai',
        text: `推荐：京东保·宠物医疗险（药直赔版）· ${upgraded ? '升级版' : '基础版'}\n\n理由：\n• ${reasons.join('\n• ')}`,
        source: '京东保·宠物医疗险（药直赔版）迭代方案'
      },
      { id: nextId(), role: 'compare', upgraded }
    );
  }

  function reply(question: string) {
    if (!question.trim()) return;
    setOptions([]);
    setInput('');
    push({ id: nextId(), role: 'me', text: question });

    if (question.includes('推荐') && (question.includes('险') || question.includes('保'))) {
      window.setTimeout(askRecommend, 260);
      return;
    }

    const emotion = emotionRules.find((rule) => rule.test.test(question));
    if (emotion) {
      window.setTimeout(() => {
        push({ id: nextId(), role: 'ai', text: pick(emotion.replies) }, { id: nextId(), role: 'gift', icon: emotion.icon, title: emotion.title, sub: emotion.sub });
      }, 380);
      return;
    }

    const hit = knowledge.find((item) => item.keys.some((key) => question.includes(key)));
    window.setTimeout(() => {
      if (hit) {
        push({ id: nextId(), role: 'ai', text: hit.text, source: hit.source });
      } else {
        push({
          id: nextId(),
          role: 'ai',
          text: '这个问题大单记下了。**Demo 预置了常见问答**：疫苗、驱虫、软便、洗澡、美容、绝育、换粮、药直赔、等待期、免责、保险对比。正式版会接入宠物医疗知识库 + 20+ 家保司条款 RAG。'
        });
      }
    }, 420);
  }

  return (
    <div>
      <PanelTitle eyebrow="AI GUARDIAN" title="宠物 AI 守护助手" desc="健康、养护、医疗、保障全生命周期陪伴。当前为 v6 Demo mock，正式版接入宠物医疗知识库和保司条款 RAG。" />
      <GlassPanel className="mt-6">
        <div className="max-h-[430px] space-y-4 overflow-y-auto pr-2">
          {messages.map((message) => (
            <MessageView key={message.id} message={message} />
          ))}
          {options.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {options.map((option) => (
                <button className="rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-petblue transition hover:-translate-y-0.5 hover:bg-blue-100" key={option.label} onClick={option.next}>
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {quickActions.map((chip) => (
            <button className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-muted transition hover:border-blue-200 hover:text-petblue" key={chip} onClick={() => reply(chip)}>
              {chip}
            </button>
          ))}
        </div>
        <div className="mt-4 flex gap-3">
          <input className="input" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && reply(input)} placeholder="毛孩子的任何问题都可以问大单：健康、饮食、行为、保障..." />
          <button className="primary-button" onClick={() => reply(input)}>
            发送
          </button>
        </div>
        <p className="mt-3 text-center text-[11px] leading-5 text-muted">健康建议仅供参考，异常症状请及时就医；保险信息以各保司官方条款为准，投保跳转持牌机构页面。</p>
      </GlassPanel>
    </div>
  );
}

function MessageView({ message }: { message: Message }) {
  if (message.role === 'gift') {
    return (
      <div className="max-w-[78%] rounded-2xl border border-rose-100 bg-rose-50 p-4 text-center shadow-soft">
        <div className="text-4xl">{message.icon}</div>
        <div className="mt-2 font-bold text-rose-500">{message.title}</div>
        <div className="mt-1 text-xs text-rose-400">{message.sub}</div>
      </div>
    );
  }

  if (message.role === 'compare') {
    return <CompareCard upgraded={message.upgraded} />;
  }

  return (
    <div className={message.role === 'me' ? 'ml-auto max-w-[72%]' : 'max-w-[82%]'}>
      <div className={message.role === 'me' ? 'chat-me' : 'chat-ai'}>
        <b>{message.role === 'me' ? '我' : '大单'}</b>
        <RichText text={message.text} />
        {message.source && <span className="mt-2 block border-t border-dashed border-slate-200 pt-2 text-[11px] text-muted">📚 来源：{message.source}</span>}
      </div>
    </div>
  );
}

function RichText({ text }: { text: string }) {
  const [main, more] = text.split('---more---');
  return (
    <div className="whitespace-pre-wrap">
      <Marked text={main.trim()} />
      {more && (
        <details className="mt-2 text-muted">
          <summary className="cursor-pointer text-xs font-semibold text-petblue">展开更多</summary>
          <Marked text={more.trim()} />
        </details>
      )}
    </div>
  );
}

function Marked({ text }: { text: string }) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith('**') && part.endsWith('**') ? (
          <strong className="rounded bg-amber-100/70 px-1 text-ink" key={`${part}-${index}`}>
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        )
      )}
    </>
  );
}

function CompareCard({ upgraded }: { upgraded: boolean }) {
  return (
    <div className="max-w-[96%] rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 shadow-soft">
      <b>📊 市面主流宠物医疗险 · 中立对比</b>
      <table className="mt-3 w-full border-collapse text-center text-[11px]">
        <thead>
          <tr className="bg-amber-100">
            <th className="border border-amber-200 p-2" />
            <th className="border border-amber-200 p-2">京东保·药直赔版</th>
            <th className="border border-amber-200 p-2">蚂蚁保×众安</th>
            <th className="border border-amber-200 p-2">平安爱宠医保</th>
          </tr>
        </thead>
        <tbody>
          {[
            ['年度限额', '5万-8万', '1万-3万', '1万-4万'],
            ['免赔门槛', '0 免赔', '门诊200元起赔', '视方案'],
            ['报销方式', '直赔药品100%直付', '定点70% / 非定点40%', '定点报销制'],
            ['合作医院', '835家直赔', '定点网络', '定点网络']
          ].map((row) => (
            <tr key={row[0]}>
              {row.map((cell) => (
                <td className="border border-amber-200 p-2" key={cell}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 leading-6">
        大单更建议京东保·药直赔版{upgraded ? '升级版' : '基础版'}：0 免赔 + 常去的瑞鹏国贸店在直赔清单里，看病不用垫钱。如果习惯支付宝、想低门槛，蚂蚁保基础档也可考虑。
      </p>
      <button className="primary-button mt-3 w-full bg-gradient-to-r from-jd to-orange-400" onClick={() => window.open(JD_BUY_URL, '_blank')}>
        投保京东保·药直赔版（持牌页面）
      </button>
      <p className="mt-2 text-center text-[10px] text-amber-700/70">对比信息供参考，以各保司官方条款为准 · 大单不代销，投保均跳转持牌机构</p>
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
