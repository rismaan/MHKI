import React, {useEffect, useState} from 'react';
import {Check, Copy, Share2, X} from 'lucide-react';

export interface GuestInfo {
  name: string;
  role: string;
  category: string;
}

interface PersonalizeModalProps {
  open: boolean;
  onClose: () => void;
  guest: GuestInfo;
  onApply: (next: GuestInfo) => void;
}

const CATEGORIES = [
  'Pengurus Wilayah',
  'Anggota MHKI',
  'Tamu Undangan',
  'Narasumber / Dewan Pakar',
];

export function PersonalizeModal({open, onClose, guest, onApply}: PersonalizeModalProps) {
  const [name, setName] = useState(guest.name);
  const [role, setRole] = useState(guest.role);
  const [category, setCategory] = useState(guest.category);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setName(guest.name);
      setRole(guest.role);
      setCategory(guest.category);
      setCopied(false);
    }
  }, [open, guest]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const buildShareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('to', name.trim() || 'Ketua Cabang MHKI Kabupaten / Kota Se Jawa Barat');
    if (role.trim()) {
      url.searchParams.set('role', role.trim());
    } else {
      url.searchParams.delete('role');
    }
    url.searchParams.set('type', category);
    return url.toString();
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: GuestInfo = {
      name: name.trim() || 'Ketua Cabang MHKI Kabupaten / Kota Se Jawa Barat',
      role: role.trim() || 'Pengurus & Anggota MHKI Wilayah Jawa Barat',
      category,
    };
    onApply(cleaned);
    const url = new URL(window.location.href);
    url.searchParams.set('to', cleaned.name);
    url.searchParams.set('role', cleaned.role);
    url.searchParams.set('type', cleaned.category);
    window.history.replaceState({}, '', url.toString());
    onClose();
  };

  const handleCopyLink = async () => {
    const shareUrl = buildShareUrl();
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored if clipboard permission blocked
    }
  };

  const buildWhatsAppHref = () => {
    const targetName = name.trim() || 'Bapak/Ibu';
    const shareUrl = buildShareUrl();
    const message = [
      `Yth. ${targetName},`,
      '',
      'Dengan hormat, kami mengundang Bapak/Ibu untuk menghadiri:',
      '*Musyawarah Wilayah (MUSWIL) MHKI Jawa Barat*',
      '',
      'Hari/Tanggal: Minggu, 20 Desember 2026',
      'Waktu: 11.00 - 15.00 WIB',
      'Lokasi: Hotel Emaki Jatinangor',
      '',
      'Buka undangan digital & konfirmasi kehadiran:',
      shareUrl,
    ].join('\n');

    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Personalisasi Undangan Tamu"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-paper shadow-2xl ring-1 ring-gold/40"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-brand-light px-6 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-gold-dark">
              Pengaturan Tamu
            </p>
            <h2 className="font-undangan text-xl font-bold text-brand-dark">
              Personalisasi & Bagikan Undangan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-light bg-white text-ink transition hover:bg-brand-tint"
            aria-label="Tutup pengaturan"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 p-6">
          <div>
            <label
              htmlFor="guest-name-input"
              className="block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Nama Penerima (Kepada Yth.)
            </label>
            <input
              id="guest-name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: dr. Budi Santoso, SH., MH.Kes"
              className="mt-1.5 w-full rounded-xl border border-brand-light bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-royal focus:ring-2 focus:ring-brand-royal/20"
            />
          </div>

          <div>
            <label
              htmlFor="guest-role-input"
              className="block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Jabatan / Instansi
            </label>
            <input
              id="guest-role-input"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Contoh: Pengurus Wilayah MHKI Jawa Barat"
              className="mt-1.5 w-full rounded-xl border border-brand-light bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-royal focus:ring-2 focus:ring-brand-royal/20"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Kategori Kehadiran
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`min-h-[40px] rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    category === item
                      ? 'bg-brand text-white shadow-sm'
                      : 'border border-brand-light bg-white text-ink hover:bg-brand-tint'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 border-t border-brand-light pt-4">
            <button
              type="submit"
              className="min-h-[44px] w-full whitespace-nowrap rounded-full bg-brand-dark px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand"
            >
              Terapkan ke Undangan
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-gold/70 bg-white px-3 py-2 text-xs font-semibold text-brand-dark transition hover:bg-brand-tint"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    Tautan Disalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Salin Tautan
                  </>
                )}
              </button>

              <a
                href={buildWhatsAppHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-700/30 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                Kirim WhatsApp
              </a>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
