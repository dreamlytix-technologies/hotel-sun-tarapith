/**
 * The Tara Ma temple drawn from its real front: battered brick-red walls, three arches,
 * curved cornice bands in white, green and yellow, a pale curved roof and a small tower.
 * Two canvases: the painted building, and only its lamps (so the sky shader can light them after dark).
 */
export const SIZE = 1024;

const RED = "#9c1f23", DEEP = "#741519", YELLOW = "#f3bd25", GREEN = "#178258", WHITE = "#f4f1ea", ROOF = "#c3cfd8";

type Ctx = CanvasRenderingContext2D;

function canvas(): [HTMLCanvasElement, Ctx] {
  const c = document.createElement("canvas");
  c.width = c.height = SIZE;
  return [c, c.getContext("2d")!];
}

/** Cusped arch standing on y, centred on x. */
function arch(c: Ctx, x: number, y: number, w: number, h: number) {
  const r = w / 2;
  c.beginPath();
  c.moveTo(x - r, y);
  c.lineTo(x - r, y - h + r);
  c.quadraticCurveTo(x - r, y - h + r * 0.25, x - r * 0.35, y - h + r * 0.12);
  c.lineTo(x, y - h - r * 0.22);
  c.lineTo(x + r * 0.35, y - h + r * 0.12);
  c.quadraticCurveTo(x + r, y - h + r * 0.25, x + r, y - h + r);
  c.lineTo(x + r, y);
  c.closePath();
}

/** One curved band of the cornice, following the bow of the Bengal roof. */
function band(c: Ctx, y: number, half: number, bow: number, thick: number, colour: string) {
  c.beginPath();
  c.moveTo(512 - half, y);
  c.quadraticCurveTo(512, y - bow * 2, 512 + half, y);
  c.lineWidth = thick;
  c.strokeStyle = colour;
  c.stroke();
}

