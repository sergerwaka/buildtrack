import { useEffect, useRef, useState } from 'react';

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    ux_mode?: 'popup' | 'redirect';
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
  }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
  disableAutoSelect?: () => void;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: GoogleAccountsId;
      };
    };
  }
}

const CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || '';

interface Props {
  onCredential: (idToken: string) => void;
  disabled?: boolean;
}

/**
 * Renders the official Google Identity Services button.
 * It only ever hands back a Google ID token; identity is verified server-side.
 */
export default function GoogleSignInButton({ onCredential, disabled = false }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const callbackRef = useRef(onCredential);
  callbackRef.current = onCredential;

  const [gisReady, setGisReady] = useState(false);

  // Wait for the GIS script (loaded async in index.html) to become available.
  useEffect(() => {
    if (!CLIENT_ID) return;
    let attempts = 0;
    const timer = window.setInterval(() => {
      if (window.google?.accounts?.id) {
        window.clearInterval(timer);
        setGisReady(true);
        return;
      }
      attempts += 1;
      if (attempts >= 100) window.clearInterval(timer);
    }, 100);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!gisReady || disabled) return;
    const el = containerRef.current;
    if (!el || !window.google?.accounts?.id) return;

    el.innerHTML = '';
    window.google.accounts.id.initialize({
      client_id: CLIENT_ID,
      ux_mode: 'popup',
      callback: (response) => {
        if (response.credential) callbackRef.current(response.credential);
      },
    });
    window.google.accounts.id.renderButton(el, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      text: 'continue_with',
      shape: 'rectangular',
      logo_alignment: 'left',
      width: Math.max(200, Math.min(400, el.clientWidth || 320)),
    });
  }, [gisReady, disabled]);

  if (!CLIENT_ID) {
    // No client ID configured: show a disabled placeholder instead of a broken button.
    return (
      <button type="button" className="google-btn" disabled title="Google sign-in is not configured">
        <GoogleLogo />
        Continue with Google
      </button>
    );
  }

  return (
    <div className="google-btn-slot">
      <div ref={containerRef} className="google-btn-render" />
      {!gisReady && (
        <button type="button" className="google-btn" disabled>
          <GoogleLogo />
          Continue with Google
        </button>
      )}
    </div>
  );
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
