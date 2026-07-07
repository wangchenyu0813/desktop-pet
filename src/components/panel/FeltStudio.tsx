import { useState } from 'react';
import { FELT_PET_PROMPT, generateFeltPetImage } from '../../services/imageGenerateService';
import { GlassPanel } from '../common/GlassPanel';

export function FeltStudio() {
  const [sourceUrl, setSourceUrl] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [applied, setApplied] = useState(false);

  async function handleFile(file: File) {
    setSourceUrl(URL.createObjectURL(file));
    setResultUrl('');
    setApplied(false);
    setLoading(true);
    const result = await generateFeltPetImage(file, FELT_PET_PROMPT);
    setResultUrl(result.imageUrl);
    setLoading(false);
  }

  return (
    <div>
      <PanelTitle eyebrow="FELT PET STUDIO" title="毛毡形象工坊" desc="上传爱宠照片，AI 提取品种、毛色、神态，生成专属毛毡桌宠。正式版继续生成多姿态素材与动作视频。" />
      <GlassPanel className="mt-6">
        <div className="mb-5 grid gap-2 text-sm text-muted">
          {['上传爱宠照片', 'AI 提取特征（品种 · 毛色 · 神态）', '毛毡风格化生成 → 设为桌宠，长期陪伴'].map((step, index) => (
            <div className="flex items-center gap-2" key={step}>
              <span className="grid h-5 w-5 place-items-center rounded-full bg-blue-50 text-xs font-bold text-petblue">{index + 1}</span>
              <span>{step}</span>
            </div>
          ))}
        </div>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-blue-200 bg-blue-50/60 p-8 text-center transition hover:bg-blue-50">
          <span className="text-4xl">📷</span>
          <span className="mt-3 font-semibold">上传宠物照片</span>
          <span className="mt-1 text-sm text-muted">支持 jpg / png / webp</span>
          <input className="hidden" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => event.target.files?.[0] && handleFile(event.target.files[0])} />
        </label>
        <div className="mt-6 grid grid-cols-2 gap-4">
          <Preview title="原图预览" image={sourceUrl} empty="等待上传" />
          <Preview title="毛毡结果" image={resultUrl} empty={loading ? '生成中...' : '等待生成'} loading={loading} />
        </div>
        {loading && (
          <div className="mt-5 grid gap-2 rounded-2xl bg-blue-50 p-4 text-sm text-petblue">
            <span>⏳ 提取宠物特征...</span>
            <span>⏳ 构建毛毡质感...</span>
            <span>⏳ 渲染治愈形象...</span>
          </div>
        )}
        {resultUrl && (
          <button className="primary-button mt-5 w-full" onClick={() => setApplied(true)}>
            🐾 设为我的桌宠
          </button>
        )}
        {applied && <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">专属毛毡桌宠已上岗。正式版将继续生成多姿态素材和动作视频。</div>}
        <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-xs leading-6 text-slate-600">
          <b className="text-ink">生成提示词：</b>
          {FELT_PET_PROMPT}
        </div>
      </GlassPanel>
    </div>
  );
}

function Preview({ title, image, empty, loading }: { title: string; image: string; empty: string; loading?: boolean }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-4 py-3 text-sm font-semibold">{title}</div>
      <div className="grid aspect-[4/3] place-items-center bg-slate-50">
        {image ? <img className="h-full w-full object-cover" src={image} alt={title} /> : <span className={loading ? 'animate-softPulse text-petblue' : 'text-muted'}>{empty}</span>}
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
