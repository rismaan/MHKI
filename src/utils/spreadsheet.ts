export interface SpreadsheetConfig {
  spreadsheetUrl: string;
  webhookUrl: string;
}

export interface AttendeeEntry {
  nama: string;
  asalCabang: string;
  jabatan: string;
  noHandphone: string;
  status: 'hadir' | 'berhalangan';
  ticketCode: string;
  confirmedAt: string;
}

const CONFIG_STORAGE_KEY = 'muswil_mhki_spreadsheet_config_v1';
const ENTRIES_STORAGE_KEY = 'muswil_mhki_attendee_entries_v1';

export function normalizeWhatsAppNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function isValidGoogleSheetUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      parsed.hostname.includes('google.com')
    );
  } catch {
    return false;
  }
}

export function loadSpreadsheetConfig(): SpreadsheetConfig {
  let saved: SpreadsheetConfig = {spreadsheetUrl: '', webhookUrl: ''};
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SpreadsheetConfig>;
      saved = {
        spreadsheetUrl: parsed.spreadsheetUrl || '',
        webhookUrl: parsed.webhookUrl || '',
      };
    }
  } catch {
    // Ignore storage errors
  }

  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const sheetParam = params.get('sheet')?.trim();
    const webhookParam = params.get('webhook')?.trim();
    if (sheetParam) saved.spreadsheetUrl = sheetParam;
    if (webhookParam) saved.webhookUrl = webhookParam;
  }

  return saved;
}

export function saveSpreadsheetConfig(config: SpreadsheetConfig): void {
  try {
    window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage errors
  }
}

export function loadAttendeeEntries(): AttendeeEntry[] {
  try {
    const raw = window.localStorage.getItem(ENTRIES_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as AttendeeEntry[];
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}

export function recordAttendeeEntry(entry: AttendeeEntry): AttendeeEntry[] {
  const current = loadAttendeeEntries();
  const filtered = current.filter((item) => item.ticketCode !== entry.ticketCode);
  const next = [entry, ...filtered];
  try {
    window.localStorage.setItem(ENTRIES_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export async function pushEntryToWebhook(
  webhookUrl: string,
  entry: AttendeeEntry,
): Promise<{ok: boolean; message: string}> {
  const trimmed = webhookUrl.trim();
  if (!trimmed) {
    return {ok: false, message: 'Webhook belum dikonfigurasi.'};
  }
  try {
    await fetch(trimmed, {
      method: 'POST',
      mode: 'no-cors',
      headers: {'Content-Type': 'text/plain;charset=utf-8'},
      body: JSON.stringify({
        Nama: entry.nama,
        'Asal Cabang': entry.asalCabang,
        Jabatan: entry.jabatan,
        'No Handphone': entry.noHandphone,
        Status: entry.status === 'hadir' ? 'Hadir' : 'Berhalangan',
        Kode: entry.ticketCode,
        Waktu: entry.confirmedAt,
        attendeeName: entry.nama,
        branch: entry.asalCabang,
        position: entry.jabatan,
        phone: entry.noHandphone,
        status: entry.status,
        ticketCode: entry.ticketCode,
        confirmedAt: entry.confirmedAt,
      }),
    });
    return {ok: true, message: 'Data terkirim ke Google Spreadsheet.'};
  } catch {
    return {ok: false, message: 'Gagal mengirim data ke tautan script spreadsheet.'};
  }
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function buildCsvContent(entries: AttendeeEntry[]): string {
  const header = 'Nama,Asal Cabang,Jabatan,No Handphone';
  const rows = entries.map((item) =>
    [
      escapeCsvCell(item.nama),
      escapeCsvCell(item.asalCabang),
      escapeCsvCell(item.jabatan),
      escapeCsvCell(item.noHandphone),
    ].join(','),
  );
  return [header, ...rows].join('\n');
}

export const APPS_SCRIPT_SNIPPET = `function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  var data = JSON.parse(e.postData.contents);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Nama', 'Asal Cabang', 'Jabatan', 'No Handphone']);
  }
  sheet.appendRow([
    data['Nama'] || '',
    data['Asal Cabang'] || '',
    data['Jabatan'] || '',
    data['No Handphone'] || ''
  ]);
  return ContentService.createTextOutput(JSON.stringify({ status: 'ok' }))
    .setMimeType(ContentService.MimeType.JSON);
}`;
