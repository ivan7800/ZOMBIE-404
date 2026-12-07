import Phaser from "phaser";

export const PIXEL = 3;
export const WORLD_ATLAS = "valles-1998";
const CELL = 64;
const COLUMNS = 16;
type Point = [number, number];
type Ramp = [string, string, string, string];
type Painter = (p: Pixels) => void;

class Pixels {
  constructor(private ctx: CanvasRenderingContext2D) {}
  box(color: string, x: number, y: number, w = 1, h = 1) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, w, h);
  }
  poly(color: string, points: Point[]) {
    this.ctx.fillStyle = color;
    const top = Math.min(...points.map((p) => p[1]));
    const bottom = Math.max(...points.map((p) => p[1]));
    for (let y = top; y < bottom; y++) {
      const edges: number[] = [];
      for (let i = 0; i < points.length; i++) {
        const [x1, y1] = points[i],
          [x2, y2] = points[(i + 1) % points.length];
        if (y1 > y + 0.5 !== y2 > y + 0.5)
          edges.push(x1 + ((x2 - x1) * (y + 0.5 - y1)) / (y2 - y1));
      }
      edges.sort((a, b) => a - b);
      for (let i = 0; i + 1 < edges.length; i += 2) {
        const left = Math.ceil(edges[i] - 0.5);
        this.ctx.fillRect(left, y, Math.ceil(edges[i + 1] - 0.5) - left, 1);
      }
    }
  }
  line(
    color: string,
    x: number,
    y: number,
    endX: number,
    endY: number,
    size = 1,
  ) {
    const dx = Math.abs(endX - x),
      dy = -Math.abs(endY - y);
    const sx = x < endX ? 1 : -1,
      sy = y < endY ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.box(color, x, y, size, size);
      if (x === endX && y === endY) break;
      const next = 2 * err;
      if (next >= dy) {
        err += dy;
        x += sx;
      }
      if (next <= dx) {
        err += dx;
        y += sy;
      }
    }
  }
  slab(x: number, y: number, w: number, d: number, h: number, ramp: Ramp) {
    this.poly(ramp[1], [
      [x - w, y - d - h],
      [x, y - h],
      [x, y],
      [x - w, y - d],
    ]);
    this.poly(ramp[0], [
      [x, y - h],
      [x + w, y - d - h],
      [x + w, y - d],
      [x, y],
    ]);
    this.poly(ramp[2], [
      [x - w, y - d - h],
      [x, y - 2 * d - h],
      [x + w, y - d - h],
      [x, y - h],
    ]);
    this.line(ramp[3], x - w, y - d - h, x, y - h);
    this.line(ramp[2], x, y - h, x, y - 1);
  }
}

const black = "#151b1c";
const stone: Ramp = ["#48473e", "#75664f", "#8f8266", "#b29a73"];
const tin: Ramp = ["#303b3d", "#4d5956", "#717e72", "#9ca18a"];
const cedar: Ramp = ["#382e2a", "#65513a", "#94734c", "#bd925c"];
const rust: Ramp = ["#452a28", "#793d32", "#a6573b", "#ce8050"];
const chalk: Ramp = ["#435457", "#687d79", "#91a198", "#c5c5a5"];
const ink: Ramp = ["#282832", "#444451", "#606675", "#90969c"];
const foundation: Ramp = ["#292f2e", "#41433c", "#5d594a", "#7d7158"];
const amber = "#e6b374",
  red = "#b65c46",
  teal = "#86bca8";

