import React, {useEffect} from 'react';
import {Download, X} from 'lucide-react';

interface FlyerModalProps {
  open: boolean;
  onClose: () => void;
  flyerUrl: string;
}

export function FlyerModal({open, onClose, flyerUrl}: FlyerModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Flyer Resmi Muswil MHKI Jawa Barat"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-paper shadow-2xl ring-1 ring-gold/40"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-brand-light px-5 py-3.5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-gold-dark">
              Flyer Resmi
            </p>
            <h2 className="font-undangan text-lg font-bold text-brand-dark">
              Muswil MHKI Jawa Barat 2026
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={flyerUrl}
              download="Flyer-Muswil-MHKI-Jawa-Barat-2026.jpeg"
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full border border-gold/60 bg-white px-3.5 py-2 text-xs font-semibold text-brand-dark transition hover:bg-brand-tint"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Unduh
            </a>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-light bg-white text-ink transition hover:bg-brand-tint"
              aria-label="Tutup tampilan flyer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="overflow-y-auto bg-brand-dark/95 p-4 text-center">
          <img
            src={flyerUrl}
            alt="Flyer Resmi Muswil MHKI Jawa Barat — Minggu, 20 Desember 2026 di Hotel Emaki Jatinangor"
            referrerPolicy="no-referrer"
            className="mx-auto max-h-[75vh] w-auto rounded-xl object-contain shadow-lg"
          />
        </div>
      </div>
    </div>
  );
}
