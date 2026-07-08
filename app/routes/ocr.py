import base64, json, re
from fastapi import APIRouter, UploadFile, File
from fastapi.responses import JSONResponse
from .. import llm

router = APIRouter()

_PROMPT = (
    "这是一张宠物保险保单截图。请提取以下字段并**只输出 JSON**（无多余文字）：\n"
    "{\"insurer\":保险公司,\"product\":产品名称,\"plan\":版本/计划,"
    "\"pet_name\":宠物名,\"pet_type\":犬/猫,\"breed\":品种,\"age\":年龄,"
    "\"amount\":保额/累计限额,\"premium\":保费,\"deductible\":免赔额,"
    "\"period\":保障期限,\"policy_no\":保单号}\n"
    "识别不到的字段填空字符串。"
)


@router.post("/api/policy/ocr")
async def policy_ocr(file: UploadFile = File(...)):
    raw = await file.read()
    mime = file.content_type or "image/jpeg"
    data_url = f"data:{mime};base64," + base64.b64encode(raw).decode()
    try:
        text = await llm.vision_extract(data_url, _PROMPT)
    except Exception as e:  # noqa
        return JSONResponse(status_code=502, content={"error": f"OCR 调用失败：{e}"})
    m = re.search(r"\{.*\}", text, re.S)
    try:
        data = json.loads(m.group(0)) if m else {"raw": text}
    except Exception:
        data = {"raw": text}
    return {"success": True, "policy": data}