export const floors: Record<string, Ramp> = {
  fabrica:["#30393a","#485254","#63706d","#91988b"],
  refugio_oculto:["#403a2e","#5c543f","#827557","#a5926c"],
  casa:["#42362e","#61513d","#806951","#a08a6b"],
  masoveria:["#393c2e","#545541","#747152","#96926c"],
  tunel:["#2a373b","#3f4e50","#59696c","#80908d"],
  hospital:["#3b5350","#536d64","#80938b","#b3c2a8"],
  estacion:["#41413c","#585448","#80745c","#a89978"],
  cementerio:["#343b32","#4b5342","#6e7359","#969b7c"],
  fringe: ["#1b2a25", "#24362d", "#304137", "#495646"],
  grass: ["#293b32", "#35483a", "#41563e", "#647251"],
  woods: ["#1e3431", "#2a4337", "#385240", "#59684e"],
  verge: ["#303932", "#40483b", "#535943", "#737259"],
  road: ["#353b3b", "#444946", "#565951", "#73746a"],
  farmacia: ["#364944", "#52685c", "#738374", "#9a9c7d"],
  mercado: ["#443830", "#63513d", "#806749", "#a58359"],
  taller: ["#38383a", "#48494b", "#60615b", "#8a8371"],
  central: ["#2b3f43", "#3a5357", "#52696a", "#77958e"],
  laboratorio: ["#3c5054", "#587479", "#7e9490", "#a6b6a6"],
  repetidor: ["#373a33", "#4c4d40", "#64664f", "#858362"],
  evacuacion: ["#483a37", "#5e4d42", "#7e6950", "#9c8768"],
};
function rng(seed: number) {
  return (n: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed >>> 12) % n;
  };
}
function floor(p: Pixels, kind: string, variant: number) {
  const colors = floors[kind];
  const random = rng(77 + variant * 1381 + Object.keys(floors).indexOf(kind) * 317);
  // Each scan line follows the 2:1 isometric grid. No visible tile outlines.
  for (let y = 0; y < 16; y++) {
    const width = (y < 8 ? y + 1 : 16 - y) * 4;
    p.box(colors[1], 32 - width / 2, 24 + y, width);
  }
  for (let i = 0; i < (kind === "road" ? 38 : 44); i++) {
    const y = random(16),
      width = (y < 8 ? y + 1 : 16 - y) * 4;
    const size = 1 + random(3);
    const x = 32 - width / 2 + random(width - size + 1);
    p.box(colors[random(5) < 3 ? 0 : 2], x, 24 + y, size);
  }
  if (["grass", "woods", "verge", "fringe"].includes(kind)) {
    for (let i = 0; i < 2 + (variant % 3); i++) {
      const x = 22 + random(20),
        y = 30 + random(5);
      p.box(colors[0], x - 1, y, 4);
      p.line(colors[2], x, y - 1, x - 1, y - 3);
      p.box(colors[3], x + 1, y - 2);
    }
    // Autumn leaf litter, moss and low scrub, contained inside each diamond.
    for (let i = 0; i < 7; i++) {
      const y = 28 + random(8);
      const half = Math.min(y - 23, 40 - y) * 2 - 2;
      const x = 32 - half + random(half * 2 + 1);
      p.box(["#756848", "#8b704b", "#494d35", "#9d8053"][random(4)], x, y);
    }
    if (variant === 4) {
      p.line("#303d34", 27, 33, 34, 36, 2);
      p.line("#65775a", 28, 33, 33, 35);
      p.box("#a7a07a", 31, 34, 2);
    }
  } else if (kind === "road" || kind === "taller") {
    if (variant % 2 === 0) {
      p.line(colors[0], 21, 30, 29, 33);
      p.line(colors[0], 29, 33, 36, 32);
      p.line(colors[0], 36, 32, 42, 34);
      p.line(colors[2], 22, 31, 28, 34);
    }
    if (variant === 3 || variant === 5) {
      p.poly("#303f40", [[24,32],[31,29],[41,32],[34,36],[27,35]]);
      p.line("#708285", 26, 32, 32, 30);
      p.line("#526669", 32, 34, 37, 32);
    }
  } else {
    p.line(colors[0], 17, 32, 30, 38);
    p.line(colors[0], 33, 38, 46, 32);
    if (variant % 2 === 0) p.line(colors[2], 24, 29, 34, 34);
    if (kind === "evacuacion" && variant === 2)
      p.line(rust[2], 27, 31, 34, 35, 2);
  }
}

