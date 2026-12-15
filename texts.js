// Inside a gallery card, the card says how big 1rem is, so a small card is a miniature of the
// page rather than a cramped phone layout (see measure() in gallery.js).
try {
  const rem = frameElement && frameElement.dataset.rem;
  if (rem) {
    document.documentElement.style.fontSize = rem;
    document.documentElement.style.webkitTextSizeAdjust = "100%";   // iPhones must not enlarge the small text
  }
} catch {}

// Text sets for the color study pages. Everything here comes from the film itself: its characters,
// setting, chapters, credits and awards. The short English lines describe things that happen or are
// seen in the film, phrased a little poetically; names, credits and awards are plain fact. No dialogue
// is quoted.
// Press → / space to step forward, ← to step back. ?t=1 in the URL opens a set directly.
// Each set: "top" and "bottom" are small static lines, placed item by item on a coarse grid wherever
// the picture behind them reads best (top items lean upwards, bottom items downwards); "big" is the
// marquee (Chinese then English, alternating).
const NOFADE = new URLSearchParams(location.search).has("nofade");

// ?fullscreen (used by the gallery's full-screen button): the first click or key press in the
// new tab takes the page truly full screen — browsers only allow that after a user gesture.
if (new URLSearchParams(location.search).has("fullscreen")) {
  const go = () => document.documentElement.requestFullscreen?.().catch(() => {});
  addEventListener("pointerdown", go, { once: true });
  addEventListener("keydown", go, { once: true });
}

