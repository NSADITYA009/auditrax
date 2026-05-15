"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface BeamsBackgroundProps {
  className?: string;
  children?: ReactNode;
  intensity?: "subtle" | "medium" | "strong";
}

interface Beam {
  x: number;
  y: number;
  width: number;
  length: number;
  angle: number;
  speed: number;
  opacity: number;
  hue: number;
  pulse: number;
  pulseSpeed: number;
}

const opacityMap = {
  subtle: 0.22,
  medium: 0.42,
  strong: 0.68,
};

function createBeam(width: number, height: number): Beam {
  const angle = -36 + Math.random() * 8;
  return {
    x: Math.random() * width * 1.5 - width * 0.25,
    y: Math.random() * height * 1.5 - height * 0.25,
    width: 42 + Math.random() * 80,
    length: height * 2.4,
    angle,
    speed: 0.42 + Math.random() * 0.72,
    opacity: 0.08 + Math.random() * 0.12,
    hue: 205 + Math.random() * 18,
    pulse: Math.random() * Math.PI * 2,
    pulseSpeed: 0.012 + Math.random() * 0.018,
  };
}

export function BeamsBackground({ className, children, intensity = "medium" }: BeamsBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const beamsRef = useRef<Beam[]>([]);
  const animationFrameRef = useRef<number>(0);
  const minimumBeams = 10;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const updateCanvasSize = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = window.innerWidth;
      const height = Math.max(window.innerHeight, canvas.parentElement?.offsetHeight || window.innerHeight);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      beamsRef.current = Array.from({ length: Math.round(minimumBeams * 1.4) }, () => createBeam(width, height));
    };

    updateCanvasSize();
    window.addEventListener("resize", updateCanvasSize);

    function resetBeam(beam: Beam, index: number, totalBeams: number) {
      const width = window.innerWidth;
      const height = Math.max(window.innerHeight, canvas.parentElement?.offsetHeight || window.innerHeight);
      const column = index % 3;
      const spacing = width / 3;

      beam.y = height + 120;
      beam.x = column * spacing + spacing / 2 + (Math.random() - 0.5) * spacing * 0.42;
      beam.width = 70 + Math.random() * 120;
      beam.speed = 0.35 + Math.random() * 0.38;
      beam.hue = 205 + (index * 16) / totalBeams;
      beam.opacity = 0.1 + Math.random() * 0.1;
      return beam;
    }

    function drawBeam(context: CanvasRenderingContext2D, beam: Beam) {
      context.save();
      context.translate(beam.x, beam.y);
      context.rotate((beam.angle * Math.PI) / 180);

      const pulsingOpacity = beam.opacity * (0.82 + Math.sin(beam.pulse) * 0.18) * opacityMap[intensity];
      const gradient = context.createLinearGradient(0, 0, 0, beam.length);

      gradient.addColorStop(0, `hsla(${beam.hue}, 82%, 72%, 0)`);
      gradient.addColorStop(0.14, `hsla(${beam.hue}, 82%, 72%, ${pulsingOpacity * 0.42})`);
      gradient.addColorStop(0.42, `hsla(${beam.hue}, 82%, 72%, ${pulsingOpacity})`);
      gradient.addColorStop(0.66, `hsla(${beam.hue}, 82%, 72%, ${pulsingOpacity * 0.85})`);
      gradient.addColorStop(0.9, `hsla(${beam.hue}, 82%, 72%, ${pulsingOpacity * 0.36})`);
      gradient.addColorStop(1, `hsla(${beam.hue}, 82%, 72%, 0)`);

      context.fillStyle = gradient;
      context.fillRect(-beam.width / 2, 0, beam.width, beam.length);
      context.restore();
    }

    function animate() {
      if (!canvas || !ctx) return;

      const width = window.innerWidth;
      const height = Math.max(window.innerHeight, canvas.parentElement?.offsetHeight || window.innerHeight);
      ctx.clearRect(0, 0, width, height);
      ctx.filter = "blur(34px)";

      const totalBeams = beamsRef.current.length;
      beamsRef.current.forEach((beam, index) => {
        beam.y -= beam.speed;
        beam.pulse += beam.pulseSpeed;

        if (beam.y + beam.length < -120) {
          resetBeam(beam, index, totalBeams);
        }

        drawBeam(ctx, beam);
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      window.removeEventListener("resize", updateCanvasSize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [intensity]);

  return (
    <div
      className={cn(
        "relative min-h-screen w-full overflow-hidden bg-[radial-gradient(circle_at_68%_42%,rgba(37,99,235,0.18),transparent_32%),radial-gradient(circle_at_50%_-10%,rgba(59,130,246,0.14),transparent_28%),linear-gradient(180deg,#020617_0%,#06111f_55%,#020617_100%)]",
        className
      )}
    >
      <canvas ref={canvasRef} className="absolute inset-0 size-full opacity-40" style={{ filter: "blur(16px)" }} />
      <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:44px_44px]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0.05),rgba(2,6,23,0.84))]" />
      <motion.div
        className="absolute inset-0 bg-[#020617]/10"
        animate={{ opacity: [0.04, 0.09, 0.04] }}
        transition={{ duration: 10, ease: "easeInOut", repeat: Number.POSITIVE_INFINITY }}
        style={{ backdropFilter: "blur(44px)" }}
      />
      <div className="relative z-10 min-h-screen w-full">{children}</div>
    </div>
  );
}
