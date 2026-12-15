"""Download the CC0 textures and models from Poly Haven used by the counter scene.

Run: python3 scene/fetch_assets.py   (files go to scene/assets/, which git ignores)
"""
import json
import pathlib
import urllib.request

ROOT = pathlib.Path(__file__).parent / "assets"
UA = {"User-Agent": "sora-to-tsuchi-scene/1.0"}
TEXTURES = ["ash_veneer", "clay_plaster", "black_painted_planks", "concrete_floor_worn_001"]
MODELS = ["ceramic_pot", "ceramic_vase_02", "ceramic_vase_03", "carved_wooden_plate", "bar_chair_round_01"]
MAPS = {"Diffuse": "diff", "nor_gl": "nor", "Rough": "rough"}


def get(url: str) -> bytes:
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as response:
        return response.read()


def save(url: str, target: pathlib.Path) -> None:
    if target.exists():
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(get(url))
    print("saved", target.relative_to(ROOT))


for asset in TEXTURES:
    files = json.loads(get(f"https://api.polyhaven.com/files/{asset}"))
    for key, short in MAPS.items():
        entry = files[key]["2k"]["jpg"]
        save(entry["url"], ROOT / "textures" / asset / f"{short}.jpg")

for asset in MODELS:
    gltf = json.loads(get(f"https://api.polyhaven.com/files/{asset}"))["gltf"]["1k"]["gltf"]
    folder = ROOT / "models" / asset
    save(gltf["url"], folder / pathlib.Path(gltf["url"]).name)
    for rel, info in gltf.get("include", {}).items():
        save(info["url"], folder / rel)