function shadow(p: Pixels, w: number, y = 49) {
  p.poly("#111819aa", [
    [32 - w, y],
    [31, y - 5],
    [32 + w, y],
    [35, y + 5],
  ]);
}
function trees(p: Pixels, variant: number) {
  shadow(p, 11);
  p.line("#352f27", 32, 48, 32, 30, 3);
  p.line("#736044", 33, 46, 34, 31);
  const random = rng(variant + 361);
  p.line("#5b503b", 32, 47, 27, 38, 2);
  p.line("#7b6d4a", 34, 43, 39, 36);
  for (let i = 0; i < 8; i++) p.box("#726243", 22 + random(20), 47 + random(4));
  const leaves =
    variant === 2
      ? ["#182e2c", "#294840", "#3c6250", "#647960"]
      : ["#23342d", "#394c36", "#556344", "#72794e"];
  for (let i = 0; i < 4; i++) {
    const y = 15 + i * 6;
    const w = variant === 2 ? 6 + i * 2 : 8 + (i % 2) * 4;
    const x = 31 + random(5) - 2;
    p.poly(leaves[0], [
      [x - w, y + 7],
      [x - 4, y - 3],
      [x + 3, y - 5],
      [x + w, y + 4],
      [x + w - 3, y + 11],
      [x - 3, y + 13],
    ]);
    p.poly(leaves[1], [
      [x - w + 1, y + 5],
      [x - 3, y - 3],
      [x + 3, y - 4],
      [x + w - 3, y + 3],
      [x + 2, y + 8],
      [x - w + 3, y + 9],
    ]);
    p.line(leaves[2], x - w + 3, y + 4, x - 2, y - 1);
    for (let n = 0; n < 19; n++)
      p.box(
        leaves[2 + random(2)],
        x - 4 + random(9),
        y + random(5),
        1 + random(2),
      );
  }
}
// Window on the receding right façade; sill, glass, reflection and frame.
function rightWindow(p: Pixels, x: number, y: number, width: number, height: number, lit = false) {
  const fall = Math.floor(width / 2);
  p.poly("#202a29", [[x,y],[x+width,y-fall],[x+width,y-fall+height],[x,y+height]]);
  p.poly(lit ? "#b69b60" : "#405759", [[x+1,y+1],[x+width-1,y-fall+2],[x+width-1,y-fall+height-1],[x+1,y+height-1]]);
  p.line("#768b80", x+1,y+2,x+width-1,y-fall+3);
  p.line("#26312e", x+Math.floor(width/2),y,x+Math.floor(width/2),y+height-2);
  p.line("#a3997d", x-1,y+height,x+width+1,y-fall+height);
}
function opening(
  p: Pixels,
  x: number,
  y: number,
  w: number,
  h: number,
  glow: string,
) {
  p.poly(black, [
    [x, y],
    [x + w, y + Math.floor(w / 2)],
    [x + w, y + h + Math.floor(w / 2)],
    [x, y + h],
  ]);
  p.line(glow, x + 1, y + 2, x + w - 1, y + 1 + Math.floor(w / 2));
  p.line(glow, x + Math.floor(w / 2), y + 3, x + Math.floor(w / 2), y + h - 1);
}
function masonry(
  p: Pixels,
  x: number,
  foot: number,
  w: number,
  d: number,
  h: number,
  colors: Ramp,
) {
  p.slab(x, foot, w, d, h, colors);
  for (let row = 3; row < h - 2; row += 4) {
    p.line(colors[0], x - w, foot - d - h + row, x - 1, foot - h + row);
    for (let col = 2 + (row % 3); col < w; col += 5)
      p.box(
        colors[3],
        x - w + col,
        foot - d - h + row + Math.floor((col * d) / w) + 1,
        2,
      );
    p.line("#252b2a", x + 1, foot - h + row, x + w - 1, foot - d - h + row);
  }
}
function roof(p: Pixels, x: number, y: number, w: number) {
  p.poly(rust[0], [
    [x - w - 2, y - 7],
    [x, y - 24],
    [x + w + 2, y - 8],
    [x, y + 3],
  ]);
  p.poly(rust[2], [
    [x - w - 2, y - 8],
    [x - 8, y - 22],
    [x + w + 2, y - 9],
    [x, y - 1],
  ]);
  p.poly(rust[1], [
    [x - w - 2, y - 8],
    [x - 8, y - 22],
    [x, y - 29],
    [x + w + 2, y - 9],
  ]);
  for (let i = 0; i < 5; i++) {
    const a = x - w + 3 + i * 4;
    p.line(rust[1], a, y - 8 - i * 2, a + w - 6, y - 4 - i * 2);
    p.box(rust[3], a + 4, y - 9 - i * 2, 3);
  }
}
function mast(p: Pixels, x: number, y: number, height: number, lamp: string) {
  p.line(tin[0], x, y, x + 2, y - height, 3);
  p.line(tin[3], x + 1, y - 1, x + 3, y - height);
  for (let i = 6; i < height - 2; i += 6)
    p.line(tin[2], x - 3, y - i, x + 7, y - i);
  p.box(lamp, x + 2, y - height - 2, 3, 2);
}
const buildings: Record<string, [Ramp, string, number]> = {
  fabrica:[tin,amber,19],
  refugio_oculto:[cedar,amber,12],
  casa:[cedar,amber,14],
  masoveria:[stone,amber,16],
  tunel:[tin,teal,14],
  hospital:[chalk,teal,19],
  estacion:[stone,amber,18],
  cementerio:[stone,amber,13],
  masia: [stone, amber, 19],
  radio: [rust, amber, 16],
  fuel: [tin, amber, 16],
  shelter: [cedar, amber, 14],
  central: [ink, teal, 15],
  research: [chalk, teal, 17],
  relay: [tin, red, 10],
  evacuation: [cedar, red, 15],
  farmacia: [chalk, teal, 12],
  mercado: [stone, amber, 14],
};
function building(p: Pixels, kind: string) {
  const [colors, signal, w] = buildings[kind];
  const foot = 49,
    d = Math.round(w / 2);
  const h = kind === "masia" ? 20 : 13;
  // The pad follows the ground plane and meets both faces of the footing.
  p.poly("#34382f", [
    [7, 41],
    [32, 28],
    [57, 41],
    [32, 54],
  ]);
  p.poly("#62604b", [
    [11, 42],
    [32, 31],
    [53, 42],
    [32, 53],
  ]);
  p.slab(32, foot + 3, w + 2, d + 2, 4, foundation);
  p.line("#2a2d24", 32, 52, 33 + w, 51 - d);
  p.line("#9b8c6a", 30 - w, 51 - d, 32, 52);
  masonry(p, 32, foot, w, d, h, colors);
  opening(
    p,
    34 - w,
    foot - d - h + 4,
    5,
    6,
    kind === "masia" ? amber : colors[0],
  );
  opening(p, 24, foot - h - 1, 5, 10, signal);
  p.line(colors[3], 37, foot - h + 5, 31 + w, foot - d - h + 6);
  rightWindow(p, 35, foot - h + 4, 6, 6, kind === "masia");
  if (w >= 15) rightWindow(p, 43, foot - h, 5, 6, kind === "research");
  // Damp masonry, chipped render, and drainage at the ground contact.
  for (let i = 0; i < 5; i++) {
    const x = 35 + i * 2;
    const y = foot - Math.floor((x - 32) / 2) - 2;
    p.box(i % 2 ? "#69684b" : "#363f33", x, y, 2, 2);
  }
  p.line("#383e35", 33, foot, 32 + w, foot - d);
  p.box("#7d7158", 25, foot - 1, 5, 2);
  if (["masia", "shelter"].includes(kind)) {
    roof(p, 32, foot - h, w);
    p.box(stone[0], 22, foot - h - 24, 4, 10);
    p.box(stone[2], 21, foot - h - 25, 6, 2);
  } else {
    p.slab(32, foot - h, w + 2, d + 1, 3, kind === "radio" ? rust : colors);
    p.line(signal, 33, foot - h - 1, 31 + w, foot - d - h);
  }
  switch (kind) {
    case "fabrica":
      p.box("#394745",13,32,12,10);for(let i=0;i<4;i++)p.line("#657573",14,33+i*2,24,38+i);p.line("#b9a15f",14,43,29,48,2);p.box("#6c6d59",43,12,4,14);break;
    case "refugio_oculto":
      p.box("#5f7050",16,29,9,5);p.line("#a39369",18,32,25,36,2);p.box("#565f49",40,43,5,3);break;
    case "casa":
      p.box("#5c765e",18,27,6,6);p.line("#c4b38d",18,29,23,29);p.line("#564936",22,40,30,44,2);break;
    case "masoveria":
      p.box("#776747",17,37,8,7);p.line("#c3ac78",18,38,24,41);p.box("#687e5e",42,39,4,4);break;
    case "tunel":
      p.box("#172626",18,30,13,12);p.line("#89988e",18,29,31,29,2);p.line("#b8aa70",20,42,29,45,2);break;
    case "hospital":
      p.box("#c6d3bc",18,22,10,9);p.box(red,22,23,2,7);p.box(red,20,25,6,2);
      p.line(teal,35,34,48,27,2);p.box("#354847",20,42,5,4);
      break;
    case "estacion":
      p.poly("#5f5541",[[9,38],[23,31],[38,39],[25,47]]);
      p.line("#b9a77d",9,38,25,47,2);p.line("#454238",10,38,10,48,2);
      p.box("#c1ad79",39,31,9,5);p.box("#353a32",42,33,3,1);
      break;
    case "cementerio":
      p.line("#8c8974",32,7,32,18,3);p.line("#8c8974",28,11,38,11,2);
      p.box("#444a3c",16,42,5,8);p.box("#797d67",17,41,3,2);
      break;
    case "masia":
      // Shutters, boarded door, old stone stoop and rainwater barrel.
      p.line("#32291f", 15, 27, 15, 35, 3);
      p.line("#8c6844", 17, 28, 17, 34);
      p.line("#483f2e", 25, 36, 28, 38, 2);
      p.line("#8a7651", 25, 39, 28, 37);
      p.slab(32, 54, 6, 3, 2, foundation);
      p.box("#263631", 44, 39, 4, 7);
      p.box("#577268", 44, 38, 4, 2);
      p.box("#9c9974", 45, 39, 1, 3);
      break;
    case "radio":
      for (const x of [15, 21]) {
        p.box(rust[1], x, 37, 4, 8);
        p.box(amber, x + 1, 38, 2, 2);
      }
      p.box(rust[2], 47, 18, 3, 22);
      p.box("#e2be87", 43, 16, 9, 4);
      p.box("#6c352c", 44, 17, 7, 2);
      p.line("#252c2a", 19, 40, 20, 45);
      p.line("#252c2a", 25, 40, 26, 45);
      p.poly("#626c65", [[11,32],[25,25],[37,31],[23,38]]);
      p.line("#c3b292", 11,32,23,38,2);
      p.line("#484e48", 12,33,12,43,2);
      p.line("#484e48", 23,38,23,48,2);
      break;
    case "fuel":
      for (let i = 0; i < 4; i++)
        p.line(tin[2], 19, 35 + i * 2, 28, 39 + i * 2);
      p.box(amber, 38, 37, 4, 5);
      p.line("#1f292a", 22, 36, 22, 46, 2);
      p.line("#9b9b81", 20, 34, 29, 38, 2);
      p.box("#9a6948", 36, 42, 6, 3);
      p.line("#252f2c", 37, 44, 40, 44);
      break;
    case "central":
      mast(p, 40, 26, 19, teal);
      p.box("#293332", 22, 34, 7, 5);
      p.box("#718c84", 23, 35, 4, 1);
      p.line("#303a38", 39, 18, 30, 29);
      p.line("#7a8171", 39, 18, 31, 27);
      break;
    case "shelter":
      mast(p, 43, 24, 17, red);
      break;
    case "relay":
      mast(p, 43, 44, 38, red);
      p.line(tin[3], 46, 6, 53, 44);
      p.line(tin[3], 31, 17, 55, 17);
      p.line(tin[3], 36, 27, 54, 27);
      break;
    case "research":
      for (let i = 0; i < 3; i++) p.box(teal, 36 + i * 4, 36 - i * 2, 3, 3);
      p.box(chalk[3], 24, 32, 7, 3);
      p.box("#353e41", 26, 33, 3, 1);
      p.poly("#344b4d", [[19,23],[30,17],[37,20],[26,26]]);
      for (let i = 0; i < 3; i++) p.line("#72888a", 22+i*3, 23-i, 26+i*3, 25-i);
      p.line("#b8c5a6", 34, 31, 36, 36, 2);
      break;
    case "evacuation":
      p.box(red, 15, 27, 12, 6);
      p.box("#e1c1a2", 18, 29, 6);
      p.box("#e1c1a2", 21, 28, 1, 3);
      p.line(red, 49, 41, 49, 13);
      p.box(rust[2], 50, 13, 6, 4);
      break;
    case "farmacia":
      p.box(teal, 17, 31, 7, 2);
      p.box(teal, 19, 29, 2, 6);
      break;
    case "mercado":
      for (let i = 0; i < 6; i++)
        p.box(
          i % 2 ? amber : rust[2],
          14 + i * 3,
          33 + Math.floor(i * 1.5),
          3,
          3,
        );
      break;
  }
}
function car(p: Pixels, direction: number, wreck = false) {
  shadow(p, 15);
  const angle = (direction * Math.PI) / 4;
  const point = (a: number, b: number, h = 0): Point => {
    const x = a * Math.cos(angle) - b * Math.sin(angle),
      y = a * Math.sin(angle) + b * Math.cos(angle);
    return [32 + Math.round((x - y) * 16), 48 + Math.round((x + y) * 8) - h];
  };
  const hull = (
    color: string,
    nose: number,
    tail: number,
    w: number,
    h: number,
  ) =>
    p.poly(color, [
      point(nose, -w, h),
      point(nose, w, h),
      point(tail, w, h),
      point(tail, -w, h),
    ]);
  for (const a of [-0.42, 0.39])
    for (const b of [-0.33, 0.33]) {
      const [x, y] = point(a, b);
      p.box(black, x - 2, y - 2, 5, 4);
      p.box(tin[2], x, y - 1, 2);
    }
  hull(black, 0.69, -0.69, 0.35, 1);
  hull(wreck ? rust[1] : "#365451", 0.66, -0.67, 0.35, 3);
  hull(wreck ? rust[2] : "#729286", 0.65, -0.65, 0.33, 5);
  hull("#2a4046", 0.25, -0.47, 0.28, 7);
  hull(wreck ? stone[1] : "#a1b5a0", 0.05, -0.35, 0.23, 9);
  // Door seams, reflections, windscreen and period bumpers follow heading.
  for (const side of [-0.32, 0.32]) {
    const a=point(-0.02,side,5), b=point(-0.02,side,2);
    p.line("#263a39",a[0],a[1],b[0],b[1]);
    const c=point(-0.32,side,6);
    p.box(wreck ? "#683b32" : "#d0c3a0",c[0],c[1],2);
  }
  const screenA=point(0.24,-0.23,7), screenB=point(0.24,0.23,7);
  p.line("#95afb0", screenA[0],screenA[1],screenB[0],screenB[1]);
  if (wreck) {
    const dent=point(0.49,0.1,5);
    p.box("#522e2a",dent[0]-1,dent[1],4,2);
    p.line("#9d825e",dent[0],dent[1]-1,dent[0]+3,dent[1]+1);
  }
  for (const side of [-0.25, 0.25]) {
    const [fx, fy] = point(0.64, side, 4);
    const [bx, by] = point(-0.64, side, 4);
    p.box(wreck ? stone[0] : amber, fx, fy, 2);
    p.box(red, bx, by, 2);
  }
}
function fieldScene(p: Pixels, id: string, used: boolean) {
  if(id==="elisenda"||id==="miquel"){
    shadow(p,10,49);
    p.slab(32,49,9,5,4,cedar);
    p.poly(used?"#555e4b":"#887d55",[[19,41],[30,31],[43,39],[32,47]]);
    p.line("#b1a77a",19,41,30,31);p.line("#665e43",30,31,43,39);
    if(!used){
      p.box("#252d2a",43,41,6,9);p.box(id==="elisenda"?"#a5bba9":"#9d8760",43,39,6,7);
      p.box("#bf9976",44,34,4,5);p.box("#493e31",44,33,4,2);
      p.box(id==="elisenda"?red:amber,45,41,2,2);
    }
    return;
  }
  if(id==="autobus"){
    shadow(p,19,49);p.slab(32,49,17,7,10,rust);
    p.line("#c0a367",17,35,33,43,3);p.line("#394d4d",33,42,47,34,4);
    for(let i=0;i<4;i++){p.box("#293b3a",20+i*4,33+i*2,3,4);p.box("#99aaa0",20+i*4,33+i*2,3,1);}
    p.box("#1c2221",19,48,5,4);p.box("#1c2221",41,45,5,4);if(used)p.box("#292d2a",43,40,4,5);return;
  }
  if(id==="torreta"){
    shadow(p,10,49);for(const x of [25,38])p.line("#83765a",x,28,x,49,2);
    p.slab(32,33,10,5,7,cedar);p.slab(32,25,11,6,2,tin);
    p.line("#9f9873",39,48,39,31,2);for(let y=34;y<48;y+=3)p.line("#9f9873",39,y,42,y);
    if(!used)p.box(amber,28,30,3,2);return;
  }
  if(id==="escondite"){
    shadow(p,7,49);p.slab(32,49,7,4,used?2:5,used?tin:cedar);
    p.poly(used?"#303b32":"#6c7557",[[24,43],[32,39],[41,43],[32,48]]);p.line("#898f6c",25,43,32,46);return;
  }
  if (id === "ambulancia" || id === "furgon") {
    shadow(p, 18, 49);
    const medical = id === "ambulancia";
    const body: Ramp = medical ? chalk : tin;
    p.slab(32,48,15,6,9,body);
    p.poly("#233438",[[21,36],[31,30],[40,34],[32,39]]);
    p.line("#b6c1af",22,36,31,31);
    p.poly(medical ? "#afb7aa" : "#63776f",[[32,40],[45,34],[45,41],[32,47]]);
    p.line(medical ? "#a64b3d" : "#d6ac6c",33,43,44,37,2);
    if (medical) {
      p.box("#ad483a",37,38,2,6); p.box("#ad483a",35,40,6,2);
      p.box("#839caa",25,30,4,2); p.box("#a9c8ce",30,31,4,2);
    } else {
      p.box("#718280",34,38,6,3); p.box("#2a393a",35,39,4,1);
    }
    for (const [x,y] of [[19,45],[29,51],[42,43]]) {
      p.box("#151b1c",x,y,5,4); p.box("#797d71",x+1,y+1,2,2);
    }
    p.box("#a75b46",44,42,2,2);
    if (used) p.poly("#252c2a",[[18,36],[23,38],[23,46],[18,44]]);
    return;
  }
  shadow(p, 10, 50);
  if (id === "caseta") {
    p.slab(32,50,10,5,14,cedar);
    p.slab(32,36,12,6,3,tin);
    opening(p,24,36,5,8,used ? "#515849" : amber);
    rightWindow(p,35,39,5,5,!used);
    p.box("#847d62",21,45,5,2);
  } else {
    p.slab(32,49,10,5,7,tin);
    for(let i=0;i<4;i++) p.line("#262f2e",24,40+i,30,43+i);
    p.box("#a38c53",35,39,5,3);
    p.box("#313f37",37,35,2,4);
    if(!used) { p.slab(43,49,3,2,6,rust); p.box(amber,42,40,3,1); }
  }
}

