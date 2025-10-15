import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Kofi Trade — Live Stream Trading Platform',
  description:
    'Kofi Trade turns trading into a live, social experience. Streamers run interactive trading shows; viewers copy trade, counter trade, and engage in real time.',
  openGraph: {
    title: 'Kofi Trade — Live Stream Trading Platform',
    description:
      'Streamers host interactive trading shows. Viewers copy or counter trade in real time.',
    url: 'https://app.kofi.finance/info',
    siteName: 'Kofi Trade',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kofi Trade — Live Stream Trading Platform',
    description:
      'Streamers host interactive trading shows. Viewers copy or counter trade in real time.',
    images: ['/og-image.png'],
  },
};

export default function InfoPage() {
  return (
    <div className="mx-auto max-w-5xl py-8 sm:py-10 md:py-12">
      <section className="mb-8 sm:mb-10 md:mb-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary" className="uppercase tracking-wide">
                Announcement
              </Badge>
              <span className="text-text-tertiary text-xs sm:text-sm">Now in live demo</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold leading-tight text-white">
              Kofi Trade — where trading meets live entertainment
            </h1>
            <p className="mt-3 text-text-secondary max-w-2xl">
              A live stream platform where creators run interactive trading shows. Viewers can copy
              trade or counter trade the streamer in real time, turning market moves into a social,
              high-energy experience.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/demo">
              <Button size="sm" className="min-w-28">
                Try the demo
              </Button>
            </Link>
            <Link href="https://app.kofi.finance" target="_blank" rel="noopener noreferrer">
              <Button size="sm" variant="secondary" className="min-w-28">
                Launch app
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8 md:mb-12">
        <Card className="bg-background-tertiary/40">
          <CardHeader>
            <CardTitle className="text-white">Why now</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-text-secondary">
            Trading is already content. We’re betting charismatic streamers will drive real order
            flow and volume—think creators like Satto or Jadoodoo—by making each trade a moment the
            audience can join.
          </CardContent>
        </Card>
        <Card className="bg-background-tertiary/40">
          <CardHeader>
            <CardTitle className="text-white">What it is</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-text-secondary">
            A creator console for live trading shows and a viewer interface that lets the audience
            copy trade or take the other side instantly—plus chat, polls, and overlays that make it
            fun.
          </CardContent>
        </Card>
        <Card className="bg-background-tertiary/40">
          <CardHeader>
            <CardTitle className="text-white">Business model</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-text-secondary">
            Builder codes that attribute volume to streamers, and referral fees on eligible
            transactions. Optional creator tools and premium features over time.
          </CardContent>
        </Card>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-8 md:mb-12">
        <Card className="bg-background-tertiary/30">
          <CardHeader>
            <CardTitle className="text-white">For streamers</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-text-secondary space-y-2">
            <ul className="list-disc pl-5 space-y-1">
              <li>Run trades from a streamlined creator console with on-screen overlays</li>
              <li>Share a builder code to earn attributed referral fees</li>
              <li>Engage via live chat, polls, and interactive moments</li>
              <li>Grow audience loyalty with streaks, badges, and unique callouts</li>
            </ul>
          </CardContent>
        </Card>
        <Card className="bg-background-tertiary/30">
          <CardHeader>
            <CardTitle className="text-white">For viewers</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-text-secondary space-y-2">
            <ul className="list-disc pl-5 space-y-1">
              <li>Copy trade or counter trade the streamer in a tap</li>
              <li>Compete on leaderboards and earn recognition for smart moves</li>
              <li>Join social mechanics that make market moves exciting</li>
              <li>Stay for the show, not just the chart</li>
            </ul>
          </CardContent>
        </Card>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 mb-10">
        <Card className="bg-background-tertiary/20">
          <CardHeader>
            <CardTitle className="text-white">Differentiation</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-text-secondary space-y-2">
            <ul className="list-disc pl-5 space-y-1">
              <li>Live-native UX: built around stream dynamics, not retrofitted trading UIs</li>
              <li>One-click viewer participation: copy or counter without leaving the stream</li>
              <li>Attribution-first economics: builder codes map volume to creators</li>
            </ul>
          </CardContent>
          <CardFooter className="flex gap-2">
            <Link href="/demo">
              <Button size="sm">See it in action</Button>
            </Link>
          </CardFooter>
        </Card>
        <Card className="bg-background-tertiary/20">
          <CardHeader>
            <CardTitle className="text-white">Safety and transparency</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-text-secondary space-y-2">
            <ul className="list-disc pl-5 space-y-1">
              <li>Clear, opt-in actions for copy/counter trades</li>
              <li>Upfront fees and attribution disclosures</li>
              <li>Non-custodial by default where supported; user controls their own wallet</li>
            </ul>
          </CardContent>
        </Card>
        <Card className="bg-background-tertiary/20">
          <CardHeader>
            <CardTitle className="text-white">What’s next</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-text-secondary space-y-2">
            <ul className="list-disc pl-5 space-y-1">
              <li>Deeper creator analytics and audience CRM</li>
              <li>Programmable on-stream interactions and games</li>
              <li>Expanded asset coverage and order types</li>
            </ul>
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-white text-xl font-semibold">Ready to stream or tune in?</h2>
          <p className="text-text-secondary mt-1">Jump into the demo or open the app to explore.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/demo">
            <Button size="sm">Try the demo</Button>
          </Link>
          <Link href="https://app.kofi.finance" target="_blank" rel="noopener noreferrer">
            <Button size="sm" variant="secondary">
              Launch app
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
