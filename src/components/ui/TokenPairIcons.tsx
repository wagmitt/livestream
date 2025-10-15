import Image from 'next/image';
import { cn } from '@/lib/utils';

interface TokenPairIconsProps {
  icon1: string;
  icon2: string;
  alt1?: string;
  alt2?: string;
  size?: number; // Size in pixels for the icons
  className?: string;
}

export function TokenPairIcons({
  icon1,
  icon2,
  alt1 = 'Token 1',
  alt2 = 'Token 2',
  size = 24,
  className,
}: TokenPairIconsProps) {
  const overlap = size / 3; // Adjust overlap amount based on size

  return (
    <div className={cn('flex items-center', className)} style={{ height: `${size}px` }}>
      <div className="relative z-10">
        <Image
          src={icon1}
          alt={alt1}
          width={size}
          height={size}
          className="rounded-full border-2 border-background-secondary"
        />
      </div>
      <div className="relative z-0" style={{ marginLeft: `-${overlap}px` }}>
        <Image
          src={icon2}
          alt={alt2}
          width={size}
          height={size}
          className="rounded-full border-2 border-background-secondary"
        />
      </div>
    </div>
  );
}
