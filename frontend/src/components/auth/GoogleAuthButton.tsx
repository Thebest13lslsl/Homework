import React, { useEffect, useRef } from 'react';

interface GoogleAuthButtonProps {
  onSuccess: (credential: string) => void;
  onError?: (error: any) => void;
  loading?: boolean;
}

const GoogleAuthButton: React.FC<GoogleAuthButtonProps> = ({ onSuccess, onError, loading }) => {
  const buttonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load Google Sign-In script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (window.google && buttonRef.current) {
        window.google.accounts.id.initialize({
          client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID,
          callback: (response: any) => {
            if (response.credential) {
              onSuccess(response.credential);
            }
          },
        });

        window.google.accounts.id.renderButton(buttonRef.current, {
          type: 'standard',
          size: 'large',
          text: 'signin_with',
          width: '100%',
        });
      }
    };

    script.onerror = () => {
      onError?.({
        message: 'Failed to load Google Sign-In',
      });
    };

    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [onSuccess, onError]);

  return (
    <div ref={buttonRef} className="flex justify-center">
      {loading && <div className="animate-pulse text-slate-400">Loading...</div>}
    </div>
  );
};

declare global {
  interface Window {
    google: any;
  }
}

export default GoogleAuthButton;
