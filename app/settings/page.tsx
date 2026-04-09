import SettingsForm from '@/components/SettingsForm';
import Link from 'next/link';

export default function SettingsPage() {
  return (
    <div className="min-h-dvh bg-[#0f172a]">
      <header className="sticky top-0 z-30 bg-[#0f172a]/95 backdrop-blur border-b border-[#1e293b]">
        <div className="flex items-center gap-3 px-5 py-4">
          <Link
            href="/"
            className="w-10 h-10 flex items-center justify-center rounded-xl text-[#94a3b8] hover:bg-[#1e293b] transition"
            aria-label="Geri"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </Link>
          <h1 className="text-xl font-bold text-white">Ayarlar</h1>
        </div>
      </header>

      <main className="px-5 py-6">
        <SettingsForm />
      </main>
    </div>
  );
}
