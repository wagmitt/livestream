'use client';

import { useEffect, useState, useRef } from 'react';
import { useWallet } from '@aptos-labs/wallet-adapter-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import { AlertTriangle, X } from 'lucide-react';
import { APP_ENV } from '@/constants';
import { networkMap } from '@/constants';

export function NetworkWarningModal() {
  const { network, connected } = useWallet();
  const [open, setOpen] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const isWrongNetwork =
    connected && network && network.name.toLowerCase() !== networkMap[APP_ENV].toLowerCase();

  // Clear timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // Check network and set up timer
  useEffect(() => {
    // Clear any existing timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (isWrongNetwork) {
      // Show modal immediately
      setOpen(true);

      // Set up timer to show modal every 5 seconds if still on wrong network
      timerRef.current = setInterval(() => {
        setOpen(true);
      }, 5000);
    } else {
      // If on correct network, close modal and clear timer
      setOpen(false);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isWrongNetwork]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md bg-background-primary border border-border-alpha-light">
        <DialogClose className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
          <X className="h-4 w-4 text-white" />
          <span className="sr-only">Close</span>
        </DialogClose>
        <DialogHeader className="flex flex-col items-center">
          <div className="h-16 w-16 rounded-full bg-yellow-500/20 flex items-center justify-center mb-4">
            <AlertTriangle className="h-9 w-9 text-yellow-500" />
          </div>
          <DialogTitle className="text-xl text-text-primary">Wrong Network</DialogTitle>
          <DialogDescription className="text-center text-text-secondary mt-2">
            Please connect to the Aptos {networkMap[APP_ENV].toLowerCase()} to use this application.
            {network && (
              <div className="mt-2">
                Current network:{' '}
                <span className="font-medium text-text-primary">{network.name}</span>
              </div>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="bg-semantic-neutral-alpha p-4 rounded-xl mt-2">
          <h3 className="text-text-primary font-medium mb-2">How to switch networks:</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="bg-semantic-neutral-alpha rounded-full p-1 mt-0.5">
                <span className="h-5 w-5 flex items-center justify-center text-text-primary font-medium">
                  1
                </span>
              </div>
              <div>
                <p className="text-text-secondary">Open your Aptos wallet extension</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="bg-semantic-neutral-alpha rounded-full p-1 mt-0.5">
                <span className="h-5 w-5 flex items-center justify-center text-text-primary font-medium">
                  2
                </span>
              </div>
              <div>
                <p className="text-text-secondary">Navigate to Settings or Network options</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="bg-semantic-neutral-alpha rounded-full p-1 mt-0.5">
                <span className="h-5 w-5 flex items-center justify-center text-text-primary font-medium">
                  3
                </span>
              </div>
              <div>
                <p className="text-text-secondary">
                  Select &quot;{networkMap[APP_ENV].toLowerCase()}&quot; from the available networks
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
