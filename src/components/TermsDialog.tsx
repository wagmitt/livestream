'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import { fetchContent, ContentType } from '@/lib/terms-utils';

interface TermsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAccept: () => void;
  forceOpen?: boolean;
}

export function TermsDialog({ open, onOpenChange, onAccept, forceOpen = false }: TermsDialogProps) {
  const [accepted, setAccepted] = useState(false);
  const [content, setContent] = useState<string>('');
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadContent() {
      setIsLoading(true);
      const { content, lastUpdated } = await fetchContent(ContentType.TERMS);
      setContent(content);
      setLastUpdated(lastUpdated);
      setIsLoading(false);
    }

    loadContent();
  }, []);

  const handleAccept = () => {
    if (accepted) {
      onAccept();
    }
  };

  const handleOpenChange = (open: boolean) => {
    // Only allow closing if not forced open
    if (!forceOpen || open) {
      onOpenChange(open);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="w-[90%] max-w-xl p-4 rounded-lg bg-[#1A1A1A] overflow-y-auto border-border-alpha-strong border overflow-hidden"
        onEscapeKeyDown={e => forceOpen && e.preventDefault()}
        onPointerDownOutside={e => forceOpen && e.preventDefault()}
        onInteractOutside={e => forceOpen && e.preventDefault()}
      >
        <div className="flex flex-col h-fit">
          {/* Logo */}
          <div className="pt-4 lg:pt-6 pb-2 lg:pb-4 flex justify-center">
            <Image
              src="/kofi-logo.svg"
              alt="Kofi Logo"
              width={160}
              height={64}
              className="opacity-90"
            />
          </div>

          {/* Title */}
          <h2 className="text-white text-lg lg:text-xl font-medium text-center mb-4">
            Terms of Use
            {lastUpdated && (
              <span className="block text-xs lg:text-sm text-gray-300 mt-1">
                Last Updated: {lastUpdated}
              </span>
            )}
          </h2>

          {/* Terms content */}
          <div
            className="overflow-y-auto px-6 py-4 mx-4 mb-4 bg-[#232323] rounded-lg"
            style={{ maxHeight: `calc(100vh - 450px)` }}
          >
            {isLoading ? (
              <div className="py-4 text-center text-gray-400">Loading terms...</div>
            ) : (
              <div className="prose prose-sm prose-invert max-w-none">
                <ReactMarkdown>{content}</ReactMarkdown>
              </div>
            )}
          </div>

          {/* Checkbox */}
          <div className="px-6 mb-6 flex items-start gap-3">
            <Checkbox
              id="terms"
              checked={accepted}
              onCheckedChange={checked => setAccepted(checked === true)}
              className="mt-1 border-[#8DC63F] data-[state=checked]:bg-[#8DC63F] data-[state=checked]:text-black h-5 w-5 rounded"
              disabled={isLoading}
            />
            <label
              htmlFor="terms"
              className={`text-xs lg:text-sm text-gray-300 cursor-pointer ${isLoading ? 'opacity-50' : ''}`}
            >
              By clicking this checkbox, I hereby agree to Kofi{' '}
              <Link
                href="/terms"
                className="text-[#8DC63F] hover:underline"
                onClick={e => e.stopPropagation()}
                target="_blank"
                rel="noopener noreferrer"
              >
                Terms of Use
              </Link>
              ,{' '}
              <Link
                href="/privacy"
                className="text-[#8DC63F] hover:underline"
                onClick={e => e.stopPropagation()}
                target="_blank"
                rel="noopener noreferrer"
              >
                Privacy Policy
              </Link>{' '}
              and{' '}
              <Link
                href="/disclaimer"
                className="text-[#8DC63F] hover:underline"
                onClick={e => e.stopPropagation()}
                target="_blank"
                rel="noopener noreferrer"
              >
                Disclaimer
              </Link>
              . I agree to be bound by them and warrant the terms.
            </label>
          </div>

          {/* Action button */}
          <Button
            onClick={handleAccept}
            disabled={!accepted || isLoading}
            className={`w-full h-[40px] lg:h-[56px] bg-gradient-to-t from-[#76BA18] to-[#90C743] hover:opacity-90 text-black text-md lg:text-lg rounded-full font-medium ${
              accepted && !isLoading ? 'opacity-100' : 'opacity-60'
            }`}
          >
            Agree to Terms
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
