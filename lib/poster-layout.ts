export interface PosterWrapOptions {
  maxWidth: number;
  maxLines?: number;
  breakLongWords?: boolean;
  ellipsis?: string;
}

function fitTextWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): boolean {
  return ctx.measureText(text).width <= maxWidth;
}

function splitLongWord(
  ctx: CanvasRenderingContext2D,
  word: string,
  maxWidth: number,
): string[] {
  const chars = Array.from(word);
  const chunks: string[] = [];
  let current = "";

  for (const ch of chars) {
    const next = current + ch;
    if (current && !fitTextWidth(ctx, next, maxWidth)) {
      chunks.push(current);
      current = ch;
    } else {
      current = next;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

function addEllipsis(
  ctx: CanvasRenderingContext2D,
  line: string,
  maxWidth: number,
  ellipsis: string,
): string {
  if (!line) return ellipsis;
  let candidate = line.trimEnd();
  while (candidate && !fitTextWidth(ctx, candidate + ellipsis, maxWidth)) {
    candidate = candidate.slice(0, -1);
  }
  return candidate ? candidate + ellipsis : ellipsis;
}

export function wrapPosterText(
  ctx: CanvasRenderingContext2D,
  text: string,
  options: PosterWrapOptions,
): string[] {
  const maxLines = options.maxLines ?? Number.MAX_SAFE_INTEGER;
  const breakLongWords = options.breakLongWords ?? true;
  const ellipsis = options.ellipsis ?? "...";
  const maxWidth = Math.max(1, options.maxWidth);

  const normalized = text.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [""];

  const paragraphs = normalized.split("\n");
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push("");
      continue;
    }

    let current = "";

    for (const rawWord of words) {
      const units =
        breakLongWords && !fitTextWidth(ctx, rawWord, maxWidth)
          ? splitLongWord(ctx, rawWord, maxWidth)
          : [rawWord];

      for (const unit of units) {
        const next = current ? `${current} ${unit}` : unit;
        if (!current || fitTextWidth(ctx, next, maxWidth)) {
          current = next;
          continue;
        }

        lines.push(current);
        current = unit;

        if (lines.length >= maxLines) {
          lines[maxLines - 1] = addEllipsis(
            ctx,
            lines[maxLines - 1],
            maxWidth,
            ellipsis,
          );
          return lines.slice(0, maxLines);
        }
      }
    }

    if (current) lines.push(current);

    if (lines.length >= maxLines) {
      if (lines.length > maxLines) lines.length = maxLines;
      lines[maxLines - 1] = addEllipsis(
        ctx,
        lines[maxLines - 1],
        maxWidth,
        ellipsis,
      );
      return lines;
    }
  }

  return lines.slice(0, maxLines);
}

export interface DrawPosterTextOptions extends PosterWrapOptions {
  text: string;
  x: number;
  startY: number;
  lineHeight: number;
}

export function drawPosterWrappedText(
  ctx: CanvasRenderingContext2D,
  options: DrawPosterTextOptions,
): { lines: string[]; nextY: number } {
  const lines = wrapPosterText(ctx, options.text, options);

  lines.forEach((line, index) => {
    ctx.fillText(line, options.x, options.startY + index * options.lineHeight);
  });

  return {
    lines,
    nextY: options.startY + lines.length * options.lineHeight,
  };
}
