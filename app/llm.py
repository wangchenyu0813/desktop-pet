"""JoyBuilder 网关客户端：Claude(Anthropic 协议) 流式咨询、OpenAI 协议兜底/视觉、图片生成。"""
import json
import httpx
from . import config

_TIMEOUT = httpx.Timeout(120.0, connect=10.0)


async def chat_stream(system: str, messages: list, max_tokens: int = 1024):
    """优先 Claude-Opus(Anthropic SSE)，失败自动回退 GPT-5.5(OpenAI SSE)。逐段产出文本 token。"""
    try:
        async for tok in _anthropic_stream(system, messages, max_tokens):
            yield tok
        return
    except Exception as e:  # noqa
        yield ""  # 占位，进入兜底
    async for tok in _openai_stream(system, messages, max_tokens):
        yield tok


async def _anthropic_stream(system, messages, max_tokens):
    payload = {
        "model": config.MODEL_CHAT,
        "system": system,
        "messages": messages,
        "max_tokens": max_tokens,
        "stream": True,
    }
    headers = {
        "Authorization": f"Bearer {config.API_KEY}",
        "Content-Type": "application/json",
        "anthropic-version": "2023-06-01",
    }
    async with httpx.AsyncClient(timeout=_TIMEOUT) as cli:
        async with cli.stream("POST", config.CHAT_ANTHROPIC_URL, json=payload, headers=headers) as r:
            r.raise_for_status()
            async for line in r.aiter_lines():
                if not line or not line.startswith("data:"):
                    continue
                data = line[5:].strip()
                if data in ("", "[DONE]"):
                    continue
                try:
                    ev = json.loads(data)
                except Exception:
                    continue
                if ev.get("type") == "content_block_delta":
                    delta = ev.get("delta", {})
                    if delta.get("type") in ("text_delta", None) and delta.get("text"):
                        yield delta["text"]


async def _openai_stream(system, messages, max_tokens, model=None):
    msgs = [{"role": "system", "content": system}] + messages
    payload = {"model": model or config.MODEL_CHAT_FALLBACK, "messages": msgs,
               "max_tokens": max_tokens, "stream": True}
    headers = {"Authorization": f"Bearer {config.API_KEY}", "Content-Type": "application/json"}
    async with httpx.AsyncClient(timeout=_TIMEOUT) as cli:
        async with cli.stream("POST", config.CHAT_OPENAI_URL, json=payload, headers=headers) as r:
            r.raise_for_status()
            async for line in r.aiter_lines():
                if not line or not line.startswith("data:"):
                    continue
                data = line[5:].strip()
                if data in ("", "[DONE]"):
                    continue
                try:
                    ev = json.loads(data)
                    tok = ev["choices"][0]["delta"].get("content")
                    if tok:
                        yield tok
                except Exception:
                    continue


async def vision_extract(image_data_url: str, prompt: str) -> str:
    """Doubao 图片理解：保单截图 → 文本/JSON。返回模型文本。"""
    payload = {
        "model": config.MODEL_VISION,
        "messages": [{
            "role": "user",
            "content": [
                {"type": "image_url", "image_url": {"url": image_data_url}},
                {"type": "text", "text": prompt},
            ],
        }],
        "max_tokens": 1024,
    }
    headers = {"Authorization": f"Bearer {config.API_KEY}", "Content-Type": "application/json"}
    async with httpx.AsyncClient(timeout=_TIMEOUT) as cli:
        r = await cli.post(config.CHAT_OPENAI_URL, json=payload, headers=headers)
        r.raise_for_status()
        return r.json()["choices"][0]["message"]["content"]


async def generate_image(prompt: str, size: str = "1024x1024") -> dict:
    """GPT-image-2 文生图。返回 {url|b64}。"""
    payload = {"model": config.MODEL_IMAGE, "prompt": prompt, "size": size, "n": 1}
    headers = {"Authorization": f"Bearer {config.API_KEY}", "Content-Type": "application/json"}
    async with httpx.AsyncClient(timeout=_TIMEOUT) as cli:
        r = await cli.post(config.IMAGE_URL, json=payload, headers=headers)
        r.raise_for_status()
        d = r.json()
        item = (d.get("data") or [{}])[0]
        return {"url": item.get("url"), "b64": item.get("b64_json")}
