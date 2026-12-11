var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.js
var main_exports = {};
__export(main_exports, {
  default: () => InkAquarium
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");

// src/aquarium.js
var MAX_TEXT_LENGTH = 3e4;
var TANK_CAPACITY = 12;
var HAS_LETTER = /\p{L}/u;
var WORDS = /[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}\p{N}]+)*/gu;
var SLOTS = [4, 0, 8, 6, 2, 1, 7, 5, 3, 9, 10, 11];
function* wordTokens(text) {
  if (typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter("und", { granularity: "word" });
    for (const { segment, isWordLike } of segmenter.segment(text)) {
      if (isWordLike) yield segment;
    }
  } else {
    yield* text.match(WORDS) ?? [];
  }
}
function wordHash(word) {
  let hash = 0;
  for (const character of word) {
    hash = Math.imul(hash, 31) + character.codePointAt(0) >>> 0;
  }
  return hash;
}
function buildAquarium(text) {
  let end = text.length;
  if (end > MAX_TEXT_LENGTH) {
    end = 0;
    let characters = 0;
    for (const character of text) {
      if (characters === MAX_TEXT_LENGTH) break;
      end += character.length;
      characters++;
    }
  }
  const excerpt = text.slice(0, end);
  const truncated = end < text.length;
  const counts = /* @__PURE__ */ new Map();
  let total = 0;
  for (const token of wordTokens(excerpt)) {
    if (!HAS_LETTER.test(token)) continue;
    const key = token.normalize("NFKC").toLowerCase().replaceAll("\u2019", "'");
    const existing = counts.get(key);
    if (existing) {
      existing.count++;
    } else {
      counts.set(key, { key, label: token, count: 1 });
    }
    total++;
  }
  const ranked = [...counts.values()].sort((first, second) => second.count - first.count);
  const biggest = ranked[0]?.count ?? 0;
  const fish = ranked.slice(0, TANK_CAPACITY).map((word, rank) => {
    const hash = wordHash(word.key);
    return {
      ...word,
      slot: SLOTS[rank],
      size: Math.round(4 * Math.log(word.count) / Math.log(Math.max(2, biggest))),
      palette: hash % 8,
      silhouette: (hash >>> 3) % 3,
      facesLeft: Boolean(hash & 64)
    };
  });
  return { fish, total, distinct: counts.size, truncated };
}

