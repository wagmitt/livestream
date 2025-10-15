'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export type PageMargins = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

type PageFrameContextValue = {
  margins: PageMargins;
  setMargins: (next: Partial<PageMargins> | ((prev: PageMargins) => Partial<PageMargins>)) => void;
  resetMargins: () => void;
  // Drawer state and controls
  leftDrawerContent?: React.ReactNode;
  rightDrawerContent?: React.ReactNode;
  setLeftDrawerContent: (content?: React.ReactNode) => void;
  setRightDrawerContent: (content?: React.ReactNode) => void;
  isLeftDrawerOpen: boolean;
  isRightDrawerOpen: boolean;
  openLeftDrawer: () => void;
  closeLeftDrawer: () => void;
  openRightDrawer: () => void;
  closeRightDrawer: () => void;
  // Embedded right drawer (melded into frame)
  embeddedRightContent?: React.ReactNode;
  setEmbeddedRightContent: (content?: React.ReactNode) => void;
  isEmbeddedRightOpen: boolean;
  openEmbeddedRight: () => void;
  closeEmbeddedRight: () => void;
  embeddedRightWidth: number; // px
  setEmbeddedRightWidth: (width: number) => void;
};

const DEFAULT_MARGINS: PageMargins = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
};

const PageFrameContext = createContext<PageFrameContextValue | undefined>(undefined);

export function PageFrameProvider({
  children,
  initialMargins,
}: {
  children: React.ReactNode;
  initialMargins?: Partial<PageMargins>;
}) {
  const [margins, updateMargins] = useState<PageMargins>({
    ...DEFAULT_MARGINS,
    ...(initialMargins || {}),
  });

  // Drawer state
  const [leftDrawerContent, setLeftDrawerContent] = useState<React.ReactNode | undefined>(
    undefined
  );
  const [rightDrawerContent, setRightDrawerContent] = useState<React.ReactNode | undefined>(
    undefined
  );
  const [isLeftDrawerOpen, setIsLeftDrawerOpen] = useState(false);
  const [isRightDrawerOpen, setIsRightDrawerOpen] = useState(false);
  // Embedded right drawer state
  const [embeddedRightContent, setEmbeddedRightContent] = useState<React.ReactNode | undefined>(
    undefined
  );
  const [isEmbeddedRightOpen, setIsEmbeddedRightOpen] = useState(false);
  const [embeddedRightWidth, setEmbeddedRightWidth] = useState<number>(400);

  const setMargins = useCallback(
    (next: Partial<PageMargins> | ((prev: PageMargins) => Partial<PageMargins>)) => {
      updateMargins(prev => ({ ...prev, ...(typeof next === 'function' ? next(prev) : next) }));
    },
    []
  );

  const resetMargins = useCallback(() => updateMargins(DEFAULT_MARGINS), []);

  const openLeftDrawer = useCallback(() => setIsLeftDrawerOpen(true), []);
  const closeLeftDrawer = useCallback(() => setIsLeftDrawerOpen(false), []);
  const openRightDrawer = useCallback(() => setIsRightDrawerOpen(true), []);
  const closeRightDrawer = useCallback(() => setIsRightDrawerOpen(false), []);
  const openEmbeddedRight = useCallback(() => setIsEmbeddedRightOpen(true), []);
  const closeEmbeddedRight = useCallback(() => setIsEmbeddedRightOpen(false), []);

  const value = useMemo<PageFrameContextValue>(
    () => ({
      margins,
      setMargins,
      resetMargins,
      leftDrawerContent,
      rightDrawerContent,
      setLeftDrawerContent,
      setRightDrawerContent,
      isLeftDrawerOpen,
      isRightDrawerOpen,
      openLeftDrawer,
      closeLeftDrawer,
      openRightDrawer,
      closeRightDrawer,
      embeddedRightContent,
      setEmbeddedRightContent,
      isEmbeddedRightOpen,
      openEmbeddedRight,
      closeEmbeddedRight,
      embeddedRightWidth,
      setEmbeddedRightWidth,
    }),
    [
      margins,
      setMargins,
      resetMargins,
      leftDrawerContent,
      rightDrawerContent,
      isLeftDrawerOpen,
      isRightDrawerOpen,
      openLeftDrawer,
      closeLeftDrawer,
      openRightDrawer,
      closeRightDrawer,
      embeddedRightContent,
      isEmbeddedRightOpen,
      openEmbeddedRight,
      closeEmbeddedRight,
      embeddedRightWidth,
    ]
  );

  return <PageFrameContext.Provider value={value}>{children}</PageFrameContext.Provider>;
}

export function usePageFrame() {
  const ctx = useContext(PageFrameContext);
  if (!ctx) {
    throw new Error('usePageFrame must be used within a PageFrameProvider');
  }
  return ctx;
}

export function useSetPageMargins() {
  const { setMargins } = usePageFrame();
  return setMargins;
}
