export interface TicketCardPayload {
  nama: string;
  asalCabang: string;
  jabatan: string;
  noHandphone: string;
  status: 'hadir' | 'berhalangan';
  ticketCode: string;
  qrCanvasElement: HTMLCanvasElement | null;
  spreadsheetLinked: boolean;
}

const FLYER_URL = '/assets/aistudio/Flyer_Muswil_Jawa_Barat.jpg__2__44857e62.jpeg';

let cachedFlyerImg: HTMLImageElement | null = null;
let flyerLoadPromise: Promise<HTMLImageElement | null> | null = null;

export function preloadFlyerImage(): Promise<HTMLImageElement | null> {
  if (cachedFlyerImg) return Promise.resolve(cachedFlyerImg);
  if (flyerLoadPromise) return flyerLoadPromise;

  flyerLoadPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      cachedFlyerImg = img;
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = FLYER_URL;
  });

  return flyerLoadPromise;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  if (src === FLYER_URL && cachedFlyerImg) {
    return Promise.resolve(cachedFlyerImg);
  }
  return preloadFlyerImage();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
  }
  return currentY;
}

function buildFileName(nama: string): string {
  const slug = nama
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 36);
  return `Kartu-Muswil-MHKI-${slug || 'peserta'}.png`;
}

function drawCardToCanvas(
  payload: TicketCardPayload,
  flyerImg: HTMLImageElement | null,
): HTMLCanvasElement {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas tidak didukung.');
  }

  // Background deep navy gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#14233c');
  bgGrad.addColorStop(0.55, '#1d3357');
  bgGrad.addColorStop(1, '#0f1a2e');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Header photo banner from flyer (Gedung Sate)
  const headerH = 380;
  if (flyerImg) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, headerH);
    ctx.clip();

    // Crop Gedung Sate region from flyer
    const sx = 0;
    const sy = flyerImg.height * 0.21;
    const sw = flyerImg.width;
    const sh = flyerImg.height * 0.42;
    ctx.drawImage(flyerImg, sx, sy, sw, sh, 0, 0, width, headerH);

    const scrim = ctx.createLinearGradient(0, 0, 0, headerH);
    scrim.addColorStop(0, 'rgba(20, 35, 60, 0.72)');
    scrim.addColorStop(0.55, 'rgba(29, 51, 87, 0.78)');
    scrim.addColorStop(1, 'rgba(20, 35, 60, 0.98)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, width, headerH);
    ctx.restore();
  }

  // Top MHKI Royal Blue + Crimson Stripe
  ctx.fillStyle = '#0a4da2';
  ctx.fillRect(0, 0, width * 0.68, 14);
  ctx.fillStyle = '#c8232c';
  ctx.fillRect(width * 0.68, 0, width * 0.32, 14);

  // Outer gold frame
  ctx.strokeStyle = 'rgba(212, 168, 67, 0.6)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 32, 32, width - 64, height - 64, 36);
  ctx.stroke();

  // Header text
  ctx.textAlign = 'center';
  ctx.fillStyle = '#d4a843';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('UNDANGAN & BUKTI REGISTRASI PESERTA', width / 2, 118);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 54px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('MUSWIL MHKI JAWA BARAT', width / 2, 192);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
  ctx.font = '600 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Masyarakat Hukum Kesehatan Indonesia', width / 2, 240);

  // Gold divider line
  ctx.strokeStyle = 'rgba(212, 168, 67, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 180, 278);
  ctx.lineTo(width / 2 + 180, 278);
  ctx.stroke();

  // Event meta in header
  ctx.fillStyle = '#e8c468';
  ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Minggu, 20 Desember 2026  ·  11.00 – 15.00 WIB', width / 2, 326);
  ctx.fillStyle = '#ffffff';
  ctx.font = '500 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Hotel Emaki Jatinangor, Kab. Sumedang', width / 2, 364);

  // Main Ivory Participant Card
  const cardX = 76;
  const cardY = 415;
  const cardW = width - 152;
  const cardH = 825;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#fffaf5';
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 34);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(212, 168, 67, 0.65)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 34);
  ctx.stroke();

  // Status banner inside card
  const statusLabel =
    payload.status === 'hadir' ? 'TERKONFIRMASI HADIR' : 'KONFIRMASI BERHALANGAN';
  ctx.fillStyle = payload.status === 'hadir' ? '#156c47' : '#b4232c';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(statusLabel, width / 2, cardY + 58);

  // Participant Name
  ctx.fillStyle = '#14233c';
  ctx.font = '700 46px "Cormorant Garamond", Georgia, serif';
  const nameEndY = wrapText(ctx, payload.nama, width / 2, cardY + 120, cardW - 90, 52);

  // Details Grid inside card
  const infoStartY = nameEndY + 40;
  ctx.strokeStyle = '#d5dfee';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cardX + 56, infoStartY);
  ctx.lineTo(cardX + cardW - 56, infoStartY);
  ctx.stroke();

  const rows: Array<{label: string; value: string}> = [
    {label: 'Asal Cabang', value: payload.asalCabang},
    {label: 'Jabatan', value: payload.jabatan},
    {label: 'No. Handphone', value: payload.noHandphone},
    {label: 'Kode Registrasi', value: payload.ticketCode},
  ];

  let rowY = infoStartY + 46;
  for (const row of rows) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5b657a';
    ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(row.label, cardX + 64, rowY);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#1a2233';
    ctx.font = '700 23px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(row.value, cardX + cardW - 64, rowY);

    rowY += 54;
  }

  // Divider above QR
  ctx.strokeStyle = '#d5dfee';
  ctx.beginPath();
  ctx.moveTo(cardX + 56, rowY - 12);
  ctx.lineTo(cardX + cardW - 56, rowY - 12);
  ctx.stroke();

  // QR Box
  const qrSize = 230;
  const qrBoxY = rowY + 16;
  const qrX = (width - qrSize) / 2;

  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, qrX - 18, qrBoxY - 18, qrSize + 36, qrSize + 36, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 168, 67, 0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (payload.qrCanvasElement) {
    ctx.drawImage(payload.qrCanvasElement, qrX, qrBoxY, qrSize, qrSize);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#14233c';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    payload.spreadsheetLinked
      ? 'Pindai QR untuk membuka Google Spreadsheet Daftar Hadir'
      : 'Kode Registrasi Resmi Peserta Muswil MHKI Jawa Barat',
    width / 2,
    qrBoxY + qrSize + 52,
  );

  // Footer note
  ctx.fillStyle = 'rgba(212, 168, 67, 0.9)';
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MHKI Jawa Barat · Kolaborasi · Kontribusi · Kesehatan Indonesia', width / 2, height - 54);

  return canvas;
}

export function generateInvitationCardImageSync(payload: TicketCardPayload): {
  dataUrl: string;
  fileName: string;
} {
  const canvas = drawCardToCanvas(payload, cachedFlyerImg);
  return {
    dataUrl: canvas.toDataURL('image/png'),
    fileName: buildFileName(payload.nama),
  };
}

export async function generateInvitationCardImage(
  payload: TicketCardPayload,
): Promise<{dataUrl: string; blob: Blob | null; fileName: string}> {
  const flyerImg = await loadImage(FLYER_URL);
  const canvas = drawCardToCanvas(payload, flyerImg);
  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((b) => resolve(b), 'image/png');
  });

  return {
    dataUrl,
    blob,
    fileName: buildFileName(payload.nama),
  };
}
