import React, {useEffect, useMemo, useState} from 'react';
import {
  CalendarPlus,
  Clock,
  Expand,
  FileSpreadsheet,
  MapPin,
  Share2,
  UserPen,
} from 'lucide-react';
import {
  CornerGarland,
  FloralRosette,
  LATTICE_PATTERN_STYLE,
  MhkiEmblem,
  OrnamentalDivider,
} from './components/Ornaments';
import {CountdownTimer} from './components/CountdownTimer';
import {FlyerModal} from './components/FlyerModal';
import {type GuestInfo, PersonalizeModal} from './components/PersonalizeModal';
import {RsvpAndPass} from './components/RsvpAndPass';
import {SpreadsheetModal} from './components/SpreadsheetModal';
import {
  type AttendeeEntry,
  loadAttendeeEntries,
  loadSpreadsheetConfig,
  recordAttendeeEntry,
  saveSpreadsheetConfig,
  type SpreadsheetConfig,
} from './utils/spreadsheet';

const FLYER_IMAGE_PATH = '/assets/aistudio/Flyer_Muswil_Jawa_Barat.jpg__2__44857e62.jpeg';

const DEFAULT_GUEST: GuestInfo = {
  name: 'Ketua Cabang MHKI Kabupaten / Kota Se Jawa Barat',
  role: 'Pengurus & Anggota MHKI Wilayah Jawa Barat',
  category: 'Ketua Cabang MHKI',
};

const GOOGLE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Hotel+Emaki+Jatinangor+Sumedang';

const GOOGLE_CALENDAR_URL =
  'https://calendar.google.com/calendar/render?action=TEMPLATE' +
  '&text=Musyawarah+Wilayah+(MUSWIL)+MHKI+Jawa+Barat' +
  '&dates=20261220T040000Z%2F20261220T080000Z' +
  '&details=Musyawarah+Wilayah+Masyarakat+Hukum+Kesehatan+Indonesia+(MHKI)+Jawa+Barat.+Pukul+11.00+-+15.00+WIB.' +
  '&location=Hotel+Emaki+Jatinangor%2C+Jatinangor%2C+Sumedang%2C+Jawa+Barat';

function getInitialGuestFromUrl(): GuestInfo {
  if (typeof window === 'undefined') return DEFAULT_GUEST;
  const params = new URLSearchParams(window.location.search);
  const to = params.get('to')?.trim();
  const role = params.get('role')?.trim();
  const type = params.get('type')?.trim();
  return {
    name: to || DEFAULT_GUEST.name,
    role: role || DEFAULT_GUEST.role,
    category: type || DEFAULT_GUEST.category,
  };
}

