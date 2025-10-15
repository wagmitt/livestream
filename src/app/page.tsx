'use client';

import { useMemo, useState } from 'react';
// Add useEffect for mock simulation and sound hooks
import { useEffect, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, Clock, MessagesSquare, User } from 'lucide-react';
import LiveChat from '@/components/LiveChat';
import type { TopOverlayItem } from '@/components/TopOverlay';
import type { ChatAnnouncement } from '@/components/ChatAnnouncementsOverlay';
import VideoCard from '@/components/VideoCard';
import StreamInfoCard from '@/components/StreamInfoCard';
import DonationCard from '@/components/DonationCard';

interface AudioWindow extends Window {
  AudioContext?: typeof window.AudioContext;
  webkitAudioContext?: typeof window.AudioContext;
}

export default function Home() {
  const [selectedDonation, setSelectedDonation] = useState<number | null>(null);
  const [donationMessage, setDonationMessage] = useState<string>('');
  const [topOverlays, setTopOverlays] = useState<TopOverlayItem[]>([]);
  const [chatAnnouncements, setChatAnnouncements] = useState<ChatAnnouncement[]>([]);

  const donationPresets = useMemo(() => [10, 25, 50, 100, 500], []);
  const demoUsers = useMemo(
    () => [
      'BOLD-RAVEN-BLUE',
      'CURIOUS-OTTER-TEAL',
      'MIGHTY-MAMMOTH-GRAY',
      'SNEAKY-FOX-RED',
      'WISE-OWL-PURPLE',
      'GIGA-WHALE-GREEN',
    ],
    []
  );
  const demoSymbols = useMemo(() => ['BTC/USDT', 'ETH/USDT', 'APT/USDT', 'SOL/USDT'], []);
  const demoDonations = useMemo(() => [5, 10, 20, 50, 100, 250, 500], []);

  // Placeholder sound: quick chirp using Web Audio API (no asset required)
  const playOverlaySound = useCallback((pitchHz: number) => {
    try {
      const AudioCtx =
        (window as AudioWindow).AudioContext || (window as AudioWindow).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(pitchHz, ctx.currentTime);
      o.connect(g);
      g.connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.02);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22);
      o.stop(ctx.currentTime + 0.25);
    } catch {
      // placeholder only
    }
  }, []);

  const pushTopOverlay = useCallback(
    (item: Omit<TopOverlayItem, 'id'>) => {
      const withId: TopOverlayItem = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        ...item,
      };
      setTopOverlays(prev => [withId, ...prev].slice(0, 5));
      // Play placeholder sound (higher pitch)
      playOverlaySound(880);
      // Auto dismiss after 7s
      window.setTimeout(() => {
        setTopOverlays(prev => prev.filter(x => x.id !== withId.id));
      }, 7000);
    },
    [playOverlaySound]
  );

  const speakText = useCallback((text: string) => {
    try {
      if (typeof window === 'undefined') return;
      const synth = window.speechSynthesis;
      if (!synth) return;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      synth.cancel();
      synth.speak(utterance);
    } catch {
      // best-effort TTS
    }
  }, []);

  const handleSendDonation = useCallback(() => {
    const trimmed = donationMessage.trim();
    if (!selectedDonation || trimmed === '') return;
    pushTopOverlay({
      type: 'donation',
      title: `You donated ${selectedDonation} APT!`,
      subtitle: trimmed,
    });
    speakText(trimmed);
    setDonationMessage('');
    setSelectedDonation(null);
  }, [donationMessage, selectedDonation, pushTopOverlay, speakText]);

  const pushChatAnnouncement = useCallback(
    (a: Omit<ChatAnnouncement, 'id'>) => {
      const withId: ChatAnnouncement = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        ...a,
      };
      setChatAnnouncements(prev => [withId, ...prev].slice(0, 5));
      // Play placeholder sound (lower pitch)
      playOverlaySound(660);
      // Auto dismiss after 6s
      window.setTimeout(() => {
        setChatAnnouncements(prev => prev.filter(x => x.id !== withId.id));
      }, 6000);
    },
    [playOverlaySound]
  );

  // Mock simulators for demo
  useEffect(() => {
    let donationTimer: number;
    let chatTimer: number;

    const scheduleDonation = () => {
      const delay = 12000 + Math.floor(Math.random() * 12000); // 12-24s
      donationTimer = window.setTimeout(() => {
        const amt = demoDonations[Math.floor(Math.random() * demoDonations.length)];
        pushTopOverlay({
          type: 'donation',
          title: `${demoUsers[Math.floor(Math.random() * demoUsers.length)]} donated ${amt} APT!`,
          subtitle: 'Stream fuel incoming 🚀',
        });
        scheduleDonation();
      }, delay);
    };

    const scheduleChatAnnouncement = () => {
      const delay = 9000 + Math.floor(Math.random() * 9000); // 9-18s
      chatTimer = window.setTimeout(() => {
        const type = Math.random() < 0.5 ? 'copy' : ('counter' as const);
        const side = Math.random() < 0.5 ? 'Long' : ('Short' as const);
        const symbol = demoSymbols[Math.floor(Math.random() * demoSymbols.length)];
        const user = demoUsers[Math.floor(Math.random() * demoUsers.length)];
        const leverage = [1, 2, 5, 10, 20][Math.floor(Math.random() * 5)];
        pushChatAnnouncement({ type, user, side, symbol, leverage });
        scheduleChatAnnouncement();
      }, delay);
    };

    scheduleDonation();
    scheduleChatAnnouncement();

    return () => {
      window.clearTimeout(donationTimer);
      window.clearTimeout(chatTimer);
    };
  }, [demoUsers, demoSymbols, demoDonations, pushTopOverlay, pushChatAnnouncement]);

  return (
    <div className="w-full text-text-primary">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-semibold">ZERO or VALHALLA 24H Streamathon</h1>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-text-secondary">
          <div className="flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4" />
            <span>13/10/2025</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            <span>04:00</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MessagesSquare className="h-4 w-4" />
            <span>50 messages</span>
          </div>
          <div className="flex items-center gap-1.5">
            <User className="h-4 w-4" />
            <span>by 0x0c5d...3c3d</span>
          </div>
          <Badge className="ml-auto text-text-primary">LIVE</Badge>
        </div>
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Video + Support */}
        <div className="lg:col-span-2 space-y-6">
          <VideoCard
            videoSrc="https://www.youtube-nocookie.com/embed/iADjuV767O8?rel=0&modestbranding=1&enablejsapi=1"
            topOverlays={topOverlays}
            chatAnnouncements={chatAnnouncements}
          />

          {/* Stream info */}
          <StreamInfoCard
            statusLabel="Scheduled"
            scheduledStart="13/10/2025, 04:00:00"
            createdAt="10/10/2025, 00:53:43"
          />
        </div>

        {/* Right: Chat */}
        <div className="lg:col-span-1 space-y-6">
          <LiveChat
            onStreamerTrade={trade =>
              pushTopOverlay({
                type: 'stream-trade',
                title: `Streamer opened a ${trade.side} on ${trade.symbol}`,
                subtitle: `Entry ${trade.entry ?? 'market'} · x${trade.leverage ?? 1}`,
              })
            }
            onStreamerCloseTrade={trade =>
              pushTopOverlay({
                type: 'stream-trade-close',
                title: `Streamer closed ${trade.side} on ${trade.symbol}`,
                subtitle: `x${trade.leverage ?? 1}`,
              })
            }
            onCopyTrade={(user, trade) =>
              pushChatAnnouncement({
                type: 'copy',
                user,
                side: trade.side,
                symbol: trade.symbol,
                leverage: trade.leverage,
              })
            }
            onCounterTrade={(user, trade) =>
              pushChatAnnouncement({
                type: 'counter',
                user,
                side: trade.side === 'Long' ? 'Short' : 'Long',
                symbol: trade.symbol,
                leverage: trade.leverage,
              })
            }
          />

          <DonationCard
            donationPresets={donationPresets}
            selectedDonation={selectedDonation}
            onSelectDonation={setSelectedDonation}
            donationMessage={donationMessage}
            onChangeDonationMessage={setDonationMessage}
            onSend={handleSendDonation}
          />
        </div>
      </div>
    </div>
  );
}
