'use client';

import { useState, useEffect } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [show, setShow] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Zaten yüklüyse gösterme
    if (window.matchMedia('(display-mode: standalone)').matches) return;
    if (localStorage.getItem('pwa-dismissed') === 'true') return;

    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !(window.navigator as unknown as { standalone?: boolean }).standalone;
    setIsIOS(ios);
    if (ios) {
      setShow(true);
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShow(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setShow(false);
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShow(false);
    setDismissed(true);
    localStorage.setItem('pwa-dismissed', 'true');
  };

  if (!show || dismissed) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-6 pt-2"
      style={{ pointerEvents: 'none' }}
    >
      <div
        className="rounded-2xl p-4 shadow-xl"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          pointerEvents: 'auto',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        }}
      >
        <div className="flex items-start gap-3">
          {/* İkon */}
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-xl"
            style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}
          >
            ✂️
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
              Randevu Yap&apos;ı Yükle
            </p>
            {isIOS ? (
              <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Safari&apos;de <strong>Paylaş</strong> butonuna bas, ardından <strong>&quot;Ana Ekrana Ekle&quot;</strong> seç.
              </p>
            ) : (
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Uygulamayı ana ekranına ekle, her yerden hızlıca aç.
              </p>
            )}
          </div>

          <button
            onClick={handleDismiss}
            className="w-7 h-7 flex items-center justify-center rounded-lg flex-shrink-0"
            style={{ color: 'var(--text-faint)' }}
            aria-label="Kapat"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {!isIOS && (
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleDismiss}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium transition active:scale-95"
              style={{
                background: 'var(--bg-subtle)',
                color: 'var(--text-muted)',
                border: '1px solid var(--border)',
              }}
            >
              Şimdi değil
            </button>
            <button
              onClick={handleInstall}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium transition active:scale-95"
              style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
            >
              Yükle
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
