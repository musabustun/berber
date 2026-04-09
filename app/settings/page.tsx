import SettingsForm from '@/components/SettingsForm';
import Link from 'next/link';

export default function SettingsPage() {
  return (
    <div className="min-h-dvh" style={{ background: 'var(--bg)' }}>
      <header
        className="sticky top-0 z-30 backdrop-blur"
        style={{
          background: 'color-mix(in srgb, var(--bg) 90%, transparent)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div className="flex items-center gap-2 px-4 py-3">
          <Link
            href="/"
            className="w-9 h-9 flex items-center justify-center rounded-lg transition"
            style={{ color: 'var(--text-muted)' }}
            aria-label="Geri"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </Link>
          <h1 className="text-base font-semibold" style={{ color: 'var(--text)' }}>
            Ayarlar
          </h1>
        </div>
      </header>

      <main className="px-4 py-5">
        <SettingsForm />
        <p className="text-center text-[10px] mt-8" style={{ color: 'var(--text-faint)' }}>
          developed by Musab Ustun
        </p>
      </main>
    </div>
  );
}
