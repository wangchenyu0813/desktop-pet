import { useState } from 'react';
import { FELT_PET_PROMPT, generateFeltPetImage } from '../../services/imageGenerateService';
import { GlassPanel } from '../common/GlassPanel';

export function FeltStudio() {
  const [sourceUrl, setSourceUrl] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleFile(file: File) {
    setSourceUrl(URL.createObjectURL(file));
    setResultUrl('');
    setLoading(true);
    const result = await generateFeltPetImage(file, FELT_PET_PROMPT);
    setResultUrl(result.imageUrl);
    setLoading(false);
  }

  return (
    <div>
      <PanelTitle eyebrow="FELT PET STUDIO" title="毛毡形象工坊" desc="当前先模拟 AI 生成流程，服务方法已独立封装，后续可替换真实生图接口。" />
      <GlassPanel className="mt-6">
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
