import React, {useEffect, useState} from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  X,
} from 'lucide-react';
import {
  APPS_SCRIPT_SNIPPET,
  type AttendeeEntry,
  buildCsvContent,
  isValidGoogleSheetUrl,
  type SpreadsheetConfig,
} from '../utils/spreadsheet';

interface SpreadsheetModalProps {
  open: boolean;
  onClose: () => void;
  config: SpreadsheetConfig;
  onSaveConfig: (next: SpreadsheetConfig) => void;
  entries: AttendeeEntry[];
}

export function SpreadsheetModal({
  open,
  onClose,
  config,
  onSaveConfig,
  entries,
}: SpreadsheetModalProps) {
  const [sheetUrl, setSheetUrl] = useState(config.spreadsheetUrl);
  const [webhookUrl, setWebhookUrl] = useState(config.webhookUrl);
  const [error, setError] = useState('');
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showScriptGuide, setShowScriptGuide] = useState(false);

  useEffect(() => {
    if (open) {
      setSheetUrl(config.spreadsheetUrl);
      setWebhookUrl(config.webhookUrl);
      setError('');
      setCopiedScript(false);
      setCopiedLink(false);
    }
  }, [open, config]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedSheet = sheetUrl.trim();
    const cleanedWebhook = webhookUrl.trim();

    if (cleanedSheet && !isValidGoogleSheetUrl(cleanedSheet)) {
      setError('Mohon masukkan tautan Google Spreadsheet yang valid (https://docs.google.com/spreadsheets/...).');
      return;
    }

    setError('');
    const nextConfig: SpreadsheetConfig = {
      spreadsheetUrl: cleanedSheet,
      webhookUrl: cleanedWebhook,
    };
    onSaveConfig(nextConfig);

    const url = new URL(window.location.href);
    if (cleanedSheet) {
      url.searchParams.set('sheet', cleanedSheet);
    } else {
      url.searchParams.delete('sheet');
    }
    if (cleanedWebhook) {
      url.searchParams.set('webhook', cleanedWebhook);
    } else {
      url.searchParams.delete('webhook');
    }
    window.history.replaceState({}, '', url.toString());
    onClose();
  };

  const handleDownloadCsv = () => {
    const csv = buildCsvContent(entries);
    const blob = new Blob([`\uFEFF${csv}`], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Daftar-Hadir-Muswil-MHKI-Jabar.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_SNIPPET);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCopyShareUrl = async () => {
    const url = new URL(window.location.href);
    if (sheetUrl.trim()) url.searchParams.set('sheet', sheetUrl.trim());
    if (webhookUrl.trim()) url.searchParams.set('webhook', webhookUrl.trim());
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Google Spreadsheet & Daftar Hadir"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-paper shadow-2xl ring-1 ring-gold/40"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-brand-light px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
              <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-dark">
                Integrasi Daftar Hadir
              </p>
              <h2 className="font-undangan text-xl font-bold text-brand-dark">
                Google Spreadsheet &amp; Barcode
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-light bg-white text-ink transition hover:bg-brand-tint"
            aria-label="Tutup pengaturan spreadsheet"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="sheet-url-input"
                className="block text-xs font-semibold text-ink"
              >
                Link Google Spreadsheet (Tujuan Barcode QR)
              </label>
              <input
                id="sheet-url-input"
                type="url"
                value={sheetUrl}
                onChange={(e) => setSheetUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/..."
                className="mt-1.5 w-full rounded-xl border border-brand-light bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-royal focus:ring-2 focus:ring-brand-royal/20"
              />
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                Barcode / QR Code pada undangan akan langsung mengarahkan pemindai ke link
                Spreadsheet ini.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="webhook-url-input"
                  className="block text-xs font-semibold text-ink"
                >
                  URL Web App Google Apps Script (Kirim Otomatis, Opsional)
                </label>
                <button
                  type="button"
                  onClick={() => setShowScriptGuide((v) => !v)}
                  className="text-[11px] font-semibold text-brand-royal underline-offset-2 hover:underline"
                >
                  {showScriptGuide ? 'Sembunyikan Cara' : 'Cara Pasang Script'}
                </button>
              </div>
              <input
                id="webhook-url-input"
                type="url"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="mt-1.5 w-full rounded-xl border border-brand-light bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-royal focus:ring-2 focus:ring-brand-royal/20"
              />
            </div>

            {showScriptGuide && (
              <div className="rounded-2xl border border-brand-light bg-white p-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-brand-dark">
                    Salin kode ini ke Ekstensi &gt; Apps Script di Google Sheet Anda:
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyScript}
                    className="inline-flex min-h-[32px] items-center gap-1 whitespace-nowrap rounded-full border border-brand-light px-2.5 py-1 text-[11px] font-semibold text-brand transition hover:bg-brand-tint"
                  >
                    {copiedScript ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                        Disalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        Salin Script
                      </>
                    )}
                  </button>
                </div>
                <pre className="mt-2 overflow-x-auto rounded-xl bg-brand-dark p-3 font-mono text-[11px] leading-relaxed text-white">
                  {APPS_SCRIPT_SNIPPET}
                </pre>
                <p className="mt-2 text-[11px] text-muted">
                  Lalu pilih <strong>Deploy &gt; New deployment &gt; Web app</strong> (akses: Anyone)
                  dan tempel URL `/exec` di kolom atas. Kolom otomatis terisi:{' '}
                  <strong>Nama, Asal Cabang, Jabatan, No Handphone</strong>.
                </p>
              </div>
            )}

            {error && (
              <p className="text-xs font-medium text-brand-crimson" role="alert">
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="submit"
                className="min-h-[44px] whitespace-nowrap rounded-full bg-brand-dark px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand"
              >
                Simpan Pengaturan
              </button>
              <button
                type="button"
                onClick={handleCopyShareUrl}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-gold/70 bg-white px-4 py-2.5 text-xs font-semibold text-brand-dark transition hover:bg-brand-tint"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    Tautan Undangan Disalin
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Salin Link + Sheet
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Recorded attendees preview + CSV Export matching MHKI header */}
          <div className="border-t border-brand-light pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-brand-dark">
                  Rekap Peserta Terdaftar ({entries.length})
                </p>
                <p className="text-[11px] text-muted">
                  Kolom: Nama, Asal Cabang, Jabatan, No Handphone
                </p>
              </div>
              <div className="flex items-center gap-2">
                {sheetUrl.trim() && isValidGoogleSheetUrl(sheetUrl.trim()) && (
                  <a
                    href={sheetUrl.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap rounded-full border border-brand-light bg-white px-3 py-1.5 text-xs font-semibold text-brand transition hover:bg-brand-tint"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Buka Sheet
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-800"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Unduh CSV
                </button>
              </div>
            </div>

            {entries.length === 0 ? (
              <p className="mt-3 rounded-2xl border border-dashed border-brand-light bg-white/70 px-4 py-4 text-center text-xs text-muted">
                Belum ada peserta yang mengisi formulir daftar hadir di perangkat ini.
              </p>
            ) : (
              <div className="mt-3 max-h-44 overflow-auto rounded-2xl border border-brand-light bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-brand-light bg-brand-tint/60 text-[11px] font-semibold text-brand-dark">
                    <tr>
                      <th className="px-3 py-2">Nama</th>
                      <th className="px-3 py-2">Asal Cabang</th>
                      <th className="px-3 py-2">Jabatan</th>
                      <th className="px-3 py-2">No Handphone</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-light/60">
                    {entries.map((row) => (
                      <tr key={row.ticketCode}>
                        <td className="px-3 py-2 font-medium text-ink">{row.nama}</td>
                        <td className="px-3 py-2 text-muted">{row.asalCabang}</td>
                        <td className="px-3 py-2 text-muted">{row.jabatan}</td>
                        <td className="px-3 py-2 tabular-nums text-ink">{row.noHandphone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
