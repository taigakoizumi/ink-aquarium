const PALETTES = [
  ["#ffe1ae", "#eb905a", "#a64245", "#f9ca82"],
  ["#c2ffdd", "#55cfaa", "#216a7a", "#9ff5cf"],
  ["#e7d6ff", "#a195eb", "#5b4c94", "#c9bcff"],
  ["#dcf7ff", "#77c6ee", "#316aaf", "#abe5ef"],
  ["#ffe8a0", "#e6b65b", "#85643e", "#fff0b8"],
  ["#ffe1e4", "#f398ab", "#9c5489", "#ffc9d9"],
  ["#caf5ed", "#51b0bb", "#29677e", "#a4e6df"],
  ["#f7eedb", "#a8bdc7", "#55768e", "#e9f7ef"],
];

function ellipse(context, x, y, rx, ry, color, angle = 0) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
}

export function drawFish(canvas, fish) {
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
    ellipse(context, 47 + spot * 8, 29 + (spot % 2) * 3, 1.8, 1.4, light);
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

export function drawTank(canvas) {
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
    const x = (i * 137.7) % 720;
    const y = 8 + (i * 47.3) % 344;
    const r = 0.45 + (i % 7) * 0.16;
    ellipse(context, x, y, r, r, i % 3 ? "rgba(188,245,213,0.24)" : "rgba(255,230,159,0.36)");
  }

  const leaves = [
    [14, 355, 144, -25, 11, "#123f50"], [28, 354, 90, 44, 12, "#206b69"],
    [50, 355, 143, -24, 10, "#34877b"], [57, 356, 77, 63, 9, "#368d80"],
    [78, 355, 111, 11, 9, "#4ca393"], [92, 360, 71, -8, 7, "#2b766f"],
    [665, 355, 97, -22, 10, "#285f6b"], [680, 356, 146, 15, 12, "#348879"],
    [694, 357, 99, -48, 10, "#438f7e"], [708, 357, 127, 29, 12, "#50a493"],
    [714, 354, 75, -56, 9, "#2a736f"], [722, 356, 145, -13, 8, "#123f50"],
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