function container(p: Pixels, kind: string, used: boolean) {
  const ramp = used
    ? tin
    : kind === "fuel"
      ? rust
      : kind === "medicine" || kind === "med"
        ? chalk
        : cedar;
  shadow(p, 7);
  p.slab(32, 49, 6, 3, used ? 2 : 5, ramp);
  if (used) {
    p.poly(black, [
      [27, 45],
      [32, 42],
      [37, 45],
      [32, 47],
    ]);
    return;
  }
  p.box(kind === "medicine" || kind === "med" ? red : amber, 31, 43, 3, 2);
  if (kind === "ammo") p.line(amber, 27, 44, 30, 46);
}

// Flat floor details remain below actors; no new collision geometry.
function roomDetail(p: Pixels, kind: string) {
  switch(kind) {
    case "paper":
      p.poly("#a89b77",[[25,45],[31,42],[39,46],[33,50]]);
      p.line("#5c5b4b",28,45,34,48);p.line("#6b6654",31,44,36,46);
      p.poly("#c9bc95",[[22,48],[26,46],[30,48],[26,50]]);
      break;
    case "glass":
      for(const [x,y] of [[22,47],[27,44],[31,49],[35,46],[39,49],[41,44]]){
        p.poly("#718f89",[[x,y],[x+3,y-2],[x+2,y+2]]);
        p.box("#b2ccc0",x+1,y-1);
      }
      break;
    case "medicine":
      p.poly("#9aab92",[[26,44],[32,41],[39,45],[33,48]]);
      p.line("#a75443",29,44,34,46);p.box("#a75443",32,43,1,4);
      p.box("#a5aa7d",24,48,3,2);p.box("#c6be91",35,49,3,1);
      break;
    case "bottle":
      p.line("#7c8971",25,47,30,44,3);p.box("#b0a57b",29,43,2,2);
      p.line("#465a4e",35,48,40,45,2);p.box("#9a9f7d",40,44,2,2);
      break;
    case "basket":
      p.poly("#5e4936",[[23,46],[32,42],[41,46],[32,51]]);
      p.line("#b29764",23,46,32,50,2);p.line("#9f8050",32,50,41,46,2);
      for(let i=0;i<4;i++)p.line("#8c7449",27+i*3,45+i%2,27+i*3,48);
      p.line("#aa9160",28,45,36,46);
      break;
    case "tools":
      p.line("#838f87",25,48,35,43,2);p.box("#b6b9a2",34,42,3,3);
      p.line("#8a593d",31,49,39,47,2);p.box("#a0a999",39,46,2,2);
      break;
    case "oil":
      p.poly("#232e2e",[[21,47],[28,43],[34,44],[42,48],[34,51],[26,50]]);
      p.line("#55635d",25,47,32,45);p.line("#6d7167",34,49,38,47);
      break;
    case "cable":
      p.line("#232a29",22,46,28,43,2);p.line("#232a29",28,43,35,47,2);
      p.line("#232a29",35,47,40,44,2);p.line("#a88a53",23,46,28,44);
      p.box("#b5a16f",40,43,3,2);
      break;
  }
}
function fixture(p: Pixels, kind: string, variant: number) {
  if(kind==="fabrica"){
    p.slab(32,49,12,5,11,tin);p.line("#b4a16e",22,35,32,40,2);p.box("#353c38",35,36,5,6);p.box(red,36,37,2,2);return;
  }
  if(kind==="refugio_oculto"){
    p.slab(32,49,10,5,5,cedar);p.slab(32,44,10,5,2,chalk);p.box("#b2a57d",24,36,6,3);return;
  }
  if(kind==="casa"||kind==="masoveria"){
    p.slab(32,49,10,5,8,cedar);p.slab(32,40,11,5,2,kind==="casa"?chalk:cedar);
    p.box("#b2a17d",25,36,5,3);p.box("#847a59",35,42,3,4);return;
  }
  if(kind==="tunel"){
    p.slab(32,49,10,5,10,tin);p.line("#88a09c",23,35,32,40,3);p.box("#b4a170",35,37,4,4);return;
  }
  if(kind==="hospital"){
    p.slab(32,49,12,5,5,tin);p.slab(32,44,11,5,2,chalk);
    p.box("#c9d0b6",25,36,9,4);p.line("#718c84",34,41,41,37,2);
    p.line("#354544",23,39,23,48,2);p.line("#354544",39,45,39,50,2);return;
  }
  if(kind==="estacion"){
    p.slab(32,49,12,5,6,cedar);p.line("#b0a58b",22,39,41,48,3);
    p.line("#635944",22,35,41,44,2);p.box("#776c51",28,40,4,4);return;
  }
  if(kind==="cementerio"){
    p.slab(32,49,10,5,11,cedar);p.line("#ae9b72",23,36,32,41,2);
    p.line("#828b7d",26,35,34,44,2);p.box("#71614b",34,39,4,6);return;
  }
  if (kind === "taller" && variant === 1) {
    car(p, 1, true);
    return;
  }
  shadow(p, 10);
  if (kind === "farmacia" && variant === 1) {
    p.slab(32,49,11,5,11,chalk);
    p.slab(32,38,12,6,2,chalk);
    for(let i=0;i<4;i++) {
      p.box("#d3c7ac",24+i*3,34+i%2,2,4);
      p.box(i%2 ? teal : red,24+i*3,35+i%2,2,1);
    }
    p.box("#4c6a62",32,44,8,3);
    return;
  }
  if (kind === "laboratorio" && variant === 2) {
    // Centrifuge and sample cabinet.
    p.slab(32,49,10,5,8,chalk);
    p.slab(32,39,5,3,5,tin);
    p.poly("#718f91",[[27,32],[32,30],[37,33],[32,36]]);
    p.box("#c6d5bd",31,33,2);
    p.box("#bc8253",38,39,3,2);
    return;
  }
  if(kind==="mercado" && variant===2){
    p.slab(32,49,10,5,12,cedar);
    for(let i=0;i<3;i++){
      p.line("#382e2a",22,36+i*4,32,41+i*4,2);
      for(let j=0;j<3;j++)p.box([amber,teal,rust[2]][(i+j)%3],24+j*3,35+i*4+j,2,2);
    }
    return;
  }
  if(kind==="evacuacion" && variant!==1){
    p.slab(32,49,12,5,5,tin);
    p.line("#b6b7a3",22,38,41,47,3);
    for(let i=0;i<3;i++){p.box("#5c645e",23+i*6,39+i*2,4,5);p.box("#989c82",24+i*6,39+i*2,3,1);}
    p.box("#a07c4c",36,46,5,4);
    return;
  }
  const ramp =
    kind === "laboratorio" || kind === "farmacia"
      ? chalk
      : kind === "central" || kind === "repetidor"
        ? ink
        : kind === "taller"
          ? tin
          : cedar;
  const height = kind === "laboratorio" || kind === "evacuacion" ? 7 : 12;
  p.slab(32, 49, 10, 5, height, ramp);
  switch (kind) {
    case "central":
    case "repetidor":
      for (let i = 0; i < 4; i++) {
        p.line(tin[0], 23, 34 + i * 3, 31, 38 + i * 3);
        p.box(i % 2 ? teal : red, 26, 36 + i * 3);
      }
      if (kind === "repetidor") p.line(amber, 29, 35, 40, 46);
      break;
    case "laboratorio":
      for (let i = 0; i < 3; i++) {
        p.box(teal, 27 + i * 3, 35 + (i % 2), 2, 4);
        p.box(chalk[3], 27 + i * 3, 34 + (i % 2), 2);
      }
      p.box(black, 35, 37, 5, 3);
      break;
    case "evacuacion":
      p.line(red, 22, 43, 32, 47, 2);
      p.box(chalk[3], 30, 35, 6, 3);
      break;
    case "farmacia":
    case "mercado":
      for (let i = 0; i < 5; i++) {
        p.box(
          [amber, teal, red][(i + variant) % 3],
          23 + i * 3,
          34 + (i % 2),
          2,
          4,
        );
        p.box(ramp[0], 23 + i * 2, 39 + i, 2);
      }
      break;
    default:
      p.line(amber, 24, 35, 32, 39);
      p.box(rust[2], 34, 37, 4, 3);
  }
}

