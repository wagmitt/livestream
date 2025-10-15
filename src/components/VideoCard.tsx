'use client';

import { Card, CardContent } from '@/components/ui/card';
import TopOverlay, { TopOverlayItem } from '@/components/TopOverlay';
import ChatAnnouncementsOverlay, { ChatAnnouncement } from '@/components/ChatAnnouncementsOverlay';

type VideoCardProps = {
  videoSrc: string;
  topOverlays: TopOverlayItem[];
  chatAnnouncements: ChatAnnouncement[];
};

export default function VideoCard({ videoSrc, topOverlays, chatAnnouncements }: VideoCardProps) {
  return (
    <Card className="overflow-hidden border-border-alpha-strong bg-background-secondary">
      <CardContent className="p-0">
        <div className="relative w-full aspect-video bg-black">
          <iframe
            className="absolute inset-0 h-full w-full"
            src={videoSrc}
            title="YouTube video player"
            sandbox="allow-same-origin allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-presentation"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="origin-when-cross-origin"
            allowFullScreen
          />

          {/* Overlays inside the video container */}
          <TopOverlay items={topOverlays} />
          <ChatAnnouncementsOverlay announcements={chatAnnouncements} />
        </div>
      </CardContent>
    </Card>
  );
}
