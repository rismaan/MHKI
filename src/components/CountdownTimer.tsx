import React, {useEffect, useState} from 'react';

const EVENT_START_MS = new Date('2026-12-20T11:00:00+07:00').getTime();
const EVENT_END_MS = new Date('2026-12-20T15:00:00+07:00').getTime();

interface TimeLeft {
  status: 'upcoming' | 'ongoing' | 'ended';
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeLeft(): TimeLeft {
  const now = Date.now();
  if (now >= EVENT_END_MS) {
    return {status: 'ended', days: 0, hours: 0, minutes: 0, seconds: 0};
  }
  if (now >= EVENT_START_MS) {
    return {status: 'ongoing', days: 0, hours: 0, minutes: 0, seconds: 0};
  }
  const diff = EVENT_START_MS - now;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return {status: 'upcoming', days, hours, minutes, seconds};
}

export function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getTimeLeft());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (timeLeft.status === 'ongoing') {
    return (
      <p className="mt-4 text-xs font-semibold tracking-wide text-emerald-700">
        Acara sedang berlangsung · 11.00 – 15.00 WIB
      </p>
    );
  }

  if (timeLeft.status === 'ended') {
    return (
      <p className="mt-4 text-xs font-medium text-muted">
        Acara Muswil MHKI Jawa Barat telah berlangsung pada 20 Desember 2026.
      </p>
    );
  }

  const units = [
    {label: 'Hari', value: String(timeLeft.days).padStart(2, '0')},
    {label: 'Jam', value: String(timeLeft.hours).padStart(2, '0')},
    {label: 'Menit', value: String(timeLeft.minutes).padStart(2, '0')},
    {label: 'Detik', value: String(timeLeft.seconds).padStart(2, '0')},
  ];

  return (
    <div
      className="mx-auto mt-5 grid max-w-xs grid-cols-4 divide-x divide-gold/30 border-y border-gold/30 py-2.5"
      aria-label="Hitung mundur menuju acara"
    >
      {units.map((unit) => (
        <div key={unit.label} className="px-1 text-center">
          <div className="font-undangan text-2xl font-bold leading-none tabular-nums text-brand-dark">
            {unit.value}
          </div>
          <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
            {unit.label}
          </div>
        </div>
      ))}
    </div>
  );
}