export function buildWorldAtlas(textures: Phaser.Textures.TextureManager) {
  if (textures.exists(WORLD_ATLAS))
    return textures.get(WORLD_ATLAS) as Phaser.Textures.CanvasTexture;
  const entries: [string, Painter][] = [];
  for (const axis of [-1, 1]) {
    entries.push([
      `road-mark:${axis}`,
      (p) => {
        floor(p, "road", axis + 2);
        p.line("#8c805f", 26, 32 - 3 * axis, 37, 32 + 2 * axis, 2);
        p.line("#b7a175", 27, 32 - 3 * axis, 34, 32 + axis);
      },
    ]);
  }

  for (const kind of Object.keys(floors)) {
    for (let v = 0; v < 6; v++)
      entries.push([`floor:${kind}:${v}`, (p) => floor(p, kind, v)]);
    if (["grass", "woods", "verge", "road", "fringe"].includes(kind)) continue;
    for (let v = 0; v < 3; v++)
      entries.push([`fixture:${kind}:${v}`, (p) => fixture(p, kind, v)]);
    for (const axis of [-1, 1])
      for (const high of [false, true]) {
        entries.push([
          `wall:${kind}:${axis}:${Number(high)}`,
          (p) => {
            const h = high ? 17 : 4,
              x = 32 + 16 * axis,
              y = 48;
            const ramp = floors[kind];
            p.poly(ramp[0], [
              [32, y],
              [x, y + 8],
              [x, y + 8 - h],
              [32, y - h],
            ]);
            p.line(ramp[3], 32, y - h, x, y + 8 - h);
            p.line(ramp[2], 32, y - h + 2, x, y + 10 - h);
            if (high) {
              p.line(ramp[1], 32, y - 6, x, y + 2, 2);
              p.box(black, 30 + 8 * axis, y - 9, 4, 3);
              p.box(
                kind === "laboratorio" || kind === "central" ? teal : ramp[2],
                30 + 8 * axis,
                y - 9,
                2,
              );
            }
          },
        ]);
      }
  }
  for(const kind of ["paper","glass","medicine","bottle","basket","tools","oil","cable"])
    entries.push([`detail:${kind}`,p=>roomDetail(p,kind)]);
  for (const kind of Object.keys(buildings))
    entries.push([`building:${kind}`, (p) => building(p, kind)]);
  for (const id of ["ambulancia","furgon","caseta","generador","autobus","torreta","escondite","elisenda","miquel"])
    for(const used of [false,true]) entries.push([`field:${id}:${Number(used)}`,p=>fieldScene(p,id,used)]);
  for(let v=0;v<4;v++) entries.push([`scrub:${v}`,p=>{
    shadow(p,8,49);
    const random=rng(123+v*917);
    for(let i=0;i<18;i++){
      const x=22+random(20),y=45+random(4),h=2+random(5);
      p.line(["#526246","#817951","#344a38","#a38a59"][random(4)],x,y,x+(i%3-1),y-h);
    }
    for(let i=0;i<6;i++)p.box("#b09964",26+random(12),42+random(6));
  }]);
  for (let v = 0; v < 3; v++) {
    entries.push([
      `stone-wall:${v}`,
      (p) => {
        shadow(p, 17, 50);
        p.slab(32, 51, 15, 7, 7 + v, [
          "#353d36",
          "#575744",
          "#6c6a53",
          "#817b61",
        ]);
        for (let i = 0; i < 5; i++) {
          const x = 19 + i * 5;
          p.box(i % 2 ? stone[2] : stone[0], x, 39 + ((i + v) % 4), 3, 2);
        }
        p.box("#59694d", 26 + v * 3, 39, 4, 2);
      },
    ]);
    entries.push([`tree:${v}`, (p) => trees(p, v)]);
  }
  for (let v = 0; v < 8; v++) entries.push([`car:${v}`, (p) => car(p, v)]);
  for (let v = 0; v < 4; v++)
    entries.push([`wreck:${v}`, (p) => car(p, v * 2, true)]);
  for (const kind of ["food", "fuel", "materials", "medicine", "ammo", "med"])
    for (const used of [false, true])
      entries.push([
        `crate:${kind}:${Number(used)}`,
        (p) => container(p, kind, used),
      ]);
  entries.push(
    [
      "lamp",
      (p) => {
        shadow(p, 5);
        p.line(tin[0], 31, 48, 31, 23, 2);
        p.line(tin[3], 32, 46, 32, 23);
        p.line(tin[2], 31, 23, 39, 23, 2);
        p.box(amber, 37, 25, 4, 2);
      },
    ],
    [
      "barrier",
      (p) => {
        shadow(p, 10);
        p.line(cedar[0], 25, 38, 25, 49, 2);
        p.line(cedar[0], 39, 43, 39, 54, 2);
        p.line(cedar[2], 22, 40, 41, 49, 2);
        p.line(amber, 24, 41, 28, 43);
        p.line(amber, 34, 46, 38, 48);
      },
    ],
    [
      "rubble",
      (p) => {
        shadow(p, 8);
        p.slab(30, 50, 5, 3, 3, stone);
        p.slab(36, 48, 3, 2, 2, tin);
      },
    ],
    [
      "garden",
      (p) => {
        shadow(p, 8);
        p.slab(32, 49, 7, 3, 2, cedar);
        for (let i = 0; i < 4; i++)
          p.line("#7e8752", 27 + i * 3, 45 + (i % 2), 27 + i * 3, 43 + (i % 2));
      },
    ],
    [
      "infirmary",
      (p) => {
        shadow(p, 5);
        p.box(chalk[3], 29, 45, 7, 6);
        p.box(red, 32, 46, 1, 4);
        p.box(red, 31, 47, 3, 2);
      },
    ],
    [
      "corpse",
      (p) => {
        shadow(p, 7);
        p.line("#633a34", 25, 48, 36, 51, 2);
        p.line(tin[1], 27, 46, 35, 49, 3);
        p.box("#82795e", 36, 47, 3, 3);
      },
    ],
  );
  const atlas = textures.createCanvas(
    WORLD_ATLAS,
    CELL * COLUMNS,
    CELL * Math.ceil(entries.length / COLUMNS),
  )!;
  entries.forEach(([name, draw], i) => {
    const x = (i % COLUMNS) * CELL,
      y = Math.floor(i / COLUMNS) * CELL;
    atlas.context.save();
    atlas.context.translate(x, y);
    atlas.context.beginPath();
    atlas.context.rect(0, 0, CELL, CELL);
    atlas.context.clip();
    draw(new Pixels(atlas.context));
    atlas.context.restore();
    atlas.add(name, 0, x, y, CELL, CELL);
  });
  atlas.refresh();
  atlas.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return atlas;
}
