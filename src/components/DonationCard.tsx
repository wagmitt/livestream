'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

type DonationCardProps = {
  donationPresets: number[];
  selectedDonation: number | null;
  onSelectDonation: (amount: number) => void;
  donationMessage: string;
  onChangeDonationMessage: (value: string) => void;
  onSend: () => void;
};

export default function DonationCard({
  donationPresets,
  selectedDonation,
  onSelectDonation,
  donationMessage,
  onChangeDonationMessage,
  onSend,
}: DonationCardProps) {
  return (
    <Card className="border-border-alpha-strong bg-background-secondary">
      <CardContent className="pt-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-medium text-text-primary">Donate (APT)</h3>
          <div className="text-xs text-text-secondary">Sent directly to streamer</div>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          {donationPresets.map(amount => (
            <Button
              key={amount}
              variant={selectedDonation === amount ? 'default' : 'secondary'}
              size="sm"
              className="h-7"
              onClick={() => onSelectDonation(amount)}
            >
              {amount} APT
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            value={donationMessage}
            onChange={e => onChangeDonationMessage(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') onSend();
            }}
            placeholder={
              selectedDonation
                ? `Add a message for ${selectedDonation} APT donation…`
                : 'Select an amount, then add a message…'
            }
            className="flex-1 h-10 rounded-lg bg-background-primary px-3 text-sm outline-none border border-border-alpha-subtle focus:border-border-alpha-strong text-text-primary placeholder:text-text-secondary"
            maxLength={160}
          />
          <Button
            className="h-10 px-3"
            onClick={onSend}
            disabled={!selectedDonation || donationMessage.trim() === ''}
          >
            Send
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
