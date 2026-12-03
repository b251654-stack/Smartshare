import { useState, useSyncExternalStore } from 'react';
import { Capacitor } from '@capacitor/core';
import { pixoraIconUrl } from './appAssets';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

let pendingInstallEvent: BeforeInstallPromptEvent | null = null;
const installPromptListeners = new Set<() => void>();

function isInstalledApp(): boolean {
  const navigatorWithStandalone = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia('(display-mode: standalone)').matches
    || window.matchMedia('(display-mode: fullscreen)').matches
    || navigatorWithStandalone.standalone === true
    || Capacitor.isNativePlatform();
}

function subscribeToInstallPrompt(listener: () => void) {
  installPromptListeners.add(listener);
  return () => installPromptListeners.delete(listener);
}

function getInstallPromptSnapshot() {
  return isInstalledApp() ? null : pendingInstallEvent;
}

function notifyInstallPromptListeners() {
  installPromptListeners.forEach(listener => listener());
}

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  pendingInstallEvent = event as BeforeInstallPromptEvent;
  notifyInstallPromptListeners();
});

window.addEventListener('appinstalled', () => {
  pendingInstallEvent = null;
  notifyInstallPromptListeners();
});

export default function InstallPrompt() {
  const installEvent = useSyncExternalStore(subscribeToInstallPrompt, getInstallPromptSnapshot, () => null);
  const [dismissed, setDismissed] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if ((!installEvent && !errorMessage) || dismissed || isInstalledApp()) return null;

  const install = async () => {
    if (!installEvent) return;

    setErrorMessage('');
    try {
      await installEvent.prompt();
      await installEvent.userChoice;
      pendingInstallEvent = null;
      notifyInstallPromptListeners();
      setDismissed(true);
    } catch (error) {
      console.error('Could not start PIXORA installation.', error);
      setErrorMessage('Install could not start. Please try again later.');
      pendingInstallEvent = null;
      notifyInstallPromptListeners();
    }
  };

  return (
    <aside className="pixora-install-banner" aria-label="Install PIXORA">
      <img src={pixoraIconUrl} alt="" />
      <div className="pixora-install-copy">
        <strong>Install PIXORA</strong>
        <span>Get the PIXORA app on this device.</span>
        {errorMessage && <p role="status">{errorMessage}</p>}
      </div>
      <button
        className="pixora-install-action"
        type="button"
        onClick={() => void install()}
        disabled={!installEvent}
      >
        Install
      </button>
      <button
        className="pixora-install-close"
        type="button"
        aria-label="Dismiss install suggestion"
        onClick={() => setDismissed(true)}
      >
        ×
      </button>
    </aside>
  );
}
