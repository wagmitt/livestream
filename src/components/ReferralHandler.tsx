'use client';

import { useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AccountInfo, useWallet } from '@aptos-labs/wallet-adapter-react';
import { BACKEND_URL } from '@/constants';
import { toast } from '@/hooks/use-toast';

export default function ReferralHandler() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { account, connected, signMessage } = useWallet();

  useEffect(() => {
    const bindReferral = async (refCode: string, account: AccountInfo) => {
      try {
        const msg = `Binding referral code to account ${refCode}`;
        const nonce = Math.random().toString(36).substring(2, 15);
        if (refCode) {
          const signature = await signMessage({
            message: msg,
            nonce: nonce,
          });
          const body = {
            message: signature.fullMessage,
            signature: signature.signature.toString(),
            address: account.address.toString(),
            public_key: account.publicKey.toString(),
            referral_code: refCode,
          };
          const response = await fetch(`${BACKEND_URL}/api/v1/referrals/bind`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
          });
          const res = await response.json();
          if (res.success) {
            toast({
              title: 'Success',
              description: 'Referral registered successfully',
            });
          } else {
            toast({
              variant: 'error',
              title: 'Error',
              description: `Failed to register referral: ${res.message.error}`,
            });
          }
          // Remove the ref code from the URL
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete('ref');
          router.replace(newUrl.pathname + newUrl.search);
        }
      } catch (error) {
        console.error(error);
      }
    };
    const refCode = searchParams.get('ref');
    if (refCode && connected && account) {
      bindReferral(refCode, account);
    }
  }, [searchParams, account, connected, router, signMessage]);

  return null;
}
