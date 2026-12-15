"use client";

import * as React from "react";
import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart3 } from "lucide-react";
import { useGlassHover } from "@/hooks/use-glass-hover";
import { cn } from "@/lib/utils";

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  strong?: boolean;
  spotlight?: boolean;
}

export function GlassCard({
  className,
  strong = false,
  spotlight = true,
  onMouseMove,
  onMouseEnter,
  onMouseLeave,
  children,
  ...props
}: GlassCardProps) {
  const { ref, handlers } = useGlassHover<HTMLDivElement>(spotlight);

  return (
    <div
      ref={ref}
      onMouseMove={(e) => {
        handlers.onMouseMove(e);
        onMouseMove?.(e);
      }}
      onMouseEnter={(e) => {
        handlers.onMouseEnter(e);
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        handlers.onMouseLeave();
        onMouseLeave?.(e);
      }}
      className={cn(
        strong ? "glass-strong" : "glass",
        spotlight && "glass-spotlight",
        "rounded-2xl text-foreground transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5",
        className
      )}
      {...props}
    >
      <div className="relative z-[3]">{children}</div>
    </div>
  );
}

export interface GlassImageProps {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  aspectClassName?: string;
}

export function GlassImage({
  src,
  alt,
  caption,
  className,
  aspectClassName = "aspect-[16/10]",
}: GlassImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <motion.figure
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      tabIndex={0}
      aria-label={alt}
      className={cn(
        "glass-image-wrap rounded-2xl cursor-pointer group bg-dyvox-panel/60",
        aspectClassName,
        className
      )}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="glass-image"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-dyvox-panel via-dyvox-dark to-dyvox-darker p-6 text-center">
          <BarChart3 className="w-8 h-8 text-dyvox-yellow" />
          <span className="text-xs font-medium text-dyvox-muted">{alt}</span>
        </div>
      )}
      {caption && (
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 py-3 text-xs font-medium text-white">
          {caption}
        </figcaption>
      )}
    </motion.figure>
  );
}
