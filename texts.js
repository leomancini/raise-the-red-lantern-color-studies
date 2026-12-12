// Text sets for the tribute pages. Everything here comes from the film itself:
// its characters, setting, chapters, credits and awards. No dialogue is quoted.
// Press → / space to step forward, ← to step back. ?t=1 in the URL opens a set directly.
// Each set: top line (static), big marquee (Chinese then English, alternating), bottom line (static).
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
      top: ["Summer", "夏", "The Chen household", "Shanxi", "1920s"],
      big: ["四太太", "Fourth mistress", "颂莲", "Songlian", "红灯笼", "Red lanterns"],
      bottom: ["Lanterns lit at the chosen house", "The foot massage", "The wedding chamber"],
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
      top: ["Winter", "冬", "Snow on the rooftops", "The room on the roof"],
      big: ["三太太", "Third mistress", "梅珊", "Meishan", "京剧", "Peking opera"],
      bottom: ["The opera singer", "Singing at dawn", "Lanterns covered in black"],
    },
    { // the film's chapters
      top: ["Four chapters", "One year", "The Chen compound"],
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
      big: ["二太太", "Second mistress", "卓云", "Zhuoyun", "陈家大院", "The Chen compound"],
      bottom: ["Four houses, one master", "Grey brick, tiled roofs", "The father's flute"],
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
      top: ["Winter", "冬", "Snow in the courtyard", "Kneeling in the snow"],
      big: ["丫鬟", "The maid", "雁儿", "Yan'er", "雪", "Snow"],
      bottom: ["Secret lanterns", "Lanterns burned in the snow", "The servant's room"],
    },
    { // the first house
      top: ["The eldest house", "大太太", "The master's son"],
      big: ["大太太", "First mistress", "毓如", "Yuru", "飞浦", "Feipu"],
      bottom: ["金淑媛", "Jin Shuyuan", "The flute player"],
    },
    { // presented by
      top: ["Presented by", "In association with", "1991"],
      big: ["年代国际", "ERA International", "中国电影合作制片公司", "China Film Co-Production Corporation"],
      bottom: ["Hong Kong", "China", "Taiwan"],
    },
  ],
  grey: [
    { // the master
      top: ["The master", "老爷", "A face kept at a distance"],
      big: ["老爷", "The master", "陈佐千", "Chen Zuoqian", "马精武", "Ma Jingwu"],
      bottom: ["Family customs", "Four courtyards", "Grey brick"],
    },
    { // the household
      top: ["The household", "规矩", "Customs"],
      big: ["管家", "The housekeeper", "陈百顺", "Chen Baishun", "高医生", "Doctor Gao"],
      bottom: ["Lighting the lanterns", "Ordering the meals", "The foot massage"],
    },
    { // where it was filmed
      top: ["Filmed at", "A merchant family's compound", "North China"],
      big: ["乔家大院", "Qiao Family Compound", "祁县", "Qixian", "山西", "Shanxi"],
      bottom: ["Courtyards within courtyards", "Rooftop walkways", "High walls"],
    },
  ],
  black: [
    { // night
      top: ["Night", "夜", "The room on the roof", "The locked door"],
      big: ["封灯", "Lanterns covered", "楼顶", "The rooftop", "夜", "Night"],
      bottom: ["Black lantern covers", "A flute in the dark", "A gramophone in an empty house"],
    },
    { // sound
      top: ["Music", "Peking opera chorus", "Percussion"],
      big: ["赵季平", "Zhao Jiping", "音乐", "Music", "京剧", "Peking opera"],
      bottom: ["Foot hammers", "Gongs", "A voice on the roof at dawn"],
    },
    { // the next summer
      top: ["第二年夏", "The next summer", "A new bride arrives"],
      big: ["五太太", "Fifth mistress", "第二年夏", "The next summer", "四院", "The fourth house"],
      bottom: ["The lanterns lit again", "Pacing the courtyard", "The same braids"],
    },
  ],
  gold: [
    { // the old house
      top: ["Autumn", "秋", "Carved beams", "The gate tower"],
      big: ["规矩", "Customs", "祖宗", "The ancestors", "府上", "The household"],
      bottom: ["Generations of custom", "Ancestral portraits", "The family table"],
    },
    { // how it was photographed
      top: ["Photographed by", "Fixed frames", "Seen from the rooftops"],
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
      big: ["梅珊", "Meishan", "何赛飞", "He Saifei", "戏子", "The opera singer"],
      bottom: ["A voice at dawn", "Mahjong at night", "Doctor Gao"],
    },
    { // the stage
      top: ["Costume", "Mask", "Song"],
      big: ["京剧", "Peking opera", "脸谱", "Painted masks", "戏服", "Stage costume"],
      bottom: ["Sung on the rooftop", "Played on the gramophone"],
    },
    { // the game
      top: ["The third house", "A game for four", "Night"],
      big: ["麻将", "Mahjong", "高医生", "Doctor Gao", "秘密", "A secret"],
      bottom: ["Under the table", "Seen and told"],
    },
  ],
  rose: [
    { // the bride
      top: ["Summer", "夏", "Nineteen", "A university student"],
      big: ["颂莲", "Songlian", "巩俐", "Gong Li", "新娘", "The bride"],
      bottom: ["Braids and a suitcase", "Walking to the wedding", "Half a year of university"],
    },
    { // what she brought
      top: ["What she brought", "What was burned"],
      big: ["笛子", "The flute", "父亲", "Her father", "继母", "Her stepmother"],
      bottom: ["A keepsake", "A marriage arranged"],
    },
    { // the deception
      top: ["Autumn", "秋", "The deception", "The discovery"],
      big: ["假孕", "A false pregnancy", "长明灯", "Lanterns lit day and night", "封灯", "Lanterns covered"],
      bottom: ["The doctor's visit", "The maid's revenge"],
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
    fill(tracks[0], sets[i].top);
    fill(tracks[1], sets[i].big, 1.4, 120);
    fill(tracks[2], sets[i].bottom);
    history.replaceState(null, "", i ? `?t=${i}` : location.pathname);
  };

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
