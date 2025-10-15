'use client';

import dynamic from 'next/dynamic';
import { StakingMode, useStaking } from '@/context/StakingContext';
import { cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

function ParticleOverlay({ mode }: { mode: StakingMode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Reduce initial particle count
    const particles: Array<{
      x: number;
      y: number;
      speed: number;
      size: number;
      opacity: number;
    }> = [];

    const createParticle = () => ({
      x: Math.random() * canvas.width,
      y: canvas.height + 10,
      speed: Math.random() * 1 + 0.5,
      size: Math.random() * 2 + 1,
      opacity: Math.random() * 0.3 + 0.1,
    });

    // Initialize particles with fewer particles initially
    for (let i = 0; i < 25; i++) {
      particles.push(createParticle());
    }

    // Use requestIdleCallback if available to defer non-critical initialization
    const initializeRemainingParticles = () => {
      for (let i = 0; i < 25; i++) {
        particles.push(createParticle());
      }
    };

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      window.requestIdleCallback(initializeRemainingParticles);
    } else {
      setTimeout(initializeRemainingParticles, 1000);
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((particle, i) => {
        // Move particles up or down based on mode
        particle.y += mode === 'mint' ? -particle.speed : particle.speed;

        // Reset particle when it goes off screen
        if (mode === 'mint' && particle.y < -10) {
          particles[i] = createParticle();
        } else if (mode === 'withdraw' && particle.y > canvas.height + 10) {
          particles[i] = { ...createParticle(), y: -10 };
        }

        // Draw particle
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${
          mode === 'mint' ? '84, 152, 0' : '255, 86, 48'
        }, ${particle.opacity})`;
        ctx.fill();
      });

      requestAnimationFrame(animate);
    };

    // Set canvas size
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resize();
    window.addEventListener('resize', resize);
    const animationId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, [mode]);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
}

// Create a non-animated placeholder for initial render
function BackgroundPlaceholder({ mode }: { mode: StakingMode }) {
  return (
    <div className="fixed inset-0 -z-10">
      <div className="absolute inset-0 bg-background-primary" />
      <div className="absolute inset-0 flex items-start justify-center">
        <div className="relative w-full max-w-[1440px]">
          <div
            className={cn(
              mode === 'mint' ? '[--circle-color:#549800]' : '[--circle-color:#FF5630]'
            )}
          >
            <Image
              src="/background-circles.svg"
              alt="Background Circles"
              width={1383}
              height={1294}
              className="w-full -translate-y-[60%]"
              priority
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// Lazy load the full animated background
const AnimatedBackgroundFull = dynamic(
  () =>
    Promise.resolve(({ mode }: { mode: StakingMode }) => (
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-background-primary transition-colors duration-1000" />
        <div className="absolute inset-0 flex items-start justify-center">
          <div className="relative w-full max-w-[1440px]">
            <div
              className={cn(
                'transition-[--circle-color] duration-1000',
                mode === 'mint' ? '[--circle-color:#549800]' : '[--circle-color:#FF5630]'
              )}
            >
              <Image
                src="/background-circles.svg"
                alt="Background Circles"
                width={1383}
                height={1294}
                className="w-full -translate-y-[60%] motion-safe:animate-float"
                priority
              />
            </div>
          </div>
        </div>
        <ParticleOverlay mode={mode} />
      </div>
    )),
  { ssr: false }
);

export default function AnimatedBackgroundV2() {
  const { mode } = useStaking();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Delay loading the full animation until after initial render
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Show placeholder initially, then switch to full animation
  return isLoaded ? <AnimatedBackgroundFull mode={mode} /> : <BackgroundPlaceholder mode={mode} />;
}
