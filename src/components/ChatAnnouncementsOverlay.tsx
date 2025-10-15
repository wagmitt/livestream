'use client';

import { cn } from '@/lib/utils';
import { ArrowLeftRight, TrendingDown, TrendingUp, Zap } from 'lucide-react';
import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export type ChatAnnouncement = {
  id: string;
  type: 'copy' | 'counter';
  user: string;
  side: 'Long' | 'Short';
  symbol: string;
  leverage?: number;
};

interface ChatAnnouncementsOverlayProps {
  announcements: ChatAnnouncement[];
  className?: string;
}

export function ChatAnnouncementsOverlay({
  announcements,
  className,
}: ChatAnnouncementsOverlayProps) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute bottom-4 left-4 z-30 flex max-w-[90vw] flex-col gap-2',
        className
      )}
    >
      <AnimatePresence initial={false}>
        {announcements.map(a => (
          <motion.div
            key={a.id}
            initial={{ x: -24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -24, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30, mass: 0.8 }}
            layout
            className={cn(
              'rounded-xl border px-3 py-2 shadow-md backdrop-blur',
              'bg-background-primary/70 border-border-alpha-strong'
            )}
          >
            <div className="flex items-center gap-2 text-xs">
              {a.type === 'copy' ? (
                <Zap className="h-4 w-4 text-yellow-400" />
              ) : (
                <ArrowLeftRight className="h-4 w-4 text-sky-400" />
              )}
              {a.side === 'Long' ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
              <div className="text-text-primary">
                <span className="font-semibold">{a.user}</span>{' '}
                {a.type === 'copy' ? 'copied' : 'counter-traded'}{' '}
                <span className="font-semibold">{a.side}</span> {a.symbol}{' '}
                {a.leverage ? <span className="text-text-secondary">x{a.leverage}</span> : null}
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default ChatAnnouncementsOverlay;
