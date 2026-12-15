"""Convert the Blender renders in scene/out/ to the WebP files the site serves.

Run: python3 scene/export_web.py   (needs Pillow)
- pano-seat-NN.jpg  -> public/panoramas/seat-NN.webp   (4096x2048, loaded by the 360° viewer)
- view-seat-05.jpg  -> src/assets/photos/room-seat-05.webp (fallback without WebGL)
"""
import pathlib

from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
SITE = HERE.parent
PANORAMAS = SITE / "public" / "panoramas"


def main() -> None:
    PANORAMAS.mkdir(parents=True, exist_ok=True)
    for source in sorted((HERE / "out").glob("pano-seat-*.jpg")):
        target = PANORAMAS / source.name.replace("pano-", "").replace(".jpg", ".webp")
        Image.open(source).convert("RGB").save(target, "WEBP", quality=80, method=6)
        print(f"{target.relative_to(SITE)}  {target.stat().st_size // 1024} KB")
    view = HERE / "out" / "view-seat-05.jpg"
    if view.exists():
        target = SITE / "src" / "assets" / "photos" / "room-seat-05.webp"
        Image.open(view).convert("RGB").save(target, "WEBP", quality=85, method=6)
        print(f"{target.relative_to(SITE)}  {target.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
