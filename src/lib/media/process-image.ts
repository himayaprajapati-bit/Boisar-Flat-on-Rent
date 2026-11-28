import sharp from "sharp";

export interface ProcessedPropertyImage {
  buffer: Buffer;
  contentType: "image/jpeg";
  exifStripped: boolean;
  watermarked: boolean;
}

/**
 * Normalizes orientation, strips EXIF/GPS metadata (by omitting withMetadata),
 * caps max width at 1920px, and applies a subtle Flat on Rent watermark.
 */
export async function processPropertyImage(
  inputBuffer: Buffer
): Promise<ProcessedPropertyImage> {
  const base = sharp(inputBuffer).rotate().resize({
    width: 1920,
    withoutEnlargement: true,
  });

  const meta = await base.metadata();
  const width = meta.width || 1200;
  const height = meta.height || 800;

  const badgeWidth = Math.min(280, Math.max(170, Math.round(width * 0.22)));
  const badgeHeight = Math.round(badgeWidth * 0.18);
  const fontSize = Math.max(12, Math.round(badgeHeight * 0.42));

  const watermarkSvg = Buffer.from(
    `<svg width="${badgeWidth}" height="${badgeHeight}" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="${badgeWidth}" height="${badgeHeight}" rx="8" fill="rgba(16,36,62,0.62)" />
      <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle"
        font-family="Arial, Helvetica, sans-serif" font-weight="700"
        font-size="${fontSize}" letter-spacing="1.5" fill="rgba(255,255,255,0.9)">
        FLAT ON RENT
      </text>
    </svg>`
  );

  const output = await base
    .composite([
      {
        input: watermarkSvg,
        gravity: "southeast",
        top: Math.max(16, height - badgeHeight - 20),
        left: Math.max(16, width - badgeWidth - 20),
      },
    ])
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();

  return {
    buffer: output,
    contentType: "image/jpeg",
    exifStripped: true,
    watermarked: true,
  };
}
