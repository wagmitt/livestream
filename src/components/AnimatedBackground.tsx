'use client';

import { useEffect, useRef } from 'react';
import { useStaking } from '@/context/StakingContext';
import styles from '@/styles/animations.module.css';
import { cn } from '@/lib/utils';

// Utility function for color interpolation
// function interpolateColor(
//   color1: string,
//   color2: string,
//   factor: number
// ): string {
//   const c1 = color1.split(",").map(Number);
//   const c2 = color2.split(",").map(Number);

//   const result = c1.map((c, i) => {
//     return Math.round(c + (c2[i] - c) * factor);
//   });

//   return result.join(", ");
// }

// // Easing function
// function easeInOutCubic(x: number): number {
//   return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
// }

class Wave {
  amplitude: number;
  period: number;
  phase: number;
  verticalOffset: number;
  opacity: number;
  readonly speed = 0.02;

  constructor(amplitude: number, period: number, verticalOffset: number) {
    this.amplitude = amplitude;
    this.period = period;
    this.phase = Math.random() * Math.PI * 2;
    this.verticalOffset = verticalOffset;
    this.opacity = Math.random() * 0.3 + 0.1;
  }

  update(mode: 'mint' | 'stake') {
    // Move right for mint mode, left for stake mode
    this.phase += mode === 'mint' ? -this.speed : this.speed;
    if (this.phase > Math.PI * 2) {
      this.phase -= Math.PI * 2;
    } else if (this.phase < 0) {
      this.phase += Math.PI * 2;
    }
  }

  draw(ctx: CanvasRenderingContext2D, width: number, height: number, color: string) {
    ctx.beginPath();
    ctx.moveTo(0, height);

    for (let x = 0; x <= width; x += 2) {
      const y = Math.sin(x * this.period + this.phase) * this.amplitude + this.verticalOffset;
      ctx.lineTo(x, y);
    }

    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, `rgba(${color}, ${this.opacity})`);
    gradient.addColorStop(1, `rgba(${color}, 0)`);

    ctx.fillStyle = gradient;
    ctx.fill();
  }
}

export default function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wavesRef = useRef<Wave[]>([]);
  const isInitializedRef = useRef(false);
  const { mode } = useStaking();
  const transitionRef = useRef({
    progress: 0,
    startTime: 0,
    duration: 500,
    isTransitioning: false,
  });

  // Initialize waves only once
  useEffect(() => {
    if (!isInitializedRef.current) {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const height = window.innerHeight;
      wavesRef.current = Array.from({ length: 5 }, (_, i) => {
        const amplitude = Math.random() * 50 + 30;
        const period = (Math.random() * 0.01 + 0.01) * (i + 1);
        const verticalOffset = height - i * height * 0.2;
        return new Wave(amplitude, period, verticalOffset);
      });

      isInitializedRef.current = true;
    }
  }, []);

  // Main animation effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    // Set canvas size
    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      // Update wave vertical offsets on resize
      if (wavesRef.current.length > 0) {
        wavesRef.current.forEach((wave, i) => {
          wave.verticalOffset = canvas.height - i * canvas.height * 0.2;
        });
      }
    };

    setCanvasSize();
    window.addEventListener('resize', setCanvasSize);

    // Colors based on mode
    // const colors = {
    //   stake: {
    //     particle: "0, 0, 0", // Black
    //   },
    //   unstake: {
    //     particle: "59, 130, 246", // Blue
    //   },
    // };

    // Start transition
    transitionRef.current = {
      progress: 0,
      startTime: performance.now(),
      duration: 500,
      isTransitioning: true,
    };

    // Animation loop
    const animate = (timestamp: number) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update transition progress
      if (transitionRef.current.isTransitioning) {
        const elapsed = timestamp - transitionRef.current.startTime;
        transitionRef.current.progress = Math.min(elapsed / transitionRef.current.duration, 1);

        if (transitionRef.current.progress >= 1) {
          transitionRef.current.isTransitioning = false;
        }
      }

      // const easedProgress = easeInOutCubic(transitionRef.current.progress);
      // const currentColor = interpolateColor(
      //   colors.stake.particle,
      //   colors.unstake.particle,
      //   mode === "stake" ? 1 - easedProgress : easedProgress
      // );

      // Draw waves from back to front
      // wavesRef.current.forEach((wave) => {
      //   wave.update(mode);
      //   wave.draw(ctx, canvas.width, canvas.height, currentColor);
      // });

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', setCanvasSize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [mode]);

  return (
    <div
      className={styles.container}
      style={
        {
          '--light-from': 'rgb(249, 250, 251)',
          '--light-to': 'rgb(255, 255, 255)',
          '--dark-from': 'rgb(17, 24, 39)',
          '--dark-to': 'rgb(31, 41, 55)',
        } as React.CSSProperties
      }
    >
      <div
        className={cn(styles.gradientDark, styles.backgroundTransition)}
        style={{
          opacity: mode === 'mint' ? 0 : 1,
        }}
      />
      <div
        className={cn(styles.gradientLight, styles.backgroundTransition)}
        style={{
          opacity: mode === 'mint' ? 1 : 0,
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