export function drawTemple(): { paint: HTMLCanvasElement; lamps: HTMLCanvasElement } {
  const [paint, c] = canvas();
  const [lamps, l] = canvas();
  const base = 1024;

  // Plinth
  c.fillStyle = "#d9d4c8";
  c.fillRect(96, base - 44, 832, 44);
  c.fillStyle = "#b9b2a3";
  c.fillRect(96, base - 22, 832, 4);
  c.fillRect(96, base - 44, 832, 4);

  // Roof behind the cornice
  const roof = c.createLinearGradient(170, 0, 860, 0);
  roof.addColorStop(0, "#e6edf1");
  roof.addColorStop(0.55, ROOF);
  roof.addColorStop(1, "#8fa0ae");
  c.fillStyle = roof;
  c.beginPath();
  c.moveTo(140, 520);
  c.bezierCurveTo(250, 420, 410, 350, 462, 236);
  c.lineTo(562, 236);
  c.bezierCurveTo(614, 350, 774, 420, 884, 520);
  c.quadraticCurveTo(512, 400, 140, 520);
  c.fill();
  c.strokeStyle = "rgba(60,80,100,.28)";
  c.lineWidth = 3;
  for (const t of [-0.62, -0.3, 0, 0.3, 0.62]) {
    c.beginPath();
    c.moveTo(512 + t * 80, 240);
    c.quadraticCurveTo(512 + t * 190, 370, 512 + t * 560, 470 + Math.abs(t) * 30);
    c.stroke();
  }

  // Walls, slightly battered
  c.fillStyle = RED;
  c.beginPath();
  c.moveTo(184, 520);
  c.quadraticCurveTo(512, 404, 840, 520);
  c.lineTo(868, base - 44);
  c.lineTo(156, base - 44);
  c.closePath();
  c.fill();

  // Brick relief
  c.save();
  c.clip();
  c.fillStyle = "rgba(0,0,0,.11)";
  for (let y = 540; y < base - 44; y += 15) c.fillRect(150, y, 724, 3);
  c.restore();

  // Corner columns with white beads
  for (const s of [-1, 1]) {
    for (const [d, w] of [[318, 26], [268, 18]] as const) {
      c.fillStyle = DEEP;
      c.beginPath();
      c.moveTo(512 + s * (d - 6) - w / 2, 540);
      c.lineTo(512 + s * (d - 6) + w / 2, 540);
      c.lineTo(512 + s * (d + 10) + w / 2, base - 44);
      c.lineTo(512 + s * (d + 10) - w / 2, base - 44);
      c.fill();
      c.fillStyle = WHITE;
      for (let y = 556; y < base - 60; y += 34) {
        c.fillRect(512 + s * (d - 6 + ((y - 540) / 440) * 16) - w / 2 - 2, y, w + 4, 5);
      }
    }
  }

  // Cornice bands, top to bottom
  band(c, 530, 372, 62, 22, WHITE);
  band(c, 546, 360, 62, 6, "#7f8b94");
  band(c, 562, 322, 60, 16, GREEN);
  band(c, 580, 318, 59, 14, WHITE);
  band(c, 600, 250, 46, 18, YELLOW);
  band(c, 618, 248, 45, 10, GREEN);
  band(c, 636, 246, 44, 18, WHITE);
  band(c, 656, 244, 43, 12, YELLOW);
  // White lace under the bands
  c.fillStyle = WHITE;
  for (let i = -15; i <= 15; i++) {
    const t = i / 15.5;
    c.beginPath();
    c.arc(512 + t * 238, 662 - 43 * (1 - t * t), 8, 0, Math.PI);
    c.fill();
  }

  // Three panels and arches
  for (const [x, top] of [[-160, 706], [0, 676], [160, 706]] as const) {
    c.strokeStyle = YELLOW;
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(512 + x - 70, base - 190);
    c.lineTo(512 + x - 70, top + (x < 0 ? 12 : 4));
    c.lineTo(512 + x + 70, top + (x > 0 ? 12 : 4) - (x === 0 ? 0 : x < 0 ? 12 : 0));
    c.lineTo(512 + x + 70, base - 190);
    c.stroke();
    // carved relief suggested by small marks
    c.fillStyle = "rgba(0,0,0,.2)";
    for (let i = 0; i < 24; i++) c.fillRect(512 + x - 54 + (i % 6) * 19, top + 32 + Math.floor(i / 6) * 24, 10, 10);
    arch(c, 512 + x, base - 44, 98, 186);
    c.fillStyle = "#1c0b0d";
    c.fill();
    c.lineWidth = 11;
    c.strokeStyle = YELLOW;
    c.stroke();

    arch(l, 512 + x, base - 44, 90, 178);
    const g = l.createRadialGradient(512 + x, base - 70, 8, 512 + x, base - 90, 130);
    g.addColorStop(0, "#fff2c4");
    g.addColorStop(0.4, "#ffb13d");
    g.addColorStop(1, "#8a2c08");
    l.fillStyle = g;
    l.fill();
  }

  // Tower on the roof
  c.fillStyle = WHITE;
  c.fillRect(454, 222, 116, 18);
  c.fillRect(466, 150, 92, 76);
  arch(c, 512, 222, 40, 60);
  c.fillStyle = RED;
  c.fill();
  c.lineWidth = 6;
  c.strokeStyle = GREEN;
  c.stroke();
  arch(l, 512, 222, 36, 56);
  l.fillStyle = "#ffb13d";
  l.fill();
  c.fillStyle = WHITE;
  c.fillRect(456, 142, 112, 12);
  c.fillStyle = ROOF;
  c.beginPath();
  c.moveTo(464, 142);
  c.bezierCurveTo(476, 96, 504, 94, 510, 58);
  c.lineTo(514, 58);
  c.bezierCurveTo(520, 94, 548, 96, 560, 142);
  c.fill();
  // Finial: three pots and a spike
  c.fillStyle = YELLOW;
  for (const [y, r] of [[58, 9], [42, 7], [29, 5]] as const) {
    c.beginPath();
    c.arc(512, y, r, 0, 7);
    c.fill();
  }
  c.fillRect(510, 6, 4, 22);

  // Festival lights strung along the cornice and tower
  for (let i = -18; i <= 18; i++) {
    const t = i / 18;
    const x = 512 + t * 366, y = 534 - 62 * (1 - t * t);
    const g = l.createRadialGradient(x, y, 0, x, y, 11);
    g.addColorStop(0, "#fff6da");
    g.addColorStop(0.35, i % 2 ? "#ffc14a" : "#ff6a4a");
    g.addColorStop(1, "rgba(255,120,40,0)");
    l.fillStyle = g;
    l.fillRect(x - 11, y - 11, 22, 22);
  }
  return { paint, lamps };
}
