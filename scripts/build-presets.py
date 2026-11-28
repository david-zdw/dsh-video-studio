"""Build the video-studio visual preset thumbnails.

Reference stills under ``scripts/preset-sources`` are local demo material:
style/color/composition/rhythm stills are curated from LibTV's official preset
galleries and reference stills supplied by the user, and lighting stills come
from Open Storyboard Canvas (MIT). They are used only as illustrative
thumbnails for this personal demo; see README.md and THIRD_PARTY_NOTICES.md for
attribution and replacement notes.
"""
from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / "scripts" / "preset-sources"
OUT = ROOT / "public" / "presets"
SIZE = (480, 270)
SOURCE_EXTS = (".webp", ".png", ".jpg", ".jpeg", ".gif")


def find_source(stem: str) -> Path:
    """Return the first matching source file for a normalized preset stem."""
    for ext in SOURCE_EXTS:
        candidate = SOURCES / f"{stem}{ext}"
        if candidate.exists():
            return candidate
    raise FileNotFoundError(f"Preset source not found: {stem}")

STYLE_MAP = {
    "gufeng-xianxia": "style-gufeng-xianxia",
    "wuxia-jianghu": "style-wuxia-jianghu",
    "xinzhongshi": "style-xinzhongshi",
    "minguo": "style-minguo",
    "gangfeng": "style-gangfeng",
    "niandai": "style-niandai",
    "dushi": "style-dushi",
    "minsu": "style-minsu",
    "gaomeigan": "style-gaomeigan",
    "wasteland": "style-mori-wasteland",
    "3d-guoman": "style-3d-guoman",
    "2d-guofeng": "style-2d-guofeng",
    "guofeng-meishu": "style-guofeng-meishu",
    "clay": "style-clay",
}

COLOR_FILES = [
    "dark-green", "cool-blue", "moon-blue", "warm-gold", "desert-orange",
    "dark-red-night", "pink-purple-dusk", "warm-sand", "mono-light", "red-gold",
    "retro-red-green", "hazy-neon", "macaron", "red-blue-dream", "blue-purple-gold",
    "candy", "orange-teal", "midnight-teal",
]

COMPOSITION_NAMES = [
    "thirds", "center", "diagonal", "cross", "l-shape", "s-curve",
    "circle", "pyramid", "radial", "golden-spiral", "frame", "horizon",
]

RHYTHM_MAP = {
    "one-take": "rhythm-one-take",
    "smooth": "rhythm-smooth",
    "multi-angle": "rhythm-multi-angle",
    "montage": "rhythm-montage",
    "speed-ramp": "rhythm-speed-ramp",
    "frame-drag": "rhythm-frame-drag",
    "shot-reverse": "rhythm-shot-reverse",
    "accelerate": "rhythm-accelerate",
    "cross-cut": "rhythm-cross-cut",
}

# Open Storyboard Canvas lighting stills (MIT). Kept as light-*.webp sources so
# the preset build stays self-contained and reproducible.
LIGHTING_MAP = {
    "blue-backlight": "light-blue-backlight",
    "cyberpunk": "light-cyberpunk",
    "golden-hour": "light-golden-hour",
    "mysterious": "light-mysterious",
    "nolan-grey": "light-nolan-grey",
    "overexposed": "light-overexposed",
    "rembrandt": "light-rembrandt",
    "sunset": "light-sunset",
}


def cover(image: Image.Image, size: tuple[int, int] = SIZE) -> Image.Image:
    """Crop to the target ratio with a slight upward bias for portrait subjects."""
    image = image.convert("RGB")
    target = size[0] / size[1]
    width, height = image.size
    if width / height > target:
        crop_width = int(height * target)
        left = (width - crop_width) // 2
        image = image.crop((left, 0, left + crop_width, height))
    else:
        crop_height = int(width / target)
        top = int((height - crop_height) * 0.38)
        image = image.crop((0, top, width, top + crop_height))
    return image.resize(size, Image.Resampling.LANCZOS)


def save_static(source: Path, target: Path, quality: int = 88) -> None:
    cover(Image.open(source)).save(target, "WEBP", quality=quality, method=6)


def save_rhythm(source: Path, target: Path) -> None:
    """Keep rhythm GIFs animated; limit frames so the modal stays lightweight."""
    image = Image.open(source)
    if getattr(image, "n_frames", 1) <= 1:
        save_static(source, target, 88)
        return
    step = max(1, image.n_frames // 30)
    frames = []
    durations = []
    for index in range(0, image.n_frames, step):
        image.seek(index)
        frames.append(cover(image.copy()))
        durations.append(max(40, int(image.info.get("duration", 80))))
    frames[0].save(
        target,
        "WEBP",
        save_all=True,
        append_images=frames[1:],
        duration=durations,
        loop=0,
        quality=78,
        method=4,
    )


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*.webp"):
        old.unlink()
    for name, source in STYLE_MAP.items():
        save_static(find_source(source), OUT / f"style-{name}.webp")
    for name in COLOR_FILES:
        save_static(find_source(f"color-{name}"), OUT / f"color-{name}.webp")
    for name in COMPOSITION_NAMES:
        save_static(find_source(f"composition-{name}"), OUT / f"composition-{name}.webp", 90)
    for name, source in RHYTHM_MAP.items():
        save_rhythm(find_source(source), OUT / f"rhythm-{name}.webp")
    for name, source in LIGHTING_MAP.items():
        save_static(find_source(source), OUT / f"lighting-{name}.webp", 90)
    print(f"Built {len(list(OUT.glob('*.webp')))} preset thumbnails in {OUT}")


if __name__ == "__main__":
    main()
