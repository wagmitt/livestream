import Image from 'next/image';
import BaseCard from './ui/base-card';

function PointsEarnCard({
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

export default function PointsEarn() {
  const data = [
    {
      title: 'Mint APT',
      image: '/rank-100.svg',
      multiplier: '100',
      description: 'per APT minted',
    },
    {
      title: 'Hold & use kAPT in DeFi',
      image: '/rank-100.svg',
      multiplier: '30',
      description: 'a day Per kAPT',
    },
    {
      title: 'Hold & use stkAPT in DeFi',
      image: '/rank-100.svg',
      multiplier: '30',
      description: 'a day Per stkAPT',
    },
  ];

  return (
    <div className="w-full flex flex-col lg:flex-row gap-8">
      {data.map(_data => (
        <PointsEarnCard
          key={_data.title}
          title={_data.title}
          image={_data.image}
          multiplier={_data.multiplier}
          description={_data.description}
        />
      ))}
    </div>
  );
}
