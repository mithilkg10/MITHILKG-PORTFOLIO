"use client";

import { useEffect, useRef } from "react";
import { onTheme, themeMix } from "@/components/home/theme";

/** themed: follow the homepage's blue and red themes. Other pages stay blue. */
export function ThreatMapBackground({ themed = false }: { themed?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ink = (alpha: number) => {
      const t = themed ? themeMix() : 0;
      return `rgba(${34 + t * 214}, ${211 - t * 157}, ${238 - t * 186}, ${alpha * (1 + t * 0.5)})`;
    };
    let particles: Particle[] = [];
    let animationFrameId: number;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: -1000, y: -1000 };

    // Responsive canvas sizing
    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    setCanvasSize();
    const handleResize = () => {
      setCanvasSize();
      initParticles(); // Reinitialize to spread them out
      if (reduced) animate();
    };
    window.addEventListener("resize", handleResize);

    // Track mouse
    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener("mousemove", handleMouseMove);

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;

      constructor() {
        this.x = Math.random() * canvas!.width;
        this.y = Math.random() * canvas!.height;
        // Slow drifting movement
        this.vx = (Math.random() - 0.5) * 0.3;
        this.vy = (Math.random() - 0.5) * 0.3;
        this.size = Math.random() * 1.5 + 0.5;
      }

      update() {
        if (!canvas) return;
        this.x += this.vx;
        this.y += this.vy;

        // Bounce off edges
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
      }

      draw() {
        if (!ctx) return;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        // Theme colour for nodes
        ctx.fillStyle = ink(0.4);
        ctx.fill();
      }
    }

    const initParticles = () => {
      particles = [];
      // Calculate particle density based on screen size (desktop vs mobile)
      const numParticles = Math.floor((canvas.width * canvas.height) / 15000);
      for (let i = 0; i < numParticles; i++) {
        particles.push(new Particle());
      }
    };

    const drawLines = () => {
      if (!ctx) return;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          // Connect nearby particles
          if (distance < 120) {
            ctx.beginPath();
            ctx.strokeStyle = ink(0.1 - distance / 1200); // Faint lines
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }

        // Connect particles to mouse
        const dxMouse = particles[i].x - mouse.x;
        const dyMouse = particles[i].y - mouse.y;
        const distanceMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        
        if (distanceMouse < 180) {
          ctx.beginPath();
          // Brighter near mouse to look like active scanning
          ctx.strokeStyle = ink(0.25 - distanceMouse / 720);
          ctx.lineWidth = 1;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    };

    const animate = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      drawLines();
      
      if (!reduced) animationFrameId = requestAnimationFrame(animate);
    };

    initParticles();
    animate();
    const forget = themed && reduced ? onTheme(animate) : () => {};

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationFrameId);
      forget();
    };
  }, [themed]);

  return (
    <div className="fixed inset-0 z-[-1] bg-[var(--ground,#020408)] pointer-events-none">
      {/* Dark radial gradient overlay to keep text readable */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,var(--ground,#020408)_100%)] z-10" />
      <canvas
        ref={canvasRef}
        className="block w-full h-full opacity-60"
        aria-hidden="true"
      />
    </div>
  );
}
