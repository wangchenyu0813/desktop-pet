#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""一次性预处理：把京东药直赔条款 docx 抽成 knowledge.md，医院 xlsx 抽成 hospitals.json。
   产物随后端镜像打包，运行时读取，不依赖开发机本地路径。"""
import json, pathlib, sys
from docx import Document
import openpyxl

# 知识源目录（构建时指定，默认指向素材文件夹）
SRC = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(
    "/sessions/vibrant-exciting-mayer/mnt/桌宠/宠物险药直赔2026版")
OUT = pathlib.Path(__file__).resolve().parent.parent / "app" / "data"
OUT.mkdir(parents=True, exist_ok=True)

def docx_text(p: pathlib.Path) -> str:
    doc = Document(str(p))
    parts = []
    for para in doc.paragraphs:
        t = para.text.strip()
        if t: parts.append(t)
    for tbl in doc.tables:
        for row in tbl.rows:
            cells = [c.text.strip() for c in row.cells]
            if any(cells): parts.append(" | ".join(cells))
    return "\n".join(parts)

# ---- 1) 条款 → knowledge.md ----
docs = sorted((SRC / "归档" / "京东保·宠物医疗险 （药直赔版）-商险").glob("*.docx"))
md = ["# 京东保·宠物医疗险（药直赔版）· 条款知识库\n",
      "> 供大单智能桌宠咨询 Agent 检索解读。仅据本条款回答，关键数字标注文档来源；投保跳转持牌页面。\n"]
for d in docs:
    title = d.stem
    md.append(f"\n## 【{title}】\n")
    md.append(docx_text(d))
kb_path = OUT / "knowledge.md"
kb_path.write_text("\n".join(md), encoding="utf-8")

# ---- 2) 医院白名单 → hospitals.json ----
wb = openpyxl.load_workbook(SRC / "药直赔医院list.xlsx", read_only=True)
ws = wb.active
rows = ws.iter_rows(values_only=True)
header = next(rows)
hospitals = []
for r in rows:
    if not r or not r[0]: break
    hospitals.append({"name": str(r[0]).strip(),
                      "province": (str(r[1]).strip() if len(r) > 1 and r[1] else "")})
hosp_path = OUT / "hospitals.json"
hosp_path.write_text(json.dumps(hospitals, ensure_ascii=False), encoding="utf-8")

print(f"knowledge.md: {kb_path.stat().st_size} bytes, {len(docs)} 篇条款")
print(f"hospitals.json: {len(hospitals)} 家直赔医院")
