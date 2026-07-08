"""轻量知识检索：不建向量库，按章节 + 关键词打分选出与问题最相关的条款片段注入 LLM。"""
import re, pathlib

DATA = pathlib.Path(__file__).resolve().parent / "data"

def _load():
    p = DATA / "knowledge.md"
    return p.read_text(encoding="utf-8") if p.exists() else ""

_RAW = _load()

# 按 "## 【标题】" 切成章节
def _split_sections(md: str):
    secs = []
    cur_title, cur_buf = "总则", []
    for line in md.splitlines():
        m = re.match(r"^##\s*【?(.+?)】?\s*$", line)
        if m:
            if cur_buf:
                secs.append((cur_title, "\n".join(cur_buf).strip()))
            cur_title, cur_buf = m.group(1), []
        else:
            cur_buf.append(line)
    if cur_buf:
        secs.append((cur_title, "\n".join(cur_buf).strip()))
    # 再把过长章节按段落切成 ~800 字的块，保留标题
    chunks = []
    for title, body in secs:
        if not body:
            continue
        paras, buf, size = body.split("\n"), [], 0
        for para in paras:
            buf.append(para); size += len(para)
            if size >= 800:
                chunks.append((title, "\n".join(buf))); buf, size = [], 0
        if buf:
            chunks.append((title, "\n".join(buf)))
    return chunks

_CHUNKS = _split_sections(_RAW)

# 领域关键词，增强召回
_BOOST = ["药直赔", "直赔", "免赔", "保额", "限额", "等待期", "责任免除", "免除", "续保",
          "报销", "比例", "健康告知", "投保", "理赔", "门诊", "住院", "疫苗", "绝育", "年龄"]

def retrieve(query: str, k: int = 5, max_chars: int = 7000) -> str:
    """返回拼好的、可直接注入 system 的条款片段（带来源标题）。"""
    if not _CHUNKS:
        return ""
    q = query or ""
    terms = set(re.findall(r"[一-龥A-Za-z0-9]{2,}", q)) | {t for t in _BOOST if t in q}
    scored = []
    for i, (title, body) in enumerate(_CHUNKS):
        score = sum(body.count(t) for t in terms) + sum(2 for t in _BOOST if t in q and t in body)
        if title in q:
            score += 3
        scored.append((score, i, title, body))
    scored.sort(key=lambda x: (-x[0], x[1]))
    picked, out, total = [s for s in scored if s[0] > 0][:k], [], 0
    if not picked:  # 无命中给基础章节兜底
        picked = [s for s in scored if any(key in s[2] for key in ("责任描述", "责任免除", "投保须知"))][:k]
    for _, _, title, body in picked:
        seg = f"【来源：{title}】\n{body}"
        if total + len(seg) > max_chars:
            seg = seg[: max_chars - total]
        out.append(seg); total += len(seg)
        if total >= max_chars:
            break
    return "\n\n".join(out)

def stats():
    return {"loaded": bool(_RAW), "chars": len(_RAW), "chunks": len(_CHUNKS)}
