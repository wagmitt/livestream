'use client';

import Image from 'next/image';
import { useEffect } from 'react';

export default function BlockedPage() {
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  return (
    <div className="z-50 absolute inset-0 flex flex-col items-center justify-center h-screen w-full bg-background-primary text-text-primary p-4">
      <div className="max-w-md w-full p-8 space-y-6  text-text-primary rounded-lg shadow-xl flex flex-col items-center">
        <Image
          src="/oof-matcha.svg"
          alt="Access Denied Illustration"
          width={220}
          height={147}
          priority
        />
        <div className="text-center space-y-4 mt-6">
          <h1 className="text-4xl font-extrabold text-destructive">Access Denied</h1>
          <p className="text-lg text-text-primary">
            Sorry! We are unable to provide services in your jurisdiction!
          </p>
          <p className="mt-4 text-sm text-text-secondary">
            If you believe this is an error, please contact support.
          </p>
        </div>
      </div>
    </div>
  );
}
