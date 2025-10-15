'use client';

import { useEffect, useState } from 'react';
import { TermsDialog } from '@/components/TermsDialog';
import { getLocalStorage, setLocalStorage, STORAGE_KEYS } from '@/lib/localStorage';

export function TermsDialogManager() {
  const [showTerms, setShowTerms] = useState(false);
  const [forceShow, setForceShow] = useState(false);

  useEffect(() => {
    // Don't show immediately to prevent flash during page load
    const timer = setTimeout(() => {
      // Check if terms have been accepted before
      const hasAccepted = getLocalStorage(STORAGE_KEYS.TERMS_ACCEPTED, false);

      if (!hasAccepted) {
        // If user hasn't accepted terms, show the dialog and force it to stay open
        setShowTerms(true);
        setForceShow(true);
      } else {
        // Check if we need to show terms again (based on timestamp)
        const timestamp = getLocalStorage<number>(`${STORAGE_KEYS.TERMS_ACCEPTED}_timestamp`, 0);
        const now = Date.now();
        const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000; // 30 days in milliseconds

        if (timestamp === 0 || now - timestamp > thirtyDaysInMs) {
          setShowTerms(true);
          setForceShow(true);
        }
      }
    }, 1000); // Short delay to ensure smooth page load first

    return () => clearTimeout(timer);
  }, []);

  const handleAcceptTerms = () => {
    // Store the acceptance and timestamp
    setLocalStorage(STORAGE_KEYS.TERMS_ACCEPTED, true);
    setLocalStorage(`${STORAGE_KEYS.TERMS_ACCEPTED}_timestamp`, Date.now());

    // Now we can allow the dialog to close
    setForceShow(false);
    setShowTerms(false);

    // Log acceptance for debugging
    console.log('Terms accepted and saved to localStorage');
  };

  const handleOpenChange = (open: boolean) => {
    // Only allow closing if not forced to show
    if (!forceShow || open) {
      setShowTerms(open);
    }
  };

  return (
    <TermsDialog
      open={showTerms}
      onOpenChange={handleOpenChange}
      onAccept={handleAcceptTerms}
      forceOpen={forceShow}
    />
  );
}
