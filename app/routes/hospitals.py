import json, pathlib
import httpx
from fastapi import APIRouter
from .. import config

router = APIRouter()

_DATA = pathlib.Path(__file__).resolve().parent.parent / "data" / "hospitals.json"
_WHITELIST = json.loads(_DATA.read_text(encoding="utf-8")) if _DATA.exists() else []
_NAMES = {h["name"] for h in _WHITELIST}


def _is_direct_claim(name: str) -> bool:
    if name in _NAMES:
        return True
    # 名称包含匹配（高德返回名可能带分店后缀差异）
    return any(name and (name in n or n in name) for n in _NAMES)


@router.get("/api/hospitals")
async def hospitals(keyword: str = "宠物医院", province: str = "",
                    lng: float = None, lat: float = None):
    # 有高德 Key 且带经纬度 → 周边真实 POI + 直赔标注
    if config.AMAP_KEY and lng is not None and lat is not None:
        url = "https://restapi.amap.com/v5/place/around"
        params = {"key": config.AMAP_KEY, "location": f"{lng},{lat}",
                  "keywords": keyword, "types": "090100", "radius": 5000, "page_size": 20}
        try:
            async with httpx.AsyncClient(timeout=15) as cli:
                r = await cli.get(url, params=params)
                pois = r.json().get("pois", [])
            out = [{
                "name": p.get("name"), "address": p.get("address"),
                "distance": p.get("distance"), "tel": p.get("tel"),
                "direct_claim": _is_direct_claim(p.get("name", "")),
            } for p in pois]
            return {"source": "amap", "hospitals": out}
        except Exception as e:  # noqa
            return {"source": "amap_error", "error": str(e), "hospitals": []}
    # 无高德 → 返回白名单（可按省份筛）
    lst = _WHITELIST
    if province:
        lst = [h for h in lst if province in (h.get("province") or "")]
    return {"source": "whitelist", "count": len(lst),
            "hospitals": [{**h, "direct_claim": True} for h in lst[:50]]}