const TEXTS = {
  red: [
    { // the fourth mistress
      top: ["Summer", "夏", "The house of Chen", "Shanxi", "1920s"],
      big: ["四太太", "Fourth mistress", "颂莲", "Songlian", "红灯笼", "Red lanterns"],
      bottom: ["Lanterns bloom at the chosen door", "Small hammers on the soles", "A bridal room hung in red"],
    },
    { // the household
      top: ["大太太", "二太太", "三太太", "四太太", "丫鬟"],
      big: ["毓如", "Yuru", "卓云", "Zhuoyun", "梅珊", "Meishan", "颂莲", "Songlian", "雁儿", "Yan'er"],
      bottom: ["First mistress", "Second mistress", "Third mistress", "Fourth mistress", "The maid"],
    },
    { // cast
      top: ["Starring", "颂莲 Songlian", "梅珊 Meishan", "卓云 Zhuoyun", "毓如 Yuru", "雁儿 Yan'er"],
      big: ["巩俐", "Gong Li", "何赛飞", "He Saifei", "曹翠芬", "Cao Cuifen", "金淑媛", "Jin Shuyuan", "孔琳", "Kong Lin", "马精武", "Ma Jingwu"],
      bottom: ["Fourth mistress", "Third mistress", "Second mistress", "First mistress", "The maid", "The master"],
    },
  ],
  blue: [
    { // the third mistress
      top: ["Winter", "冬", "Snow asleep on the roofs", "The locked room above"],
      big: ["三太太", "Third mistress", "梅珊", "Meishan", "京剧", "Peking opera"],
      bottom: ["Once an opera singer", "A song before sunrise", "Lanterns veiled in black"],
    },
    { // the film's chapters
      top: ["Summer to summer", "A year with no spring", "One walled house"],
      big: ["夏", "Summer", "秋", "Autumn", "冬", "Winter", "第二年夏", "The next summer"],
      bottom: ["Shanxi", "1920s", "张艺谋", "1991"],
    },
    { // crew
      top: ["Directed by", "Cinematography", "Music", "Editing", "Art direction"],
      big: ["张艺谋", "Zhang Yimou", "赵非", "Zhao Fei", "赵季平", "Zhao Jiping", "杜媛", "Du Yuan", "曹久平", "Cao Jiuping"],
      bottom: ["导演", "摄影", "音乐", "剪辑", "美术"],
    },
  ],
  amber: [
    { // the second mistress, the compound
      top: ["Autumn", "秋", "乔家大院", "Qiao Family Compound", "Qixian, Shanxi"],
      big: ["陈家大院", "The Chen compound", "四座院落", "Four courtyards", "屋顶", "The rooftops"],
      bottom: ["Four houses, one master", "Grey brick under tiled eaves", "Her father's flute, burned"],
    },
    { // awards
      top: ["48th Venice Film Festival", "Academy Award nominee", "Best Foreign Language Film"],
      big: ["银狮奖", "Silver Lion", "威尼斯", "Venice", "一九九一", "1991"],
      bottom: ["BAFTA", "Best Film Not in the English Language"],
    },
    { // source and producers
      top: ["From the novel by", "Wives and Concubines", "Screenplay", "Producer", "Executive producer"],
      big: ["苏童", "Su Tong", "妻妾成群", "Wives and Concubines", "倪震", "Ni Zhen", "邱复生", "Chiu Fu-sheng", "侯孝贤", "Hou Hsiao-hsien"],
      bottom: ["原著", "小说", "编剧", "制片", "监制"],
    },
  ],
  white: [
    { // the maid
      top: ["Winter", "冬", "Snow fills the courtyard", "Kneeling through the night"],
      big: ["丫鬟", "The maid", "雁儿", "Yan'er", "雪", "Snow"],
      bottom: ["Lanterns lit in secret", "Red paper burning on snow", "A servant's dream of red"],
    },
    { // the maid's secret
      top: ["A maid who wished to be a mistress", "Found out"],
      big: ["私点灯笼", "Lanterns lit in secret", "规矩", "The rule", "跪", "Kneeling"],
      bottom: ["She would not say sorry", "Carried out through the snow"],
    },
    { // presented by
      top: ["Presented by", "In association with", "1991"],
      big: ["年代国际", "ERA International", "中国电影合作制片公司", "China Film Co-Production Corporation"],
      bottom: ["Hong Kong", "China", "Taiwan"],
    },
  ],
  grey: [
    { // the master
      top: ["The master", "老爷", "A face we never clearly see"],
      big: ["老爷", "The master", "陈佐千", "Chen Zuoqian", "马精武", "Ma Jingwu"],
      bottom: ["Custom older than memory", "Four courtyards, four doors", "Grey brick, high walls"],
    },
    { // the household
      top: ["The household", "规矩", "Customs"],
      big: ["管家", "The housekeeper", "陈百顺", "Chen Baishun", "高医生", "Doctor Gao"],
      bottom: ["Light the lanterns", "The chosen wife orders supper", "Hammers ring through the house"],
    },
    { // where it was filmed
      top: ["Filmed at", "A merchant family's compound", "North China"],
      big: ["乔家大院", "Qiao Family Compound", "祁县", "Qixian", "山西", "Shanxi"],
      bottom: ["Courtyards within courtyards", "Walkways above the roofs", "Walls too high to see over"],
    },
  ],
  black: [
    { // night
      top: ["Night", "夜", "The locked room on the roof", "A door no one opens"],
      big: ["封灯", "Lanterns veiled", "楼顶", "The rooftop", "夜", "Night"],
      bottom: ["Black cloth over every lantern", "A flute in the dark", "A gramophone sings to an empty room"],
    },
    { // sound
      top: ["Music", "Peking opera chorus", "Percussion"],
      big: ["赵季平", "Zhao Jiping", "音乐", "Music", "京剧", "Peking opera"],
      bottom: ["The rattle of foot hammers", "Gongs between the seasons", "A voice on the roof at dawn"],
    },
    { // the next summer
      top: ["第二年夏", "The next summer", "A new bride at the gate"],
      big: ["五太太", "Fifth mistress", "第二年夏", "The next summer", "四院", "The fourth house"],
      bottom: ["The lanterns are lit again", "She paces her own courtyard", "Braided like a schoolgirl still"],
    },
  ],
  gold: [
    { // the old house
      top: ["Autumn", "秋", "Carved and gilded beams", "The gate tower"],
      big: ["规矩", "Customs", "祖宗", "The ancestors", "府上", "The household"],
      bottom: ["Custom handed down", "The ancestors watch from the wall", "One table, four wives"],
    },
    { // how it was photographed
      top: ["Photographed by", "A still and patient camera", "Seen from the rooftops"],
      big: ["摄影", "Cinematography", "赵非", "Zhao Fei", "杨轮", "Yang Lun"],
      bottom: ["Symmetry", "Distance", "Red against grey"],
    },
    { // the film
      top: ["A film by Zhang Yimou", "Mandarin", "Shanxi"],
      big: ["一九九一", "1991", "普通话", "Mandarin", "山西", "Shanxi"],
      bottom: ["Hong Kong", "China", "Taiwan"],
    },
  ],
  purple: [
    { // the third mistress
      top: ["The third house", "三院", "Opera masks on the walls"],
      big: ["梅珊", "Meishan", "何赛飞", "He Saifei", "名伶", "The opera star"],
      bottom: ["Her voice wakes the house", "Mahjong past midnight", "Doctor Gao"],
    },
    { // the stage
      top: ["Costume", "Mask", "Song"],
      big: ["京剧", "Peking opera", "脸谱", "Painted faces", "戏服", "Stage costume"],
      bottom: ["Sung to the roofs at daybreak", "Her voice still turning on a record"],
    },
    { // the game
      top: ["The third house", "A game for four", "Night"],
      big: ["麻将", "Mahjong", "高医生", "Doctor Gao", "秘密", "A secret"],
      bottom: ["A foot beneath the table", "Seen, then spoken in wine"],
    },
  ],
  umber: [
    { // the first mistress
      top: ["The first house", "大院", "Incense in the hall", "The eldest wife"],
      big: ["大太太", "First mistress", "毓如", "Yuru", "念佛", "Chanting sutras"],
      bottom: ["Prayer beads between her fingers", "First at the family table", "A grown son"],
    },
    { // her son
      top: ["The master's eldest son", "Home for a visit"],
      big: ["飞浦", "Feipu", "笛声", "The sound of a flute", "儿子", "The son"],
      bottom: ["A flute heard from the roof", "A silk pouch, given and returned", "Gone again on business"],
    },
    { // played by
      top: ["Played by", "The senior house"],
      big: ["金淑媛", "Jin Shuyuan", "长房", "The senior house", "香", "Incense"],
      bottom: ["Old before the story begins", "She asks for nothing now"],
    },
  ],
  jade: [
    { // the second mistress
      top: ["The second house", "二院", "A warm welcome"],
      big: ["二太太", "Second mistress", "卓云", "Zhuoyun", "笑脸", "A smiling face"],
      bottom: ["A gift of silk", "A daughter, not a son", "Kind words at the door"],
    },
    { // the haircut
      top: ["The haircut", "A slip of the scissors"],
      big: ["剪刀", "Scissors", "耳朵", "An ear", "头发", "Hair"],
      bottom: ["Cut too close", "Lanterns for the wounded"],
    },
    { // the doll
      top: ["Found in the maid's room", "Stuck with needles"],
      big: ["布偶", "A cloth doll", "针", "Needles", "名字", "A name"],
      bottom: ["Songlian's name in another hand", "The maid could not write"],
    },
  ],
  rose: [
    { // the bride
      top: ["Summer", "夏", "Nineteen", "A university student"],
      big: ["颂莲", "Songlian", "巩俐", "Gong Li", "新娘", "The bride"],
      bottom: ["Two braids and one suitcase", "She walks to her own wedding", "Half a year of university"],
    },
    { // what she brought
      top: ["What she brought", "What was burned"],
      big: ["笛子", "The flute", "父亲", "Her father", "继母", "Her stepmother"],
      bottom: ["All that was left of her father", "A marriage struck like a bargain"],
    },
    { // the deception
      top: ["Autumn", "秋", "The deception", "The discovery"],
      big: ["假孕", "A false pregnancy", "长明灯", "Lanterns lit day and night", "封灯", "Lanterns veiled"],
      bottom: ["The doctor is sent for", "The maid tells what she found"],
    },
  ],
};

