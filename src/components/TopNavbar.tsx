'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { ExternalLink, X } from 'lucide-react';
import { Wallet } from './Wallet';
// import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { usePathname } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { motion } from 'framer-motion';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';

type NavigationItem = {
  name: string;
  href: string;
  isExternal?: boolean;
};

const navigation: NavigationItem[] = [
  // { name: "Deposit", href: "/" },
  { name: 'Demo', href: '/' },
  { name: 'Info', href: '/info' },
  // {
  //   name: "Docs",
  //   href: "https://team-120.gitbook.io/kofi-liquid-staking",
  //   isExternal: true,
  // },
];

export default function TopNavbar() {
  const pathname = usePathname();

  return (
    <>
      <nav className=" bg-background-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-4">
              <Link
                href="https://app.kofi.finance"
                className="flex items-center gap-2"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Image src="/kofi-logo.svg" alt="Kofi Logo" width={60} height={24} />
              </Link>

              {/* Divider */}
              <div className="h-6 w-px bg-white/10" />

              <div className="hidden sm:flex items-center">
                <div className="flex">
                  {navigation.map(item =>
                    item.isExternal ? (
                      <a
                        key={item.name}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-300 hover:text-white px-3 py-2 text-[13px] font-medium inline-flex items-center gap-1"
                      >
                        {item.name}
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    ) : (
                      <Link
                        key={item.name}
                        href={item.href}
                        className={`px-3 py-2 text-[13px] font-medium ${
                          pathname === item.href
                            ? 'text-text-tertiary'
                            : 'text-text-secondary hover:text-white'
                        }`}
                      >
                        {item.name}
                      </Link>
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-4">
              <div className="flex items-center gap-2">
                {/* <UserPoints /> */}
                <Wallet />
              </div>
            </div>

            {/* Mobile menu button */}
            <div className="sm:hidden">
              <Dialog.Root>
                <Dialog.Trigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="inline-flex items-center justify-center text-gray-300"
                  >
                    <svg
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="1.5"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                      />
                    </svg>
                  </Button>
                </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay className="bg-black/50 fixed inset-0 backdrop-blur-sm z-[98]" />
                  <motion.div
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="fixed right-0 top-0 bottom-0 w-80 bg-background-primary p-4 shadow-2xl z-[99]"
                  >
                    <Dialog.Content className="relative h-full gap-8 flex flex-col">
                      <Dialog.Title asChild>
                        <VisuallyHidden />
                      </Dialog.Title>
                      <div className="w-full flex items-center justify-between">
                        <Link href="https://kofi.finance" target="_blank" rel="noopener noreferrer">
                          <Image src="/kofi-logo.svg" alt="Kofi Logo" width={60} height={24} />
                        </Link>

                        <Dialog.Close asChild>
                          <Button variant="ghost" size="icon" className="!h-6 !w-6">
                            <X stroke="hsla(60, 100%, 97%, 0.6)" className="h-6 w-6" />
                          </Button>
                        </Dialog.Close>
                      </div>
                      <div className="flex flex-col gap-2">
                        {navigation.map(item =>
                          item.isExternal ? (
                            <a
                              key={item.name}
                              href={item.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-gray-300 hover:text-white px-2 py-2 text-sm font-medium inline-flex items-center gap-1"
                            >
                              {item.name}
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          ) : (
                            <Dialog.Close asChild key={item.name}>
                              <Link
                                key={item.name}
                                href={item.href}
                                className={`px-2 py-2 text-sm font-medium ${
                                  pathname === item.href
                                    ? 'text-text-tertiary'
                                    : 'text-gray-300 hover:text-white'
                                }`}
                              >
                                {item.name}
                              </Link>
                            </Dialog.Close>
                          )
                        )}
                      </div>
                      <Wallet />
                    </Dialog.Content>
                  </motion.div>
                </Dialog.Portal>
              </Dialog.Root>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
