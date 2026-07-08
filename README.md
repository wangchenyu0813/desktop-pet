# 大单智能桌宠 · AI 后端（dadan-server）

FastAPI 对接 **JoyBuilder 模型网关**（京东内网 `llm-gw.jd.local`），提供咨询/OCR/医院/生图接口。
知识库采用**轻量检索 + LLM 解读**（无向量库）：把京东药直赔条款按章节切块，按问题关键词选相关片段注入 Claude 解读。

## 接口

| 接口 | 方法 | 模型 | 说明 |
|---|---|---|---|
| `/api/chat` | POST(SSE) | Claude-Opus-4.8（兜底 GPT-5.5） | 咨询流式；条款检索注入 + 合规约束 |
| `/api/policy/ocr` | POST(multipart) | Doubao-Seed-2.0-pro | 保单截图 → 结构化 JSON |
| `/api/hospitals` | GET | 高德(可选) | 周边宠物医院 + 834 家直赔白名单标注 |
| `/api/felt` | POST(multipart) | GPT-image-2 | 毛毡形象生成 |
| `/health` `/api/config` | GET | — | 健康检查 / 客户端配置 |

`/api/chat` 请求体：`{"messages":[{"role":"user","content":"猫3岁药直赔怎么赔"}]}`；返回 SSE：`data:{"t":"片段"}` … `data:[DONE]`。

## 本地运行

```bash
pip install -r requirements.txt
python scripts/build_knowledge.py /path/to/宠物险药直赔2026版   # 生成 app/data/knowledge.md + hospitals.json
uvicorn app.main:app --reload --port 8000
curl http://localhost:8000/health
```

> ⚠️ 模型调用需在**京东内网**（能访问 `llm-gw.jd.local`）。非内网环境 `/health`、`/api/hospitals(白名单)` 可用，但 `/api/chat` 等会连接失败。

## Docker 部署

```bash
python scripts/build_knowledge.py /path/to/宠物险药直赔2026版   # 先生成 data
docker compose up -d --build
```

容器需能路由到内网网关：用 `network_mode: host` 或在 compose 里 `extra_hosts` 指定 `llm-gw.jd.local` 的内网 IP（见 docker-compose.yml 注释）。

## 配置

密钥与端点在 `.env`（已 gitignore）。模型标识、网关地址均可改。合规约束写死在 `app/config.py` 的 `COMPLIANCE`。
