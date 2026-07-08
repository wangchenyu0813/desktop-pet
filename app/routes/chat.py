import json
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from .. import llm, config
from ..knowledge import retrieve

router = APIRouter()


class ChatReq(BaseModel):
    messages: list  # [{"role":"user"/"assistant","content":"..."}]


@router.post("/api/chat")
async def chat(req: ChatReq):
    # 取最后一条用户消息做轻量检索
    user_last = ""
    for m in reversed(req.messages):
        if m.get("role") == "user":
            user_last = m.get("content", "")
            break
    kb = retrieve(user_last)
    system = (config.COMPLIANCE +
              "\n\n【条款知识（仅据此回答保险问题）】\n" + kb +
              f"\n\n【投保跳转链接（持牌页面）】{config.JD_BUY_URL}")

    async def gen():
        got = False
        try:
            async for tok in llm.chat_stream(system, req.messages, max_tokens=1024):
                if tok:
                    got = True
                    yield f"data: {json.dumps({'t': tok}, ensure_ascii=False)}\n\n"
        except Exception as e:  # noqa
            yield f"data: {json.dumps({'error': str(e)}, ensure_ascii=False)}\n\n"
        if not got:
            yield f"data: {json.dumps({'error': 'no_output'}, ensure_ascii=False)}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(gen(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
