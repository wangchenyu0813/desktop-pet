import os
from dotenv import load_dotenv

load_dotenv()

GW_BASE = os.getenv("GW_BASE", "http://llm-gw.jd.local").rstrip("/")
API_KEY = os.getenv("API_KEY", "")

CHAT_ANTHROPIC_URL = GW_BASE + os.getenv("CHAT_ANTHROPIC_PATH", "/anthropic/v1/messages")
CHAT_OPENAI_URL = GW_BASE + os.getenv("CHAT_OPENAI_PATH", "/v1/chat/completions")
IMAGE_URL = GW_BASE + os.getenv("IMAGE_PATH", "/v1/images/generations")

MODEL_CHAT = os.getenv("MODEL_CHAT", "Claude-Opus-4.8-joybuilder")
MODEL_CHAT_FALLBACK = os.getenv("MODEL_CHAT_FALLBACK", "GPT-5.5-joybuilder")
MODEL_VISION = os.getenv("MODEL_VISION", "Doubao-Seed-2.0-pro-joybuilder")
MODEL_IMAGE = os.getenv("MODEL_IMAGE", "GPT-image-2-joybuilder")

AMAP_KEY = os.getenv("AMAP_KEY", "")
PORT = int(os.getenv("PORT", "8000"))
ALLOW_ORIGINS = os.getenv("ALLOW_ORIGINS", "*").split(",")

# 京东保·药直赔投保跳转（持牌页面，携带专属参数）
JD_BUY_URL = ("https://bao.tjjt360.com/insurance/jmiProduct/p-pro?extSkuId=10214435813636"
              "&merchantNo=1018120002&pid=2053509122&resourcePlace=aipetagent")

# 合规硬约束（写进 system prompt）
COMPLIANCE = (
    "你是「大单」，京东保宠物险的桌面 AI 守护助手，也是用户毛孩子的贴心陪伴。"
    "回答宠物养护问题要专业、温暖、口语化。回答保险问题必须严格遵守以下合规约束：\n"
    "1. 只依据下方【条款知识】回答，不得编造条款、保额、费率、比例等数字；\n"
    "2. 引用关键数字（保额/免赔/比例/等待期）时，注明来源文档名；\n"
    "3. 每次涉及产品推荐都要附一句：『以上仅供参考，具体以保司官方条款为准』；\n"
    "4. 应用内不发生交易，投保一律引导跳转持牌页面；\n"
    "5. 健康建议提醒：异常症状请及时就医。\n"
    "语言简洁，重点用 **加粗**，不要长篇大论。"
)
