'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Send, TrendingDown, TrendingUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type TradeInfo = {
  side: 'Long' | 'Short';
  symbol: string;
  entry?: number;
  leverage?: number;
};

type ChatMessage = {
  id: string;
  user?: string;
  text?: string;
  age: string;
  kind?: 'text' | 'announcement';
  trade?: TradeInfo;
};

interface LiveChatProps {
  className?: string;
  onStreamerTrade?: (trade: TradeInfo) => void;
  onStreamerCloseTrade?: (trade: TradeInfo) => void;
  onCopyTrade?: (user: string, trade: TradeInfo) => void;
  onCounterTrade?: (user: string, trade: TradeInfo) => void;
}

const getUserColor = (name: string) => {
  if (name === 'YOU') return 'hsl(210 90% 65%)';
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    // Simple deterministic hash
    hash = (hash << 5) - hash + name.charCodeAt(i);
    hash |= 0; // Convert to 32bit integer
  }
  const hue = Math.abs(hash) % 360; // 0-359
  const saturation = 70; // percent
  const lightness = 65; // percent
  return `hsl(${hue} ${saturation}% ${lightness}%)`;
};

export default function LiveChat({
  className,
  onStreamerTrade,
  onStreamerCloseTrade,
  onCopyTrade,
  onCounterTrade,
}: LiveChatProps) {
  const { toast } = useToast();
  const GOAL_USD = 10_000_000;
  const NOTIONAL_PER_TRADE_USD = 100;
  const [volumeUsd, setVolumeUsd] = useState(0);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', kind: 'text', user: 'EXTREME-ROOK-MOCCASIN', text: 'oh', age: '12h' },
    { id: '2', kind: 'text', user: 'THOROUGH-VIPER-WHITE', text: 'hie', age: '12h' },
    { id: '3', kind: 'text', user: 'TORY-GULL-MOCCASIN', text: 'good', age: '8h' },
    { id: '4', kind: 'text', user: 'SOLE-TAKIN-PINK', text: 'hola kiki', age: '6h' },
    { id: '5', kind: 'text', user: 'SOLE-TAKIN-PINK', text: '오 예', age: '6h' },
    { id: '6', kind: 'text', user: 'COOPERATIVE-BISON-GRAY', text: 'руH', age: '6h' },
    { id: '7', kind: 'text', user: 'COOPERATIVE-BISON-GRAY', text: 'Hey', age: '6h' },
    { id: '8', kind: 'text', user: 'COOPERATIVE-BISON-GRAY', text: 'Hey', age: '6h' },
    { id: '9', kind: 'text', user: 'XENIAL-ANACONDA-PURPLE', text: 'hey', age: '2h' },
  ]);

  const users = useMemo(
    () => [
      'FRIENDLY-LYNX-ORANGE',
      'BOLD-RAVEN-BLUE',
      'CURIOUS-OTTER-TEAL',
      'MIGHTY-MAMMOTH-GRAY',
      'SNEAKY-FOX-RED',
      'WISE-OWL-PURPLE',
    ],
    []
  );

  const sampleTexts = useMemo(
    () => [
      'gm',
      'gn',
      'yo',
      'haha',
      'lfg',
      'let’s gooo',
      'nice stream',
      'music slaps',
      'sound is clean',
      'send it',
      'full send',
      'to the moon',
      'back to zero',
      'wen',
      'wen giveaway?',
      'wen token',
      'wen airdrop',
      'airdrop confirmed?',
      'airdrop soon',
      'alpha pls',
      'that’s alpha',
      'degen mode',
      'we degen',
      'wagmi',
      'ngmi',
      'ser',
      'fren',
      'copium',
      'hopium',
      'rekt',
      'super rekt',
      'bags packed',
      'buy the dip',
      'sell the rip',
      'sending vibes ✨',
      'leverage maxed',
      'x50 long',
      'x50 short',
      'perps printing',
      'funding high',
      'OI spiking',
      'open interest nuked',
      'liquidation cascade',
      'stop hunt',
      'stop-loss hit',
      'entry hit',
      'exit hit',
      'tp hit',
      'ath soon',
      'atl vibes',
      'new ATH 🔥',
      'new ATL 😬',
      'breakout incoming',
      'breakout confirmed',
      'fakeout?',
      'range bound',
      'support holding',
      'resistance rejected',
      'wick city',
      'green candles',
      'red candles',
      'volume up',
      'liquidity thin',
      'add LP',
      'pulling LP',
      'MEV bots cooking',
      'gas spiking',
      'slippage crazy',
      'arb opportunity',
      'spot vs perps',
      'hedged',
      'unhedged',
      'size?',
      'size up',
      'size down',
      'whales accumulating',
      'whales dumping',
      'paper hands',
      'diamond hands',
      'ape in',
      'aping',
      'add to bag',
      'dumping bags',
      'pnl green',
      'pnl red',
      'risk-on',
      'risk-off',
      'macro bad',
      'macro good',
      'news soon?',
      'rumor mill',
      'devs awake?',
      'devs do something',
      'chart looks clean',
      'chart looks cooked',
      'lines drawn',
      'TA invalidated',
      'FA strong',
      'vibes-based entry',
      'tokenomics clean',
      'vest cliff soon',
      'cliff unlock soon',
      'emissions heavy',
      'APR insane',
      'APY farm time',
      'yield go brr',
      'fees low',
      'fees high',
      'cex listing when?',
      'dex only',
      'bridge stuck?',
      'bridge smooth',
      'sniped entry',
      'sniper bot',
      'front-run?',
      'back-run?',
      'laddered bids',
      'laddered asks',
    ],
    []
  );

  const listRef = useRef<HTMLDivElement | null>(null);

  const symbols = useMemo(() => ['BTC/USDT', 'ETH/USDT', 'APT/USDT', 'SOL/USDT'], []);

  const handleSend = () => {
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    const newMsg: ChatMessage = {
      id: `${Date.now()}`,
      kind: 'text',
      user: 'YOU',
      text: trimmed,
      age: 'now',
    };
    setMessages(prev => [newMsg, ...prev]);
    setChatInput('');
  };

  const handleCopyTrade = (trade: TradeInfo) => {
    toast({
      variant: 'success',
      title: 'Trade ready',
      description: `Prefilled ${trade.side} ${trade.symbol} at ${trade.entry ?? 'market'} x${trade.leverage ?? 1}`,
    });
    onCopyTrade?.('YOU', trade);
    setVolumeUsd(v => v + NOTIONAL_PER_TRADE_USD);
  };

  const handleCounterTrade = (trade: TradeInfo) => {
    const opposite = trade.side === 'Long' ? 'Short' : 'Long';
    toast({
      variant: 'warning',
      title: 'Counter trade ready',
      description: `Prefilled ${opposite} ${trade.symbol} at ${trade.entry ?? 'market'} x${trade.leverage ?? 1}`,
    });
    onCounterTrade?.('YOU', trade);
    setVolumeUsd(v => v + NOTIONAL_PER_TRADE_USD);
  };

  useEffect(() => {
    const getRandomDelay = () => 3000 + Math.floor(Math.random() * 5000); // 3-8s
    let timeoutId: NodeJS.Timeout;

    const pushRandomMessage = () => {
      const user = users[Math.floor(Math.random() * users.length)];
      const text = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
      const msg: ChatMessage = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        kind: 'text',
        user,
        text,
        age: 'now',
      };
      setMessages(prev => [msg, ...prev]);
      timeoutId = setTimeout(pushRandomMessage, getRandomDelay());
    };

    timeoutId = setTimeout(pushRandomMessage, getRandomDelay());
    return () => {
      clearTimeout(timeoutId);
    };
  }, [users, sampleTexts]);

  // 30s open/close trade simulation (guarded against StrictMode double-invoke)
  const lastOpenTradeRef = useRef<TradeInfo | null>(null);
  const simulationInitializedRef = useRef(false);
  const tradeCbRef = useRef<typeof onStreamerTrade | undefined>(onStreamerTrade);
  const closeCbRef = useRef<typeof onStreamerCloseTrade | undefined>(onStreamerCloseTrade);
  useEffect(() => {
    tradeCbRef.current = onStreamerTrade;
  }, [onStreamerTrade]);
  useEffect(() => {
    closeCbRef.current = onStreamerCloseTrade;
  }, [onStreamerCloseTrade]);

  useEffect(() => {
    if (simulationInitializedRef.current) return;
    simulationInitializedRef.current = true;
    const chooseTrade = (): TradeInfo => {
      const side: TradeInfo['side'] = Math.random() < 0.5 ? 'Long' : 'Short';
      const symbol = symbols[Math.floor(Math.random() * symbols.length)];
      const entry = Number((Math.random() * 1000 + 10).toFixed(2));
      const leverage = [1, 2, 5, 10, 20][Math.floor(Math.random() * 5)];
      return { side, symbol, entry, leverage };
    };

    const openTrade = (t: TradeInfo) => {
      lastOpenTradeRef.current = t;
      const msg: ChatMessage = {
        id: `${Date.now()}-trade-${Math.random().toString(16).slice(2)}`,
        kind: 'announcement',
        age: 'now',
        trade: t,
        text: `Streamer opened a ${t.side} on ${t.symbol}`,
      };
      setMessages(prev => [msg, ...prev]);
      setVolumeUsd(v => v + NOTIONAL_PER_TRADE_USD);
      try {
        const evt = new CustomEvent('streamer-trade', { detail: t });
        window.dispatchEvent(evt);
      } catch {}
      tradeCbRef.current?.(t);
    };

    const closeTrade = () => {
      const t = lastOpenTradeRef.current;
      if (!t) return;
      const msg: ChatMessage = {
        id: `${Date.now()}-trade-close-${Math.random().toString(16).slice(2)}`,
        kind: 'announcement',
        age: 'now',
        trade: t,
        text: `Streamer closed ${t.side} on ${t.symbol}`,
      };
      setMessages(prev => [msg, ...prev]);
      setVolumeUsd(v => v + NOTIONAL_PER_TRADE_USD);
      try {
        const evt = new CustomEvent('streamer-trade-close', {
          detail: { symbol: t.symbol, side: t.side },
        });
        window.dispatchEvent(evt);
      } catch {}
      closeCbRef.current?.(t);
      lastOpenTradeRef.current = null;
    };

    // Start with an immediate open, then alternate every 30s
    openTrade(chooseTrade());
    const intervalId = setInterval(() => {
      if (lastOpenTradeRef.current) {
        closeTrade();
      } else {
        openTrade(chooseTrade());
      }
    }, 30000);

    return () => {
      clearInterval(intervalId);
      simulationInitializedRef.current = false;
    };
  }, [symbols]);

  useEffect(() => {
    if (!listRef.current) return;
    // Keep scroll at top since newest is prepended at the top
    listRef.current.scrollTop = 0;
  }, [messages.length]);

  return (
    <Card className={`border-border-alpha-strong bg-background-secondary ${className ?? ''}`}>
      <CardContent className="pt-6">
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-text-secondary">Stream Goal</span>
            <span className="text-text-secondary">
              {`${volumeUsd.toLocaleString(undefined, { maximumFractionDigits: 0 })} / ${GOAL_USD.toLocaleString()}`}
            </span>
          </div>
          <div className="relative h-3 rounded-full overflow-hidden border border-border-alpha-subtle bg-background-primary">
            <div
              className="absolute inset-0 opacity-20 animate-pulse"
              style={{
                background:
                  'linear-gradient(90deg, rgba(168,85,247,0.6), rgba(59,130,246,0.6), rgba(34,197,94,0.6))',
              }}
            />
            <div
              className="h-full rounded-full shadow-[0_0_18px_rgba(56,189,248,0.55)]"
              style={{
                width: `${Math.min(100, (volumeUsd / GOAL_USD) * 100)}%`,
                background:
                  'repeating-linear-gradient(45deg, rgba(56,189,248,0.95) 0 10px, rgba(34,197,94,0.95) 10px 20px)',
                transition: 'width 400ms ease',
                filter: 'drop-shadow(0 0 6px rgba(56,189,248,0.6))',
              }}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0) 60%)',
                mixBlendMode: 'overlay',
              }}
            />
          </div>
        </div>
        <div className="flex items-center justify-between mb-3">
          <div className="font-medium text-text-primary">Live Chat</div>
          <Badge variant="outline" className="text-xs text-text-primary">
            Enabled
          </Badge>
        </div>
        <div ref={listRef} className="h-[420px] overflow-y-auto pr-1 space-y-4">
          {messages.map(m => (
            <div key={m.id} className="text-sm">
              {m.kind === 'announcement' && m.trade ? (
                <div className="rounded-lg border border-border-alpha-subtle bg-background-primary/50 p-3">
                  <div className="mb-1 text-xs text-text-secondary">Announcement</div>
                  <div className="flex items-center gap-2">
                    {m.trade.side === 'Long' ? (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                    <div className="font-medium text-text-primary">{m.text}</div>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-text-secondary">
                    <div>
                      <div className="text-text-secondary">Pair</div>
                      <div className="text-text-primary">{m.trade.symbol}</div>
                    </div>
                    <div>
                      <div className="text-text-secondary">Entry</div>
                      <div className="text-text-primary">{m.trade.entry ?? 'market'}</div>
                    </div>
                    <div>
                      <div className="text-text-secondary">Leverage</div>
                      <div className="text-text-primary">x{m.trade.leverage ?? 1}</div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Button
                      size="sm"
                      className="h-8 px-3"
                      onClick={() => handleCopyTrade(m.trade!)}
                    >
                      Copy Trade
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="h-8 px-3"
                      onClick={() => handleCounterTrade(m.trade!)}
                    >
                      Counter Trade
                    </Button>
                    <div className="ml-auto text-xs text-text-secondary">{m.age}</div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 text-text-secondary">
                    <span
                      className="truncate max-w-[70%]"
                      style={{ color: getUserColor(m.user || '') }}
                    >
                      {m.user}
                    </span>
                    <span className="text-xs">{m.age}</span>
                  </div>
                  <div className="text-text-primary">{m.text}</div>
                </>
              )}
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2">
          <input
            value={chatInput}
            onChange={e => setChatInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Type a message..."
            className="flex-1 h-10 rounded-lg bg-background-primary px-3 text-sm outline-none border border-border-alpha-subtle focus:border-border-alpha-strong text-text-primary placeholder:text-text-secondary"
          />
          <Button className="h-10 px-3" onClick={handleSend}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
