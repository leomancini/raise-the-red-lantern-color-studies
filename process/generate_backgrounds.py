#!/usr/bin/env python3
"""Generate the color study backgrounds with Gemini's image model ("Nano Banana").

Usage:  python3 process/generate_backgrounds.py [red blue amber ...]   (key in GEMINI_API_KEY or .env)
        NANO_BANANA_MODEL=<model id> overrides the automatic model pick.

Each background is a new image; a film still is sent only as a colour/lighting reference.
"""
import base64, json, os, sys, urllib.request, urllib.error
from pathlib import Path

HERE = Path(__file__).resolve().parent
# reference frames are kept outside this repo; point REFERENCE_STILLS at the folder that holds them
STILLS = Path(os.environ.get("REFERENCE_STILLS", HERE.parent.parent / "raise-the-red-lantern-scenes" / "stills"))
API = "https://generativelanguage.googleapis.com/v1beta"
# the key comes from the environment, or from a .env file in the repo root (which git ignores)
ENV = HERE.parent / ".env"
if ENV.exists():
    for line in ENV.read_text().splitlines():
        if "=" in line and not line.lstrip().startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"\''))
KEY = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")

COMMON = (
    " Use the attached frame only as a reference for palette, light and mood; compose a new image,"
    " do not copy it. Cinematic, symmetrical, painterly film grain, wide 16:9. Calm middle of the"
    " frame so large text can sit on top. No text, no lettering, no watermark, no recognisable faces."
)
JOBS = {
    "red": ("scene_43.png",
            "A traditional northern Chinese courtyard room at night glowing with rows of huge red silk"
            " lanterns, saturated vermilion and cinnabar light, deep brown-black shadows, warm orange"
            " highlights on carved wooden lattice." + COMMON),
    "blue": ("scene_42.png",
             "A high overhead view between two sweeping snow-covered tiled roofs of a Chinese courtyard"
             " mansion at blue winter dusk, everything in deep indigo and cyan, one doorway and two"
             " lattice windows burning orange-red, light spilling across the snow." + COMMON),
    "amber": ("scene_08.png",
              "Layered grey-tiled rooftops and tall brick walls of a Shanxi courtyard compound in hazy"
              " golden late-afternoon light, ochre and amber sky, dusty air, long soft shadows, a single"
              " tiny red lantern in the distance." + COMMON),
    "white": ("scene_38.png",
              "A snow-covered inner courtyard of a northern Chinese mansion seen from high above in flat"
              " white winter daylight, pale grey brick walls, thick snow on the tiled eaves, a few small"
              " red silk lanterns lying in the snow as the only colour. Full-bleed, no borders or bars." + COMMON),
    "grey": ("scene_14.png",
             "The grey brick facade of a traditional Shanxi courtyard house in soft overcast daylight,"
             " carved lattice windows, worn stone steps, muted slate and ash tones, one unlit red lantern"
             " hanging beside the doorway. Full-bleed, no borders or bars." + COMMON),
    "black": ("scene_28.png",
              "A long, empty, dark hall inside a Chinese courtyard mansion at night, near-black shadows,"
              " a row of arched alcoves catching faint light, one small doorway glowing warm red-orange at"
              " the far end. Full-bleed, no borders or bars." + COMMON),
    "gold": ("scene_07.png",
             "The ornate gilded timber gate-tower of a Shanxi courtyard mansion seen from below, carved"
             " brackets and painted beams glowing gold in low sun, dark triangular roof eaves framing it,"
             " one small red lantern on the balcony. No people. Full-bleed, no borders or bars." + COMMON),
    "purple": ("scene_20.png",
               "A violet silk opera costume with a pale fur collar hanging on a wooden stand in a dark"
               " room, painted opera masks dimly visible on the wall behind, deep black shadows, violet"
               " and plum tones. No people. Full-bleed, no borders or bars." + COMMON),
    "umber": ("scene_12.png",
              "A dim ancestral hall inside an old Shanxi courtyard mansion: dark sandalwood panelling,"
              " a low altar table with a bronze incense burner and a thin thread of smoke rising, a"
              " string of wooden prayer beads, tall shadowy scroll frames on the wall with nothing"
              " legible on them, deep umber, walnut and tobacco browns with faint dull-gold edges, one"
              " small red lantern hanging unlit at one side. No people. Full-bleed, no borders or bars." + COMMON),
    "jade": ("scene_25.png",
             "A quiet bedchamber in a traditional Chinese courtyard house in cool soft daylight, all in"
             " pale celadon and jade green: sheer green silk bed curtains, a celadon porcelain vase, a"
             " small jade Buddha figure on a carved dressing table beside a round mirror and a pair of"
             " scissors, grey-green walls, one small red lantern glowing in a corner. No people."
             " Full-bleed, no borders or bars." + COMMON),
    "rose": ("scene_31.png",
             "A pale rose paper lattice window in a traditional Chinese room in soft diffuse daylight,"
             " geometric wooden lattice, blush pink and dusty rose tones, the soft shadow of a hanging"
             " lantern falling on the paper. No people. Full-bleed, no borders or bars." + COMMON),
}


def call(url, body=None):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body else None,
                                 headers={"x-goog-api-key": KEY, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"API error {e.code}: {e.read().decode()[:600]}")


def pick_model():
    if os.environ.get("NANO_BANANA_MODEL"):
        return os.environ["NANO_BANANA_MODEL"]
    names = [m["name"].split("/")[-1] for m in call(f"{API}/models?pageSize=1000").get("models", [])
             if "generateContent" in m.get("supportedGenerationMethods", [])]
    image = sorted(n for n in names if "image" in n and n.startswith("gemini"))
    if not image:
        sys.exit("No Gemini image model available to this key. Models seen: " + ", ".join(names))
    print("Image models available:", ", ".join(image))
    # Nano Banana is the "flash-image" line; skip the lite and preview variants when a full one exists
    full = [n for n in image if n.endswith("flash-image")]
    return (full or image)[-1]  # highest version sorts last


def main():
    if not KEY:
        sys.exit("Set GEMINI_API_KEY first.")
    model = pick_model()
    print("Using", model)
    for name in (sys.argv[1:] or JOBS):
        still, prompt = JOBS[name]
        ref = base64.b64encode((STILLS / still).read_bytes()).decode()
        res = call(f"{API}/models/{model}:generateContent", {
            "contents": [{"parts": [{"text": prompt},
                                    {"inline_data": {"mime_type": "image/png", "data": ref}}]}],
            "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "16:9"}},
        })
        parts = res.get("candidates", [{}])[0].get("content", {}).get("parts", [])
        data = next((p["inlineData"]["data"] for p in parts if "inlineData" in p), None)
        if not data:
            sys.exit(f"{name}: no image returned: {json.dumps(res)[:600]}")
        out = HERE.parent / "source" / f"bg-{name}.png"   # full-size original; run compress.sh next
        out.write_bytes(base64.b64decode(data))
        print("wrote", out)


if __name__ == "__main__":
    main()
