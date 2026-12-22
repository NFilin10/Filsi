import sharp from "sharp";
import * as T from "three";
import { paint, shape } from "./assembly.mjs";

// A single printed sheet supplies all the decals, including the circuit list inside the door.
const ink = paint.clone();
ink.name = "Printing";
const size = 1024;
const labels = new Map();
const sheet = [];
function label(name, x, y, w, h, content, fill = "#f3f4f1") {
  sheet.push(
    `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" fill="${fill}"/>${content}</g>`,
  );
  const quad = new T.PlaneGeometry();
  const uv = quad.getAttribute("uv");
  for (let i = 0; i < 4; i++)
    uv.setXY(i, (x + 1 + uv.getX(i) * (w - 2)) / size, (y + h - 1 - uv.getY(i) * (h - 2)) / size);
  labels.set(name, quad);
}
const text = (value, x, y, fontSize, color = "#172027") =>
  `<text x="${x}" y="${y}" font-size="${fontSize}" fill="${color}">${value}</text>`;

const groups = [
  "Sissepääs",
  "Koridor",
  "Kontor 1",
  "Kontor 2",
  "Koosolekuruum",
  "Köök",
  "Ladu",
  "Tehnoruum",
  "Kontor 3",
  "Kontor 4",
  "Esik",
  "Varu",
];
let schedule = text("JK-01", 32, 72, 48) + text("RÜHMADE NIMEKIRI", 253, 70, 23);
for (let row = 0; row < 2; row++) {
  const y = 116 + row * 341;
  schedule +=
    `<rect x="32" y="${y}" width="496" height="42" fill="#334551"/>` +
    text(row ? "PISTIKUPESAD" : "VALGUSTUS", 47, y + 29, 20, "white");
  groups.forEach((name, index) => {
    const top = y + 42 + index * 23;
    schedule +=
      `<path d="M32 ${top + 23}h496 M108 ${top}v23 M435 ${top}v23" stroke="#66747c" stroke-width="1"/>` +
      text("F" + (row * 12 + index + 1), 44, top + 18, 18) +
      text(name, 126, top + 18, 18) +
      text(row ? "C16" : "B10", 458, top + 18, 18);
  });
}
label("schedule", 0, 0, 560, 800, schedule);
label(
  "warning",
  570,
  0,
  440,
  215,
  `
  <path d="M115 15L14 196H216Z" fill="#ffca12" stroke="#141819" stroke-linejoin="round" stroke-width="10"/>
  <path d="M111 59L88 122L119 112L104 157L92 148L101 178L130 151L116 156L146 95L112 104L130 59Z" fill="#161819"/>
  ${text("JK-01", 246, 103, 54)}${text("400 V", 248, 149, 35)}`,
);
for (const [i, name] of ["B10", "C16", "63 A", "40 A"].entries()) {
  label(
    name,
    570 + i * 111,
    224,
    108,
    130,
    `<rect x="7" y="6" width="94" height="12" fill="#177a85"/>` +
      text(name, 6, 56, 33) +
      text("230/400 V", 7, 83, 17) +
      text("6000", 8, 111, 19),
  );
}
label("meter", 570, 374, 440, 142, text("003482.6", 11, 98, 69) + text("kWh", 336, 94, 37), "#a8b8a2");
label(
  "surge",
  570,
  532,
  152,
  196,
  text("T2", 20, 64, 55, "white") + text("275 V", 20, 116, 34, "white") + text("20 kA", 20, 162, 28, "white"),
  "#344b58",
);
for (const [i, name] of [
  "PEALÜLITI",
  "LIIGPINGEKAITSE",
  "ARVESTI",
  "VALGUSTUS",
  "PISTIKUPESAD",
  "KLEMMID",
].entries()) {
  label(name, 742, 530 + i * 50, 275, 45, text(name, 12, 32, 25));
}
for (let i = 1; i <= 24; i++)
  label("F" + i, ((i - 1) % 12) * 61, 820 + Math.floor((i - 1) / 12) * 67, 58, 62, text("F" + i, 5, 41, 23));
label("PE", 0, 955, 63, 59, text("PE", 10, 44, 32), "#e4ce4a");
label("N", 70, 955, 63, 59, text("N", 20, 44, 32), "#6eb7de");

export function decal(parent, name, x, y, z, width, height, reverse = false) {
  const quad = shape(parent, labels.get(name), ink, 0xffffff, [x, y, z], [width, height, 1]);
  if (reverse) quad.rotation.y = Math.PI;
}

export async function panelTextures() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" font-family="Arial, sans-serif" font-weight="bold">${sheet.join("")}</svg>`;
  const image = await sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
  return new Map([[ink.name, image]]);
}
