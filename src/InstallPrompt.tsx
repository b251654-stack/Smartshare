import { useEffect, useState } from 'react';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

function isInstalledApp(): boolean {
  const navigatorWithStandalone = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia('(display-mode: standalone)').matches
    || window.matchMedia('(display-mode: fullscreen)').matches
    || navigatorWithStandalone.standalone === true
    || 'Capacitor' in window;
}

export default function InstallPrompt() {
  const [visible, setVisible] = useState(() => !isInstalledApp());
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!visible) return;

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setVisible(false);
      setInstallEvent(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [visible]);

  if (!visible) return null;

  const install = async () => {
    setErrorMessage('');

    if (!installEvent) {
      setShowInstructions(true);
      return;
    }

    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      setInstallEvent(null);

      if (choice.outcome === 'accepted') {
        setVisible(false);
      } else {
        setShowInstructions(true);
      }
    } catch {
      setErrorMessage('The install prompt could not be opened. Try your browser menu instead.');
      setShowInstructions(true);
      setInstallEvent(null);
    }
  };

  return (
    <aside className="pixora-install-banner" aria-label="Install PIXORA">
      <img src="/Smartshare/pixora-icon.png" alt="" />
      <div className="pixora-install-copy">
        <strong>Use PIXORA like an app</strong>
        <span>Install it from your browser. No APK download.</span>
        {showInstructions && (
          <p aria-live="polite">
            {errorMessage && <>{errorMessage} </>}
            Choose “Install app” or “Add to Home Screen” in your browser menu.
            On iPhone or iPad, use Share → Add to Home Screen; on Mac Safari, choose File → Add to Dock.
          </p>
        )}
      </div>
      <button className="pixora-install-action" type="button" onClick={() => void install()}>
        {installEvent ? 'Install' : 'How to install'}
      </button>
      <button
        className="pixora-install-close"
        type="button"
        aria-label="Dismiss install suggestion"
        onClick={() => setVisible(false)}
      >
        ×
      </button>
    </aside>
  );
}