// src/illustration.js
var PALETTES = [
  ["#ffe1ae", "#eb905a", "#a64245", "#f9ca82"],
  ["#c2ffdd", "#55cfaa", "#216a7a", "#9ff5cf"],
  ["#e7d6ff", "#a195eb", "#5b4c94", "#c9bcff"],
  ["#dcf7ff", "#77c6ee", "#316aaf", "#abe5ef"],
  ["#ffe8a0", "#e6b65b", "#85643e", "#fff0b8"],
  ["#ffe1e4", "#f398ab", "#9c5489", "#ffc9d9"],
  ["#caf5ed", "#51b0bb", "#29677e", "#a4e6df"],
  ["#f7eedb", "#a8bdc7", "#55768e", "#e9f7ef"]
];
function ellipse(context, x, y, rx, ry, color, angle = 0) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
}
function drawFish(canvas, fish) {
  canvas.width = 224;
  canvas.height = 144;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.scale(2, 2);
  if (fish.facesLeft) {
    context.translate(112, 0);
    context.scale(-1, 1);
  }
  const [light, base, dark, fin] = PALETTES[fish.palette];
  const depth = [18, 25, 13][fish.silhouette];
  context.beginPath();
  context.moveTo(37, 36);
  context.quadraticCurveTo(23, 17, 8, 13);
  context.quadraticCurveTo(15, 35, 9, 62);
  context.quadraticCurveTo(25, 55, 37, 36);
  context.fillStyle = fin;
  context.fill();
  context.beginPath();
  context.moveTo(40, 27);
  context.quadraticCurveTo(53, 9, 72, 7);
  context.lineTo(77, 27);
  context.quadraticCurveTo(55, 64, 43, 63);
  context.closePath();
  context.fillStyle = dark;
  context.fill();
  const body = context.createLinearGradient(62, 12, 62, 64);
  body.addColorStop(0, light);
  body.addColorStop(0.56, base);
  body.addColorStop(1, dark);
  context.beginPath();
  context.moveTo(23, 36);
  context.bezierCurveTo(49, 36 - depth * 1.7, 87, 36 - depth * 1.28, 104, 34);
  context.bezierCurveTo(107, 45, 78, 36 + depth * 1.9, 46, 36 + depth * 0.55);
  context.closePath();
  context.fillStyle = body;
  context.fill();
  context.beginPath();
  context.moveTo(67, 39);
  context.quadraticCurveTo(59, 35, 51, 48);
  context.quadraticCurveTo(61, 49, 67, 39);
  context.fillStyle = fin;
  context.fill();
  for (let spot = 0; spot < 3; spot++) {
    ellipse(context, 47 + spot * 8, 29 + spot % 2 * 3, 1.8, 1.4, light);
  }
  ellipse(context, 89, 31, 4.1, 4.4, "#122332");
  ellipse(context, 90, 29.5, 1.4, 1.4, "#fcf7e8");
  context.beginPath();
  context.moveTo(98, 39);
  context.quadraticCurveTo(101, 40, 104, 38);
  context.strokeStyle = dark;
  context.lineWidth = 1;
  context.stroke();
}
function drawTank(canvas) {
  canvas.width = 1440;
  canvas.height = 720;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.scale(2, 2);
  const ocean = context.createLinearGradient(0, 0, 0, 360);
  ocean.addColorStop(0, "#287b79");
  ocean.addColorStop(0.48, "#12545e");
  ocean.addColorStop(1, "#0b2c40");
  context.fillStyle = ocean;
  context.fillRect(0, 0, 720, 360);
  const glow = context.createRadialGradient(275, 0, 15, 275, 0, 485);
  glow.addColorStop(0, "rgba(225,248,170,0.34)");
  glow.addColorStop(0.6, "rgba(95,213,204,0.07)");
  glow.addColorStop(1, "rgba(9,31,56,0.25)");
  context.fillStyle = glow;
  context.fillRect(0, 0, 720, 360);
  const rays = context.createLinearGradient(0, 0, 0, 330);
  rays.addColorStop(0, "rgba(214,252,193,0.25)");
  rays.addColorStop(1, "rgba(129,231,204,0)");
  const rayPositions = [[71, -20, 17], [203, 81, 29], [299, 410, 19], [375, 604, 38], [520, 760, 22]];
  for (const [top, bottom, width] of rayPositions) {
    context.beginPath();
    context.moveTo(top, 0);
    context.lineTo(top + width, 0);
    context.lineTo(bottom + width * 3, 330);
    context.lineTo(bottom, 330);
    context.fillStyle = rays;
    context.fill();
  }
  for (let row = 0; row < 6; row++) {
    context.beginPath();
    for (let x = 0; x <= 720; x += 8) {
      const y = 3 + 5 * row + Math.sin(x / 36 + row * 0.8) * (2 + row / 2);
      if (x === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.strokeStyle = `rgba(220,250,197,${0.19 - row * 0.024})`;
    context.lineWidth = 1.2;
    context.stroke();
  }
  const seabed = context.createLinearGradient(0, 286, 0, 360);
  seabed.addColorStop(0, "#266c6a");
  seabed.addColorStop(1, "#0c3446");
  context.beginPath();
  context.moveTo(0, 302);
  context.bezierCurveTo(89, 284, 143, 344, 267, 326);
  context.bezierCurveTo(447, 293, 518, 333, 720, 287);
  context.lineTo(720, 360);
  context.lineTo(0, 360);
  context.fillStyle = seabed;
  context.fill();
  for (let i = 0; i < 115; i++) {
    const x = i * 137.7 % 720;
    const y = 8 + i * 47.3 % 344;
    const r = 0.45 + i % 7 * 0.16;
    ellipse(context, x, y, r, r, i % 3 ? "rgba(188,245,213,0.24)" : "rgba(255,230,159,0.36)");
  }
  const leaves = [
    [14, 355, 144, -25, 11, "#123f50"],
    [28, 354, 90, 44, 12, "#206b69"],
    [50, 355, 143, -24, 10, "#34877b"],
    [57, 356, 77, 63, 9, "#368d80"],
    [78, 355, 111, 11, 9, "#4ca393"],
    [92, 360, 71, -8, 7, "#2b766f"],
    [665, 355, 97, -22, 10, "#285f6b"],
    [680, 356, 146, 15, 12, "#348879"],
    [694, 357, 99, -48, 10, "#438f7e"],
    [708, 357, 127, 29, 12, "#50a493"],
    [714, 354, 75, -56, 9, "#2a736f"],
    [722, 356, 145, -13, 8, "#123f50"]
  ];
  for (const [x, y, height, bend, width, color] of leaves) {
    context.beginPath();
    context.moveTo(x, y);
    context.bezierCurveTo(x - width, y - height * 0.22, x + bend + width * 2, y - height * 0.68, x + bend, y - height);
    context.bezierCurveTo(x + bend - width * 2, y - height * 0.62, x - width * 2, y - height * 0.37, x, y);
    context.fillStyle = color;
    context.fill();
  }
  for (const [x, y, size] of [[45, 347, 26], [110, 350, 15], [609, 353, 14], [647, 347, 23], [675, 357, 12]]) {
    ellipse(context, x, y, size, size * 0.36, "#163f4d", -0.12);
    ellipse(context, x - 3, y - 4, size * 0.72, size * 0.12, "#3a7a77", -0.12);
  }
}

// src/messages.js
var MESSAGES = {
  en: {
    open: "Open aquarium from text",
    demo: "Open demo aquarium",
    selection: "From your selection",
    note: "From the current note",
    sample: "Demo aquarium",
    empty: "No words to add. Select some text or open the demo aquarium.",
    school: "{shown} of {distinct} distinct words \xB7 {total} words in all",
    clipped: "Showing words from the first {limit} characters.",
    pause: "Pause swimming",
    resume: "Resume swimming",
    tank: "Aquarium",
    count: "Occurrences in the text",
    inspect: "{word} ({count})",
    sampleText: "Moon tide lantern reef. A lantern under the moon. The tide brings coral, pearl, kelp and starlight. Moon, moon, tide, tide, lantern, reef, coral, pearl, kelp, starlight, drift, current, shimmer."
  },
  ja: {
    open: "\u6587\u7AE0\u304B\u3089\u6C34\u69FD\u3092\u958B\u304F",
    demo: "\u30C7\u30E2\u6C34\u69FD\u3092\u958B\u304F",
    selection: "\u9078\u629E\u7BC4\u56F2\u304B\u3089",
    note: "\u73FE\u5728\u306E\u30CE\u30FC\u30C8\u304B\u3089",
    sample: "\u30C7\u30E2\u6C34\u69FD",
    empty: "\u9B5A\u306B\u306A\u308B\u5358\u8A9E\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u6587\u7AE0\u3092\u9078\u629E\u3059\u308B\u304B\u3001\u30C7\u30E2\u6C34\u69FD\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002",
    school: "\u7570\u306A\u308B\u5358\u8A9E {distinct} \u7A2E\u306E\u3046\u3061 {shown} \u7A2E\u3092\u8868\u793A \xB7 \u5408\u8A08 {total} \u8A9E",
    clipped: "\u5148\u982D {limit} \u6587\u5B57\u306E\u5358\u8A9E\u3092\u8868\u793A\u3057\u3066\u3044\u307E\u3059\u3002",
    pause: "\u6CF3\u304E\u3092\u6B62\u3081\u308B",
    resume: "\u6CF3\u304E\u3092\u518D\u958B",
    tank: "\u6C34\u69FD",
    count: "\u6587\u7AE0\u5185\u306E\u51FA\u73FE\u56DE\u6570",
    inspect: "{word}\uFF08{count}\u56DE\uFF09",
    sampleText: "\u6708\u3001\u6F6E\u3001\u706F\u53F0\u3001\u73CA\u745A\u3002\u6708\u3001\u6708\u3001\u6F6E\u3001\u6F6E\u3001\u706F\u53F0\u3001\u706F\u53F0\u3002\u73CA\u745A\u3001\u73CA\u745A\u3001\u771F\u73E0\u3001\u6D77\u85FB\u3002\u771F\u73E0\u3001\u6D77\u85FB\u3001\u661F\u5C51\u3001\u6DF1\u6D77\u3001\u6F02\u6D41\u3001\u5149\u3001\u6CE1\u3002"
  },
  zh: {
    open: "\u4ECE\u6587\u672C\u6253\u5F00\u6C34\u65CF\u7BB1",
    demo: "\u6253\u5F00\u793A\u4F8B\u6C34\u65CF\u7BB1",
    selection: "\u6765\u81EA\u6240\u9009\u6587\u672C",
    note: "\u6765\u81EA\u5F53\u524D\u7B14\u8BB0",
    sample: "\u793A\u4F8B\u6C34\u65CF\u7BB1",
    empty: "\u6CA1\u6709\u53EF\u52A0\u5165\u6C34\u65CF\u7BB1\u7684\u8BCD\u8BED\u3002\u8BF7\u9009\u62E9\u4E00\u6BB5\u6587\u5B57\uFF0C\u6216\u6253\u5F00\u793A\u4F8B\u6C34\u65CF\u7BB1\u3002",
    school: "\u663E\u793A {distinct} \u4E2A\u4E0D\u540C\u8BCD\u8BED\u4E2D\u7684 {shown} \u4E2A \xB7 \u5171 {total} \u4E2A\u8BCD",
    clipped: "\u663E\u793A\u524D {limit} \u4E2A\u5B57\u7B26\u4E2D\u7684\u8BCD\u8BED\u3002",
    pause: "\u6682\u505C\u6E38\u52A8",
    resume: "\u7EE7\u7EED\u6E38\u52A8",
    tank: "\u6C34\u65CF\u7BB1",
    count: "\u5728\u6587\u672C\u4E2D\u51FA\u73B0\u7684\u6B21\u6570",
    inspect: "{word}\uFF08{count} \u6B21\uFF09",
    sampleText: "\u6708\u4EAE\uFF0C\u6F6E\u6C50\uFF0C\u706F\u5854\uFF0C\u73CA\u745A\u3002\u6708\u4EAE\uFF0C\u6708\u4EAE\uFF0C\u6F6E\u6C50\uFF0C\u6F6E\u6C50\uFF0C\u706F\u5854\uFF0C\u706F\u5854\u3002\u73CA\u745A\uFF0C\u73CA\u745A\uFF0C\u73CD\u73E0\uFF0C\u6D77\u85FB\u3002\u73CD\u73E0\uFF0C\u6D77\u85FB\uFF0C\u661F\u5149\uFF0C\u6DF1\u6D77\uFF0C\u6F02\u6D41\uFF0C\u5FAE\u5149\uFF0C\u6C14\u6CE1\u3002"
  },
  de: {
    open: "Aquarium aus Text \xF6ffnen",
    demo: "Beispielaquarium \xF6ffnen",
    selection: "Aus der Textauswahl",
    note: "Aus der aktuellen Notiz",
    sample: "Beispielaquarium",
    empty: "Keine W\xF6rter f\xFCr das Aquarium. Markiere Text oder \xF6ffne das Beispielaquarium.",
    school: "{shown} von {distinct} verschiedenen W\xF6rtern \xB7 {total} W\xF6rter insgesamt",
    clipped: "Das Aquarium zeigt W\xF6rter aus den ersten {limit} Zeichen.",
    pause: "Schwimmen pausieren",
    resume: "Weiterschwimmen",
    tank: "Aquarium",
    count: "Vorkommen im Text",
    inspect: "{word} ({count})",
    sampleText: "Mond, Flut, Licht, Riff. Mond, Mond, Mond, Flut, Flut, Licht, Licht. Riff, Riff, Koralle, Perle, Tang. Koralle, Perle, Tang, Stern, Tiefe, Str\xF6mung, Glanz, Schaum."
  },
  ru: {
    open: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0430\u043A\u0432\u0430\u0440\u0438\u0443\u043C \u0438\u0437 \u0442\u0435\u043A\u0441\u0442\u0430",
    demo: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0434\u0435\u043C\u043E\u043D\u0441\u0442\u0440\u0430\u0446\u0438\u043E\u043D\u043D\u044B\u0439 \u0430\u043A\u0432\u0430\u0440\u0438\u0443\u043C",
    selection: "\u0418\u0437 \u0432\u044B\u0434\u0435\u043B\u0435\u043D\u043D\u043E\u0433\u043E \u0442\u0435\u043A\u0441\u0442\u0430",
    note: "\u0418\u0437 \u0442\u0435\u043A\u0443\u0449\u0435\u0439 \u0437\u0430\u043C\u0435\u0442\u043A\u0438",
    sample: "\u0414\u0435\u043C\u043E\u043D\u0441\u0442\u0440\u0430\u0446\u0438\u043E\u043D\u043D\u044B\u0439 \u0430\u043A\u0432\u0430\u0440\u0438\u0443\u043C",
    empty: "\u0412 \u0442\u0435\u043A\u0441\u0442\u0435 \u043D\u0435\u0442 \u0441\u043B\u043E\u0432 \u0434\u043B\u044F \u0430\u043A\u0432\u0430\u0440\u0438\u0443\u043C\u0430. \u0412\u044B\u0434\u0435\u043B\u0438\u0442\u0435 \u0442\u0435\u043A\u0441\u0442 \u0438\u043B\u0438 \u043E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u0434\u0435\u043C\u043E\u043D\u0441\u0442\u0440\u0430\u0446\u0438\u043E\u043D\u043D\u044B\u0439 \u0430\u043A\u0432\u0430\u0440\u0438\u0443\u043C.",
    school: "{shown} \u0438\u0437 {distinct} \u0440\u0430\u0437\u043D\u044B\u0445 \u0441\u043B\u043E\u0432 \xB7 \u0432\u0441\u0435\u0433\u043E \u0441\u043B\u043E\u0432: {total}",
    clipped: "\u041F\u043E\u043A\u0430\u0437\u0430\u043D\u044B \u0441\u043B\u043E\u0432\u0430 \u0438\u0437 \u043F\u0435\u0440\u0432\u044B\u0445 {limit} \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432.",
    pause: "\u041E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0434\u0432\u0438\u0436\u0435\u043D\u0438\u0435",
    resume: "\u0412\u043E\u0437\u043E\u0431\u043D\u043E\u0432\u0438\u0442\u044C \u0434\u0432\u0438\u0436\u0435\u043D\u0438\u0435",
    tank: "\u0410\u043A\u0432\u0430\u0440\u0438\u0443\u043C",
    count: "\u0427\u0438\u0441\u043B\u043E \u0432\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u0439 \u0432 \u0442\u0435\u043A\u0441\u0442",
    inspect: "{word} ({count})",
    sampleText: "\u041B\u0443\u043D\u0430, \u043F\u0440\u0438\u043B\u0438\u0432, \u043C\u0430\u044F\u043A, \u0440\u0438\u0444. \u041B\u0443\u043D\u0430, \u043B\u0443\u043D\u0430, \u043B\u0443\u043D\u0430, \u043F\u0440\u0438\u043B\u0438\u0432, \u043F\u0440\u0438\u043B\u0438\u0432, \u043C\u0430\u044F\u043A, \u043C\u0430\u044F\u043A. \u0420\u0438\u0444, \u0440\u0438\u0444, \u043A\u043E\u0440\u0430\u043B\u043B, \u0436\u0435\u043C\u0447\u0443\u0433, \u0432\u043E\u0434\u043E\u0440\u043E\u0441\u043B\u0438. \u041A\u043E\u0440\u0430\u043B\u043B, \u0436\u0435\u043C\u0447\u0443\u0433, \u0432\u043E\u0434\u043E\u0440\u043E\u0441\u043B\u0438, \u0437\u0432\u0435\u0437\u0434\u0430, \u0433\u043B\u0443\u0431\u0438\u043D\u0430, \u0442\u0435\u0447\u0435\u043D\u0438\u0435, \u0431\u043B\u0435\u0441\u043A, \u043F\u0435\u043D\u0430."
  }
};
function getMessages(locale) {
  const language = locale.toLowerCase().split(/[-_]/)[0];
  return Object.prototype.hasOwnProperty.call(MESSAGES, language) ? MESSAGES[language] : MESSAGES.en;
}
function formatMessage(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, key) => values[key]);
}

