import type { AdCopy, CreativeJob } from "./creative-studio";
/** One compositor for preview AND export; photo is contained, never cropped or distorted. */
export async function renderCreative(canvas: HTMLCanvasElement, job: CreativeJob, copy: AdCopy) {
  const dimensions = { "1:1": [1080, 1080], "4:5": [1080, 1350], "9:16": [1080, 1920], "16:9": [1920, 1080] };
  const [w, h] = dimensions[job.settings.format];
  const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image(); image.onload = () => resolve(image); image.onerror = () => reject(new Error("asset_unavailable")); image.src = src;
  });
  await document.fonts.ready;
  const [bg, product] = await Promise.all([load("/api/creative-studio/" + job.id + "/media?kind=background"), load(job.product.cover_url)]);
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas_unavailable");
  const family = getComputedStyle(document.body).getPropertyValue("--font-display").trim() || "Manrope, Inter, sans-serif";
  const scale = Math.max(w / bg.width, h / bg.height);
  ctx.drawImage(bg, (w - bg.width * scale) / 2, (h - bg.height * scale) / 2, bg.width * scale, bg.height * scale);
  const shade = ctx.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, "rgba(12,20,38,.90)"); shade.addColorStop(.37, "rgba(12,20,38,.15)");
  shade.addColorStop(.75, "rgba(12,20,38,.12)"); shade.addColorStop(1, "rgba(12,20,38,.94)");
  ctx.fillStyle = shade; ctx.fillRect(0, 0, w, h);
  const fontSize = Math.min(w * .057, h * .082);
  ctx.font = "700 " + fontSize + "px " + family; ctx.fillStyle = "#ffffff"; ctx.textBaseline = "top";
  const words = copy.accroche.split(/\s+/), lines: string[] = []; let line = "";
  for (const word of words) {
    // Split exceptionally long unbroken words rather than clipping them.
    if (ctx.measureText(word).width > w * .86) {
      if (line) { lines.push(line); line = ""; }
      for (const char of word) { if (ctx.measureText(line + char).width > w * .86) { lines.push(line); line = ""; } line += char; }
      continue;
    }
    const next = line ? line + " " + word : word;
    if (line && ctx.measureText(next).width > w * .86) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  if (lines.length > 3) throw new Error("headline_too_long");
  lines.forEach((l, i) => ctx.fillText(l, w * .07, h * .06 + i * fontSize * 1.14));
  const productScale = Math.min(w * .74 / product.width, h * .43 / product.height);
  const pw = product.width * productScale, ph = product.height * productScale;
  ctx.drawImage(product, (w - pw) / 2, h * .38 + (h * .43 - ph) / 2, pw, ph);
  const buttonFont = Math.min(w * .034, h * .038);
  ctx.font = "700 " + buttonFont + "px " + family;
  const buttonWidth = Math.min(w * .86, ctx.measureText(copy.cta).width + w * .065);
  const by = h * .87, bh = h * .065;
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.roundRect(w * .07, by, buttonWidth, bh, bh * .24); ctx.fill();
  ctx.fillStyle = "#111b32"; ctx.textBaseline = "middle"; ctx.fillText(copy.cta, w * .1025, by + bh / 2, buttonWidth - w * .065);
  if (job.price_label) { ctx.fillStyle = "#ffffff"; ctx.font = "700 " + buttonFont + "px " + family; ctx.textAlign = "right";
    ctx.fillText(job.price_label, w * .93, h * .835, w * .8); ctx.textAlign = "left"; }
}