(() => {
  const page = location.pathname.split("/").pop().replace(".html", "");
  const tracks = [...document.querySelectorAll(".marquee .track")]; // top, big, bottom
  const sets = TEXTS[page] || [];
  if (!sets.length) return;

  const span = (txt) => {
    const el = document.createElement("span");
    el.textContent = txt.replace(/'/g, "\u2019");
    if (/[\u4e00-\u9fff]/.test(txt) && !/[A-Za-z0-9]/.test(txt)) el.className = "han";
    // "1920s", "48th": the suffix stays lowercase inside all-caps lines
    el.innerHTML = el.innerHTML.replace(/(\d)(s|st|nd|rd|th)\b/g, '$1<i class="lc">$2</i>');
    return el;
  };

  const fill = (track, items, secondsPerChar, min) => {
    if (!secondsPerChar) { // static line: each item once, no scrolling
      track.replaceChildren(...items.map(span));
      return;
    }
    // enough copies to overflow the screen, then doubled so the -50% loop is seamless
    const chars = items.join("").length;
    const reps = Math.max(1, Math.ceil(220 / Math.max(chars, 1)));
    const half = Array.from({ length: reps }, () => items).flat();
    track.replaceChildren(...[...half, ...half].map(span));
    track.style.setProperty("--speed", Math.max(min, chars * reps * secondsPerChar) + "s");
  };

  let i = 0;
  const show = (n) => {
    i = ((n % sets.length) + sets.length) % sets.length;
    // never show the same words twice on screen: skip any small item that repeats the header
    // (colour, season), the marquee, or an earlier small item
    const seen = new Set([...[...document.querySelectorAll(".meta span")].map((el) => el.textContent), ...sets[i].big]
      .map((txt) => txt.trim().toLowerCase()));
    const fresh = (items) => items.filter((txt) => {
      const key = txt.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    fill(tracks[0], fresh(sets[i].top));
    fill(tracks[1], sets[i].big, 1.4, 120);
    fill(tracks[2], fresh(sets[i].bottom));
    history.replaceState(null, "", i ? `?t=${i}` : location.pathname);
    place();
  };

  // ---- placing the small lines on a grid ----
  // Brightness of the picture under a rectangle of the page (the image is drawn "cover", centred).
  const map = (typeof LUMA !== "undefined" && LUMA[page]) || "";
  const accent = (typeof ACCENT !== "undefined" && ACCENT[page]) || "";
  const MW = 128, MH = 72;
  const under = (x, y, w, h) => {
    if (!map) return { mean: 0.5, dev: 0, min: 0.5, max: 0.5, hit: 0 };
    const W = innerWidth, H = innerHeight;
    const scale = Math.max(W / MW, H / MH), ox = (W - MW * scale) / 2, oy = (H - MH * scale) / 2;
    const x0 = Math.max(0, Math.floor((x - ox) / scale)), x1 = Math.min(MW - 1, Math.floor((x + w - ox) / scale));
    const y0 = Math.max(0, Math.floor((y - oy) / scale)), y1 = Math.min(MH - 1, Math.floor((y + h - oy) / scale));
    let n = 0, sum = 0, sq = 0, min = 1, max = 0, hit = 0;
    for (let r = y0; r <= y1; r++) for (let c = x0; c <= x1; c++) {
      const v = parseInt(map[r * MW + c], 16) / 15; n++; sum += v; sq += v * v;
      if (v < min) min = v; if (v > max) max = v;
      if (accent && accent[r * MW + c] === "1") hit++;   // part of the picture's accent colour is under here
    }
    const mean = n ? sum / n : 0.5;
    return { mean, dev: n ? Math.sqrt(Math.max(0, sq / n - mean * mean)) : 0, min: n ? min : 0.5, max: n ? max : 0.5, hit: n ? hit / n : 0 };
  };
  const lightness = (el) => {
    const m = getComputedStyle(el).color.match(/[\d.]+/g) || [255, 255, 255];
    const [r, g, b] = m.map(Number);
    return getComputedStyle(el).color.startsWith("color(") ? 0.2126 * r + 0.7152 * g + 0.0722 * b
                                                           : (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  };

  const hexLightness = (hex) => {
    const n = parseInt(hex.replace("#", ""), 16);
    return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  };
  const COLS = 4, ROWS = 8, MIN_CONTRAST = 0.28;
  function place() {
    const W = innerWidth, H = innerHeight;
    const em = parseFloat(getComputedStyle(document.body).fontSize);
    const pad = parseFloat(getComputedStyle(document.body).paddingTop);
    // capital height, and the empty space above it in a line, measured for this page's own typeface
    const bs = getComputedStyle(document.body);
    const ctx = place.ctx || (place.ctx = document.createElement("canvas").getContext("2d"));
    ctx.font = `${bs.fontWeight} 100px ${bs.fontFamily}`;
    const fm = ctx.measureText("H");
    const cap = fm.actualBoundingBoxAscent / 100 * em;
    const line = parseFloat(bs.lineHeight) || 1.25 * em;
    const above = (line - (fm.fontBoundingBoxAscent + fm.fontBoundingBoxDescent) / 100 * em) / 2
                + fm.fontBoundingBoxAscent / 100 * em - cap;
    const colW = (W - 2 * pad) / COLS;
    const pitch = (H - 2 * pad - cap) / (ROWS - 1);      // first row's capitals touch the top padding, last row's the bottom
    // The marquee band: try it on every grid row and keep the one where the whole width of picture
    // behind it is calmest and contrasts most with its ink (leaning gently towards the middle).
    const big = tracks[1].parentElement;
    const bandH = big.getBoundingClientRect().height;
    const bigLight = lightness(tracks[1].querySelector("span:not(.han)") || big) > 0.5;
    let band = null;
    // a page can pin the band to a row (--marquee-row) when the best-contrast rows would cover the
    // very thing the picture is about, such as the lit doors on blue
    const pinned = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--marquee-row"), 10);
    for (let r = 1; r < ROWS - 1; r++) {
      if (pinned && r !== pinned) continue;
      const y = pad + r * pitch - 0.16 * bandH;          // the letters' tops sit on the row line
      if (y + bandH > H - pad - pitch * 0.6) break;      // keep a row free underneath
      const { mean, dev, hit } = under(0, y + 0.16 * bandH, W, 0.72 * bandH);
      // (and the band stays off the picture's accent colour: the lanterns, the lit doors)
      const score = ((bigLight ? mean : 1 - mean) + 1.5 * dev) * 10 + Math.abs(y + bandH / 2 - H / 2) / H * 4 + hit * 400;
      if (!band || score < band.score) band = { score, y, r };
    }
    if (!band) band = { y: (H - bandH) / 2, r: 3 };
    big.style.top = band.y + "px";
    const top = band.y + 0.1 * bandH - 0.8 * em, bottom = band.y + 0.92 * bandH + 0.5 * em;
    const rows = [];
    for (let r = 0; r < ROWS; r++) {
      const y = pad + r * pitch;
      if (y + cap < top || y > bottom) rows.push({ r, y });
    }
    const taken = [];                                    // {r, x0, x1}
    const gap = 2.6 * em;
    // each group and the row it would like to be near: the header (colour, film title, season) just
    // above the marquee, the top line near the top, the bottom line near the bottom
    const groups = [[document.querySelector(".meta"), Math.max(0, band.r - 1)], [tracks[0], 0], [tracks[2], ROWS - 1]];
    const jobs = [];
    const css = getComputedStyle(document.documentElement);
    const duo = css.getPropertyValue("--ink-on-dark").trim() && css.getPropertyValue("--ink-on-light").trim()
      ? [css.getPropertyValue("--ink-on-dark").trim(), css.getPropertyValue("--ink-on-light").trim()] : null;
    for (const [track, home] of groups)
      for (const el of track.children) {
        el.style.color = "";
        // a page may offer two inks (--ink-on-dark, --ink-on-light); each item then takes whichever
        // suits the patch of picture it lands on. Otherwise the item keeps its one colour.
        const title = el.classList.contains("han") && track.classList.contains("meta");   // keeps its own colour
        const inks = duo && !title ? duo.map((color) => ({ L: hexLightness(color), color }))
                                   : [{ L: lightness(el), color: "" }];
        const box = el.getBoundingClientRect();
        jobs.push({ el, home, w: box.width, h: box.height, tall: el.classList.contains("han") && track.classList.contains("meta"), inks });
      }
    // the film title goes first and may travel anywhere for a clean patch (it is always shown);
    // then long lines, which have the fewest places to go
    jobs.sort((a, b) => (b.tall - a.tall) || (b.w - a.w));
    for (const job of jobs) {
      let best = null;
      for (const strict of [true, false]) {
        for (const { r, y } of rows) {
          const xs = [];
          for (let c = 0; c < COLS; c++) xs.push(pad + c * colW);                  // starting on a column line
          for (let c = 1; c <= COLS; c++) xs.push(pad + c * colW - job.w);         // or ending on one (the last is the right margin)
          for (const x of xs) {
            if (x < pad - 1 || x + job.w > W - pad + 1) continue;
            const clash = taken.some((t) => t.r === r && x < t.x1 + gap && x + job.w > t.x0 - gap);
            if (clash && strict) continue;
            const { mean, dev, min, max } = job.tall ? under(x, y + cap / 2 - job.h / 2, job.w, job.h)
                                                     : under(x, y - 0.3 * em, job.w, cap + 0.6 * em);
            // keep clear of the accent colour, with some air around it
            const near = under(x - 2 * em, y - 2.2 * em, job.w + 4 * em, cap + 4.4 * em).hit > 0;
            // readable = strong contrast with the ink and a calm patch of picture
            for (const ink of job.inks) {
              // judged by the worst part of the patch as much as its average, so a word never
              // straddles a light roof and a dark wall
              // the title is judged by the very worst spot under it and barely cares which row it gets
              const contrast = job.tall ? Math.max(ink.L - max, min - ink.L) - dev
                                        : Math.max(ink.L - (mean + max) / 2, (mean + min) / 2 - ink.L) - dev;
              const score = (1 - contrast) * 10 + Math.abs(r - job.home) * (job.tall ? 0.08 : 0.45) + (clash ? 50 : 0) + (near ? 30 : 0);
              if (!best || score < best.score) best = { score, r, x, y, color: ink.color, contrast, clash: clash || near };
            }
          }
        }
        if (best) break;
      }
      if (!best) continue;
      // nowhere readable left for this one: leave it out rather than show it badly
      // (the film title is always shown)
      job.el.dataset.c = best.contrast.toFixed(2);
      job.el.style.visibility = !job.tall && (best.contrast < MIN_CONTRAST || best.clash) ? "hidden" : "";
      if (job.el.style.visibility) continue;
      taken.push({ r: best.r, x0: best.x, x1: best.x + job.w });
      job.el.style.color = best.color;
      job.el.style.left = best.x + "px";
      // capitals sit exactly on the row line; the larger film title is centred on it
      job.el.style.top = (job.tall ? best.y + cap / 2 - job.h / 2 : best.y - above) + "px";
    }
  }
  addEventListener("resize", place);
  addEventListener("load", place);
  document.fonts.ready.then(place);
  document.fonts.addEventListener?.("loadingdone", place);   // web fonts change every width: place again

  show(parseInt(new URLSearchParams(location.search).get("t"), 10) || 0);

  addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === " ") show(i + 1);
    if (e.key === "ArrowLeft") show(i - 1);
  });
})();

// Reveal: wait for the background image, the fonts and the page load, then fade in from black.
(() => {
  const url = (getComputedStyle(document.documentElement).getPropertyValue("--bg").match(/url\(["']?(.+?)["']?\)/) || [])[1];
  const image = url
    ? new Promise((done) => { const im = new Image(); im.onload = im.onerror = done; im.src = url; }).then(() => {})
    : Promise.resolve();
  const loaded = new Promise((done) => (document.readyState === "complete" ? done() : addEventListener("load", done)));
  // ?nofade (used by the gallery, which does its own single fade) shows the page without the slow fade
  if (NOFADE) document.body.style.transition = "none";
  const reveal = () => setTimeout(() => document.body.classList.add("ready"), 60);
  Promise.all([image, document.fonts.ready, loaded]).then(reveal);
  setTimeout(reveal, 10000); // never stay black if something fails to load
})();