// src/main.js
var AquariumModal = class extends import_obsidian.Modal {
  constructor(app, aquarium, messages, source, numberFormat, didClose) {
    super(app);
    this.aquarium = aquarium;
    this.messages = messages;
    this.source = source;
    this.numberFormat = numberFormat;
    this.didClose = didClose;
  }
  onOpen() {
    const { contentEl, modalEl, messages, aquarium, numberFormat } = this;
    const number = (value) => numberFormat.format(value);
    this.setTitle("Ink Aquarium");
    modalEl.addClass("ink-aquarium-modal");
    contentEl.addClass("ink-aquarium");
    contentEl.createEl("p", { cls: "iaq-source", text: this.source });
    const toolbar = contentEl.createDiv("iaq-toolbar");
    toolbar.createEl("p", {
      cls: "iaq-summary",
      text: formatMessage(messages.school, {
        shown: number(aquarium.fish.length),
        distinct: number(aquarium.distinct),
        total: number(aquarium.total)
      })
    });
    const motion = toolbar.createEl("button", {
      text: messages.pause,
      attr: { type: "button" }
    });
    const tank = contentEl.createDiv({
      cls: "iaq-tank",
      attr: { role: "group", "aria-label": messages.tank }
    });
    const scene = tank.createEl("canvas", { cls: "iaq-scene", attr: { "aria-hidden": "true" } });
    drawTank(scene);
    for (let i = 0; i < 6; i++) {
      tank.createSpan({ cls: `iaq-bubble iaq-bubble-${i}`, attr: { "aria-hidden": "true" } });
    }
    const specimen = contentEl.createDiv({ cls: "iaq-specimen", attr: { "aria-live": "polite" } });
    const swatch = specimen.createEl("canvas", { cls: "iaq-swatch", attr: { "aria-hidden": "true" } });
    const label = specimen.createDiv("iaq-label");
    const word = label.createEl("strong", { cls: "iaq-word", attr: { dir: "auto" } });
    label.createDiv({ cls: "iaq-caption", text: messages.count });
    const count = specimen.createEl("span", { cls: "iaq-count" });
    let selected;
    const buttons = aquarium.fish.map((fish) => {
      const name = formatMessage(messages.inspect, { word: fish.label, count: number(fish.count) });
      const button = tank.createEl("button", {
        cls: `iaq-fish iaq-slot-${fish.slot} iaq-size-${fish.size}`,
        attr: { type: "button", "aria-label": name, "aria-pressed": "false", title: name }
      });
      const sprite = button.createEl("canvas", {
        cls: "iaq-fish-sprite",
        attr: { "aria-hidden": "true" }
      });
      drawFish(sprite, fish);
      button.addEventListener("click", () => inspect(fish, button));
      return button;
    });
    function inspect(fish, button) {
      selected?.setAttribute("aria-pressed", "false");
      button.setAttribute("aria-pressed", "true");
      selected = button;
      word.setText(fish.label);
      count.setText(number(fish.count));
      drawFish(swatch, fish);
    }
    inspect(aquarium.fish[0], buttons[0]);
    const reduceMotion = modalEl.win.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => {
      tank.addClass("iaq-still");
      motion.setText(messages.resume);
    };
    const reflectMotion = (event) => {
      if (event.matches) stop();
    };
    if (reduceMotion.matches) stop();
    reduceMotion.addEventListener("change", reflectMotion);
    this.removeMotionListener = () => reduceMotion.removeEventListener("change", reflectMotion);
    motion.addEventListener("click", () => {
      const paused = !tank.hasClass("iaq-still");
      tank.toggleClass("iaq-still", paused);
      motion.setText(paused ? messages.resume : messages.pause);
    });
    if (aquarium.truncated) {
      contentEl.createEl("p", {
        cls: "iaq-limit",
        text: formatMessage(messages.clipped, { limit: number(MAX_TEXT_LENGTH) })
      });
    }
  }
  onClose() {
    this.removeMotionListener?.();
    this.contentEl.empty();
    this.didClose();
  }
};
var InkAquarium = class extends import_obsidian.Plugin {
  onload() {
    const locale = (0, import_obsidian.getLanguage)() || "en";
    const messages = getMessages(locale);
    const numberFormat = new Intl.NumberFormat(locale.replaceAll("_", "-"));
    const open = (text, source) => {
      const aquarium = buildAquarium(text);
      if (!aquarium.fish.length) {
        new import_obsidian.Notice(messages.empty);
        return;
      }
      this.aquariumModal?.close();
      this.aquariumModal = new AquariumModal(this.app, aquarium, messages, source, numberFormat, () => {
        this.aquariumModal = void 0;
      });
      this.aquariumModal.open();
    };
    this.addCommand({
      id: "open",
      name: messages.open,
      editorCallback: (editor) => {
        const selection = editor.getSelection();
        open(selection || editor.getValue(), selection ? messages.selection : messages.note);
      }
    });
    this.addCommand({
      id: "demo",
      name: messages.demo,
      callback: () => open(messages.sampleText, messages.sample)
    });
  }
  onunload() {
    this.aquariumModal?.close();
  }
};
