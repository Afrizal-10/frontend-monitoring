import * as THREE from "three";

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createTempLabel() {
  // Dua baris (suhu di atas, humidity di bawah) -> canvas lebih tinggi dari sebelumnya.
  const canvas = document.createElement("canvas");
  canvas.width = 170;
  canvas.height = 80;
  const ctx = canvas.getContext("2d")!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.4, 0.22, 1);
  sprite.renderOrder = 2;
  return {sprite, canvas, ctx, tex};
}

export type TempLabel = ReturnType<typeof createTempLabel>;

/**
 * Render label mengambang di 3D: baris suhu di atas, baris humidity di
 * bawah. Warna aksen (colorHex) mengikuti status suhu — status kelembapan
 * hanya ditampilkan sebagai info di panel klik, bukan di label 3D ini.
 */
export function drawTempLabel(
  labelObj: TempLabel,
  tempText: string,
  humidityText: string,
  colorHex: number,
) {
  const {canvas, ctx, tex} = labelObj;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const accentColor = "#" + colorHex.toString(16).padStart(6, "0");

  ctx.fillStyle = "rgba(20,20,20,0.82)";
  roundRect(ctx, 2, 4, canvas.width - 4, canvas.height - 8, 10);
  ctx.fill();

  ctx.fillStyle = accentColor;
  roundRect(ctx, 2, 4, 8, canvas.height - 8, 4);
  ctx.fill();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";

  ctx.font = "bold 24px Arial";
  ctx.textBaseline = "bottom";
  ctx.fillText(tempText, canvas.width / 2 + 6, canvas.height / 2 - 2);

  ctx.font = "20px Arial";
  ctx.textBaseline = "top";
  ctx.fillText(humidityText, canvas.width / 2 + 6, canvas.height / 2 + 2);

  tex.needsUpdate = true;
}

export function createLabelSprite(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "rgba(18,18,20,0.88)";
  roundRect(ctx, 4, 4, 248, 56, 12);
  ctx.fill();
  ctx.font = "bold 30px Arial";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.05, 0.26, 1);
  return sprite;
}
