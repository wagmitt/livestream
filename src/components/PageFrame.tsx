'use client';

import TopNavbar from '@/components/TopNavbar';
// import Ribbon from './Ribbon';
import { PageFrameProvider } from '@/context/PageFrameContext';

type PageFrameProps = {
  className?: string;
  children?: React.ReactNode;
  showNavbar?: boolean;
};

// Page frame with soft gradient border and rounded corners.
// Designed to hold the navbar and page content similar to the provided reference.
export function PageFrame({ children, showNavbar = true }: PageFrameProps) {
  return (
    <PageFrameProvider>
      <div className="h-screen z-30 bg-transparent flex flex-col">
        {showNavbar ? <PageFrameNavbar /> : null}
        <div className="flex-1 min-h-0 pl-6 pr-6 pb-6 bg-background-primary">
          <div className=" bg-background-secondary rounded-3xl h-full overflow-y-auto scrollbar-none p-4">
            {children}
          </div>
        </div>
        {/* Relative overlay cutout below navbar */}
      </div>
    </PageFrameProvider>
  );
}

function PageFrameNavbar() {
  return <TopNavbar />;
}
