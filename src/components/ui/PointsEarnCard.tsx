import Image from 'next/image';
import BaseCard from './base-card';

export function PointsEarnCard({
  title,
  image,
  multiplier,
  description,
}: {
  title: string;
  image: string;
  multiplier: string;
  description: string;
}) {
  return (
    <BaseCard gradientBorder>
      <div className="flex flex-col rounded-2xl lg:rounded-3xl flex-1 gap-[30px] p-6 items-center">
        <p className="font-medium text-base text-text-primary">{title}</p>
        <div className="flex flex-col items-center">
          <div className="relative w-[80px] h-[53.33px]">
            <Image src={image} alt="Rank Image" fill />
          </div>
          <p className="bg-earn-gradient bg-clip-text text-transparent font-medium text-[36px]">
            {multiplier}x Points
          </p>
        </div>
        <p className="font-medium text-base text-text-secondary">{description}</p>
      </div>
    </BaseCard>
  );
}