function getInitials(fullName: string): string {
  const words = fullName
    .replace(/^(dr\.|prof\.|h\.|hj\.|ibu|bapak|bpk\.)\s+/i, '')
    .split(/[\s,/]+/)
    .filter(Boolean);
  if (words.length === 0) return 'MH';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export default function App() {
  const [guest, setGuest] = useState<GuestInfo>(() => getInitialGuestFromUrl());
  const [flyerOpen, setFlyerOpen] = useState(false);
  const [personalizeOpen, setPersonalizeOpen] = useState(false);
  const [spreadsheetOpen, setSpreadsheetOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [spreadsheetConfig, setSpreadsheetConfig] = useState<SpreadsheetConfig>(() =>
    loadSpreadsheetConfig(),
  );
  const [attendeeEntries, setAttendeeEntries] = useState<AttendeeEntry[]>(() =>
    loadAttendeeEntries(),
  );

  const handleSaveSpreadsheetConfig = (next: SpreadsheetConfig) => {
    setSpreadsheetConfig(next);
    saveSpreadsheetConfig(next);
  };

  const handleEntrySaved = (entry: AttendeeEntry) => {
    const next = recordAttendeeEntry(entry);
    setAttendeeEntries(next);
  };

  useEffect(() => {
    const onPopState = () => {
      setGuest(getInitialGuestFromUrl());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const guestInitials = useMemo(() => getInitials(guest.name), [guest.name]);

  return (
    <main className="min-h-screen bg-brand-dark">
      <div className="relative min-h-full overflow-hidden bg-gradient-to-b from-brand-dark via-[#1b2f52] to-[#0f1a2e] px-4 py-8 sm:py-12">
        {/* Subtle gold lattice background */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={LATTICE_PATTERN_STYLE}
          aria-hidden="true"
        />
        {/* Warm radial glow */}
        <div
          className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-gold/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-5xl lg:grid lg:grid-cols-[minmax(0,510px)_340px] lg:items-start lg:justify-center lg:gap-8">
          {/* Primary Column: The Ceremonial Invitation Card */}
          <div className="mx-auto w-full max-w-[510px]">
            <article className="undangan-muncul overflow-hidden rounded-[2rem] bg-paper shadow-[0_30px_80px_-20px_rgba(0,0,0,0.65)] ring-1 ring-gold/40">
              {/* Ornate Header with Gedung Sate artwork from flyer */}
              <header className="relative overflow-hidden px-7 pb-24 pt-11 text-center text-white">
                {!heroImgFailed && (
                  <img
                    src={FLYER_IMAGE_PATH}
                    alt="Ilustrasi Gedung Sate Jawa Barat"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="absolute inset-0 h-full w-full object-cover object-[center_36%]"
                  />
                )}
                {/* Measured gradient scrim for WCAG contrast */}
                <div
                  className="absolute inset-0 bg-gradient-to-b from-brand-dark/70 via-brand/85 to-brand-dark"
                  aria-hidden="true"
                />
                <div
                  className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_25%,rgba(12,22,40,0.65)_100%)]"
                  aria-hidden="true"
                />

                {/* Top MHKI Royal Blue & Crimson Accent Bar */}
                <div
                  className="absolute inset-x-0 top-0 flex h-1.5"
                  aria-hidden="true"
                >
                  <span className="w-2/3 bg-brand-royal" />
                  <span className="w-1/3 bg-brand-crimson" />
                </div>

                {/* Inner Gold Frame */}
                <div
                  className="pointer-events-none absolute inset-3 rounded-[1.6rem] border border-gold/50"
                  aria-hidden="true"
                />

                {/* Gold Corner Ornaments */}
                <CornerGarland className="pointer-events-none absolute -bottom-1 -left-3 h-28 w-28 opacity-90" />
                <CornerGarland
                  mirrored
                  className="pointer-events-none absolute -bottom-1 -right-3 h-28 w-28 opacity-90"
                />
                <FloralRosette className="pointer-events-none absolute left-6 top-6 h-9 w-9 opacity-80" />
                <FloralRosette className="pointer-events-none absolute right-6 top-6 h-9 w-9 opacity-80" />

                <div className="relative">
                  <div className="mx-auto flex h-[4.75rem] w-[4.75rem] items-center justify-center rounded-full bg-white shadow-xl ring-4 ring-gold/60">
                    <MhkiEmblem className="h-[4.15rem] w-[4.15rem]" />
                  </div>

                  <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.42em] text-gold">
                    Undangan Resmi
                  </p>
                  <h1 className="font-undangan mt-3 text-[2.05rem] font-bold leading-[1.15] text-balance sm:text-[2.25rem]">
                    Musyawarah Wilayah (MUSWIL) MHKI Jawa Barat
                  </h1>

                  <div className="mt-4">
                    <OrnamentalDivider light />
                  </div>

                  <p className="mt-3 text-xs font-medium uppercase tracking-[0.18em] text-white/85">
                    Masyarakat Hukum Kesehatan Indonesia
                  </p>
                </div>
              </header>

              {/* Floating Recipient Card ("Kepada Yth.") */}
              <div className="relative -mt-6 px-5">
                <div className="undangan-muncul relative rounded-3xl bg-white px-6 pb-6 pt-12 text-center shadow-[0_18px_40px_-18px_rgba(20,35,60,0.4)] ring-1 ring-gold/30 [animation-delay:150ms]">
                  <span className="absolute -top-12 left-1/2 h-24 w-24 -translate-x-1/2">
                    <span className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-dark font-undangan text-3xl font-bold tracking-wider text-gold shadow-lg ring-4 ring-white outline outline-2 outline-offset-2 outline-gold/70">
                      {guestInitials}
                    </span>
                    <span className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md ring-2 ring-gold/70">
                      <MhkiEmblem className="h-7 w-7" />
                    </span>
                  </span>

                  <p className="font-undangan pt-2 text-sm italic text-muted">Kepada Yth.</p>
                  <p className="font-undangan mt-1.5 text-[1.6rem] font-bold leading-snug text-brand-dark text-balance">
                    {guest.name}
                  </p>
                  <p className="mt-1 text-sm text-ink/75">{guest.role}</p>

                  {/* Clean unboxed metadata (Zero-Pill Discipline) */}
                  <div className="mt-4 flex items-center justify-center gap-2 border-t border-brand-light/70 pt-3.5 text-xs font-semibold tracking-wide text-brand">
                    <span>{guest.category}</span>
                    <span aria-hidden="true" className="text-gold-dark">
                      ·
                    </span>
                    <span>Wilayah Jawa Barat</span>
                  </div>
                </div>
              </div>

              {/* Invitation Body */}
              <div className="space-y-7 px-6 pb-8 pt-7">
                {/* Editorial Quote & Overview from Flyer */}
                <div className="space-y-4 text-center">
                  <blockquote className="font-undangan text-[17px] italic leading-relaxed text-ink/90">
                    “Mari bersama kita hadir dalam Musyawarah Wilayah MHKI Jawa Barat, sebagai
                    momentum untuk memperkuat kolaborasi, memperluas kontribusi dan melangkah bersama
                    demi kesehatan masyarakat Indonesia.”
                  </blockquote>
                </div>

                {/* Save the Date Section */}
                <section className="undangan-muncul text-center [animation-delay:300ms]">
                  <OrnamentalDivider />
                  <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.38em] text-gold-dark">
                    Simpan Tanggalnya
                  </p>

                  <div className="mt-4 flex items-center justify-center">
                    <span className="w-[5.75rem] border-y border-gold/60 py-2 text-[11px] font-bold uppercase tracking-[0.22em] text-brand">
                      Minggu
                    </span>
                    <span className="font-undangan px-4 text-[3.75rem] font-bold leading-none tabular-nums text-brand-dark">
                      20
                    </span>
                    <span className="w-[5.75rem] border-y border-gold/60 py-2 text-[11px] font-bold uppercase tracking-[0.22em] text-brand">
                      Desember
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold tracking-[0.35em] tabular-nums text-ink/60">
                    2026
                  </p>

                  <div className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums text-brand-dark">
                    <Clock className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                    <span>Pukul 11.00 – 15.00 WIB</span>
                  </div>

                  <CountdownTimer />
                </section>

                {/* Arch-Topped Venue Card (matching reference signature shape) */}
                <section className="relative overflow-hidden rounded-b-3xl rounded-t-[10rem] bg-gradient-to-b from-brand-tint/90 via-white to-white px-6 pb-6 pt-10 text-center ring-1 ring-gold/40">
                  <div
                    className="pointer-events-none absolute inset-2 rounded-b-[1.2rem] rounded-t-[9.5rem] border border-gold/30"
                    aria-hidden="true"
                  />
                  <FloralRosette
                    className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 opacity-20"
                    petalFill="#ffffff"
                    petalStroke="#0a4da2"
                    accentColor="#b88b2a"
                  />
                  <FloralRosette
                    className="pointer-events-none absolute -bottom-10 -right-10 h-36 w-36 opacity-20"
                    petalFill="#ffffff"
                    petalStroke="#0a4da2"
                    accentColor="#b88b2a"
                  />

                  <div className="relative">
                    <span
                      className="mx-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-gold-dark shadow-sm ring-1 ring-gold/50"
                      aria-hidden="true"
                    >
                      <MapPin className="h-5 w-5" />
                    </span>

                    <p className="mt-2.5 text-[11px] font-bold uppercase tracking-[0.38em] text-gold-dark">
                      Tempat Acara
                    </p>
                    <p className="font-undangan mt-2 text-2xl font-bold leading-snug text-brand-dark">
                      Hotel Emaki Jatinangor
                    </p>
                    <p className="mx-auto mt-1.5 max-w-xs text-sm leading-relaxed text-muted">
                      Kawasan Jatinangor, Kab. Sumedang, Jawa Barat
                    </p>
                    <p className="mt-1 text-xs font-semibold tabular-nums text-brand">
                      Minggu, 20 Desember 2026 · 11.00 – 15.00 WIB
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-2.5">
                      <a
                        href={GOOGLE_MAPS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-brand-dark px-3 py-2.5 text-[13px] font-semibold text-white transition hover:bg-brand"
                      >
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Buka Peta
                      </a>
                      <a
                        href={GOOGLE_CALENDAR_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-gold/70 bg-white px-3 py-2.5 text-[13px] font-semibold text-brand-dark transition hover:bg-brand-tint"
                      >
                        <CalendarPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Simpan Tanggal
                      </a>
                    </div>
                  </div>
                </section>

                <OrnamentalDivider />

                {/* Interactive RSVP & QR Pass Section */}
                <RsvpAndPass
                  guest={guest}
                  spreadsheetConfig={spreadsheetConfig}
                  onOpenSpreadsheetSettings={() => setSpreadsheetOpen(true)}
                  onEntrySaved={handleEntrySaved}
                />

                <p className="font-undangan text-center text-[15px] italic leading-relaxed text-ink/75">
                  Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu berkenan hadir dalam
                  Musyawarah Wilayah MHKI Jawa Barat.
                </p>
              </div>

              {/* Ornate Footer */}
              <footer className="relative overflow-hidden bg-gradient-to-r from-brand-dark via-brand to-brand-dark px-6 py-5 text-center">
                <div
                  className="pointer-events-none absolute inset-0 opacity-[0.12]"
                  style={LATTICE_PATTERN_STYLE}
                  aria-hidden="true"
                />
                <div className="relative flex items-center justify-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow ring-1 ring-gold/70">
                    <MhkiEmblem className="h-6 w-6" />
                  </span>
                  <p className="font-undangan text-lg font-bold tracking-wide text-gold">
                    MHKI Jawa Barat
                  </p>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow ring-1 ring-gold/70">
                    <MhkiEmblem className="h-6 w-6" />
                  </span>
                </div>
                <p className="relative mt-1.5 text-[11px] uppercase tracking-[0.22em] text-white/75">
                  Kolaborasi · Kontribusi · Kesehatan Indonesia
                </p>
              </footer>
            </article>

            {/* Mobile utility actions below card */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 lg:hidden">
              <button
                type="button"
                onClick={() => setFlyerOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full border border-gold/40 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <Expand className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                Lihat Flyer Resmi
              </button>
              <button
                type="button"
                onClick={() => setPersonalizeOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full border border-gold/40 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <UserPen className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                Personalisasi Tamu
              </button>
              <button
                type="button"
                onClick={() => setSpreadsheetOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full border border-gold/40 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                Link Spreadsheet ({attendeeEntries.length})
              </button>
            </div>

            <p className="mt-4 text-center text-[11px] text-white/65">
              Undangan ini ditujukan untuk {guest.name} · Panitia Muswil MHKI Jawa Barat 2026.
            </p>
          </div>

          {/* Desktop Companion Panel (keeps 1440px viewport balanced & gives instant flyer + share tools) */}
          <aside className="hidden lg:sticky lg:top-8 lg:block lg:space-y-6">
            <div className="overflow-hidden rounded-3xl border border-gold/30 bg-white/5 p-5 text-white backdrop-blur-md">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-gold">
                    Materi Publikasi
                  </p>
                  <h2 className="font-undangan text-xl font-bold">
                    Flyer Resmi Muswil
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setFlyerOpen(true)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full border border-gold/50 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  <Expand className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  Perbesar
                </button>
              </div>

              <button
                type="button"
                onClick={() => setFlyerOpen(true)}
                className="group relative mt-4 block w-full overflow-hidden rounded-2xl border border-gold/25 bg-brand-dark/50 text-left focus-visible:outline-2 focus-visible:outline-gold"
                aria-label="Perbesar Flyer Resmi Muswil MHKI Jawa Barat"
              >
                <img
                  src={FLYER_IMAGE_PATH}
                  alt="Flyer Resmi Muswil MHKI Jawa Barat"
                  referrerPolicy="no-referrer"
                  className="w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                />
              </button>
            </div>

            <div className="rounded-3xl border border-gold/30 bg-white/5 p-5 text-white backdrop-blur-md">
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-gold">
                Alat Panitia &amp; Tamu
              </p>
              <h2 className="font-undangan mt-1 text-xl font-bold">
                Bagikan Undangan Personal
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                Sesuaikan nama penerima dan jabatan pada kartu undangan untuk membuat tautan khusus
                yang siap dikirim melalui WhatsApp.
              </p>
              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setPersonalizeOpen(true)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gold px-4 py-2.5 text-xs font-bold text-brand-dark transition hover:bg-[#e2b857]"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Atur Nama Tamu &amp; Bagikan
                </button>
                <button
                  type="button"
                  onClick={() => setSpreadsheetOpen(true)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-gold/50 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  Spreadsheet &amp; Rekap ({attendeeEntries.length})
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <FlyerModal
        open={flyerOpen}
        onClose={() => setFlyerOpen(false)}
        flyerUrl={FLYER_IMAGE_PATH}
      />

      <PersonalizeModal
        open={personalizeOpen}
        onClose={() => setPersonalizeOpen(false)}
        guest={guest}
        onApply={setGuest}
      />

      <SpreadsheetModal
        open={spreadsheetOpen}
        onClose={() => setSpreadsheetOpen(false)}
        config={spreadsheetConfig}
        onSaveConfig={handleSaveSpreadsheetConfig}
        entries={attendeeEntries}
      />
    </main>
  );
}
