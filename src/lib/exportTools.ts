export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  triggerDownload(filename, URL.createObjectURL(blob));
}

export function downloadDataUrl(filename: string, dataUrl: string) {
  triggerDownload(filename, dataUrl);
}

export function downloadSpecPng(title: string, lines: string[]) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1500;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#0c0c0d";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#c6a15b";
  ctx.fillRect(72, 72, 180, 2);
  ctx.fillStyle = "#e8d7b0";
  ctx.font = "28px Georgia, serif";
  ctx.fillText("KaliSnow Studio", 72, 130);
  ctx.fillStyle = "#f6f1e8";
  ctx.font = "54px Georgia, serif";
  wrapText(ctx, title, 72, 210, 1040, 62);
  ctx.font = "28px Helvetica, sans-serif";
  ctx.fillStyle = "#d9d1c4";
  let y = 340;
  for (const line of lines) {
    y = wrapText(ctx, line, 72, y, 1040, 38);
    y += 10;
    if (y > 1400) break;
  }
  downloadDataUrl("kalisnow-spec-sheet.png", canvas.toDataURL("image/png"));
}

export async function shareText(title: string, text: string) {
  if (navigator.share) {
    await navigator.share({ title, text });
    return "shared";
  }
  await navigator.clipboard.writeText(text);
  return "copied";
}

function triggerDownload(filename: string, href: string) {
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  link.click();
  if (href.startsWith("blob:")) URL.revokeObjectURL(href);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(" ");
  let line = "";
  let cursor = y;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      ctx.fillText(line, x, cursor);
      line = word;
      cursor += lineHeight;
    } else {
      line = next;
    }
  }
  if (line) ctx.fillText(line, x, cursor);
  return cursor + lineHeight;
}
