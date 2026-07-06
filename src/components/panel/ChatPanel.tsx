import { GlassPanel } from '../common/GlassPanel';

const messages = [
  ['大单', '汪！我是大单，可以回答宠物险险种、条款、理赔、药直赔和附近医院问题。'],
  ['用户', '3 岁金毛有过敏史，适合买什么宠物险？'],
  ['大单', '建议优先关注覆盖皮肤病/过敏相关疾病、支持药直赔、等待期较短的医疗险。投保前已确诊疾病通常除外，需要如实健康告知。']
];

export function ChatPanel() {
  return (
    <div>
      <PanelTitle eyebrow="AI CONSULTANT" title="宠物险 AI 咨询" desc="当前为 mock RAG 演示，后续接入保司条款知识库和用户画像。" />
      <GlassPanel className="mt-6">
        <div className="space-y-4">
          {messages.map(([name, text]) => (
            <div className={name === '用户' ? 'ml-auto max-w-[72%]' : 'max-w-[78%]'} key={text}>
              <div className={name === '用户' ? 'chat-me' : 'chat-ai'}>
                <b>{name}</b>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex gap-3">
          <input className="input" placeholder="问问大单：险种、理赔、医院、续保..." />
          <button className="primary-button">发送</button>
        </div>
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
