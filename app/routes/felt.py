from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import JSONResponse
from .. import llm

router = APIRouter()

FELT_PROMPT = (
    "A hyperrealistic 3D needle-felted wool art style pet portrait. "
    "Cute slightly-exaggerated proportions, big round glass-bead eyes, felted nose, "
    "visible individual wool fibers and needle-punched texture. "
    "The pet sits in a warm cozy miniature diorama room with soft natural studio lighting "
    "and a shallow depth-of-field bokeh background. "
    "The pet wears a black felt collar with a small round blue metal tag reading '{name}'. "
    "{desc} Square 1:1, high quality."
)


@router.post("/api/felt")
async def felt(file: UploadFile = File(None), pet_name: str = Form("大单"),
               desc: str = Form("")):
    # 说明：当前网关 /v1/images/generations 为文生图。若上传了照片，用其描述增强 prompt；
    #      待网关开放 images/edits（参考图）后可切换为真正的照片风格迁移。
    d = f"Keep the breed and fur color: {desc}." if desc else \
        "A fluffy white West Highland Terrier puppy."
    prompt = FELT_PROMPT.format(name=pet_name, desc=d)
    try:
        img = await llm.generate_image(prompt)
    except Exception as e:  # noqa
        return JSONResponse(status_code=502, content={"error": f"生图失败：{e}"})
    return {"success": True, "pet_name": pet_name, **img}
