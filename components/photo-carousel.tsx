"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Building2, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const AUTOPLAY_MS = 2500;
const SWIPE_THRESHOLD_PX = 40;

type DragInfo = { offset: { x: number; y: number } };

export function PhotoCarousel({
  photos,
  alt,
  aspectClassName = "aspect-[4/3]",
  priority = false,
}: {
  photos: string[];
  alt: string;
  aspectClassName?: string;
  priority?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function restartAutoplay() {
    if (timerRef.current) clearInterval(timerRef.current);
    if (photos.length <= 1) return;
    timerRef.current = setInterval(() => {
      setIndex((i) => (i + 1) % photos.length);
    }, AUTOPLAY_MS);
  }

  useEffect(() => {
    restartAutoplay();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photos.length]);

  if (photos.length === 0) {
    return (
      <div className={cn("flex w-full items-center justify-center rounded-md bg-muted", aspectClassName)}>
        <Building2 className="h-10 w-10 text-muted-foreground/40" />
      </div>
    );
  }

  function go(delta: 1 | -1, e?: React.MouseEvent) {
    e?.preventDefault();
    e?.stopPropagation();
    setIndex((prev) => (prev + delta + photos.length) % photos.length);
    restartAutoplay();
  }

  function handleDragStart() {
    if (timerRef.current) clearInterval(timerRef.current);
  }

  function handleDragEnd(_event: unknown, info: DragInfo) {
    if (info.offset.x <= -SWIPE_THRESHOLD_PX) go(1);
    else if (info.offset.x >= SWIPE_THRESHOLD_PX) go(-1);
    else restartAutoplay();
  }

  return (
    <div className={cn("relative w-full overflow-hidden rounded-md bg-muted", aspectClassName)}>
      {photos.map((photo, i) => {
        const offset = i - index;
        const isActive = offset === 0;
        return (
          <motion.div
            key={photo}
            className="absolute inset-0"
            animate={{ x: `${offset * 100}%`, opacity: isActive ? 1 : 0 }}
            transition={{ duration: 0.45, ease: [0.21, 0.47, 0.32, 0.98] }}
            drag={isActive && photos.length > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.5}
            onDragStart={isActive ? handleDragStart : undefined}
            onDragEnd={isActive ? handleDragEnd : undefined}
          >
            <Image
              src={photo}
              alt={alt}
              fill
              priority={priority && i === 0}
              draggable={false}
              className="object-cover"
              sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            />
          </motion.div>
        );
      })}
      {photos.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Foto anterior"
            onClick={(e) => go(-1, e)}
            className="absolute inset-y-0 left-0 z-10 flex w-10 items-center justify-center text-white"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-black/55 shadow-md ring-1 ring-white/20 transition-colors hover:bg-black/75">
              <ChevronLeft className="h-5 w-5" />
            </span>
          </button>
          <button
            type="button"
            aria-label="Foto siguiente"
            onClick={(e) => go(1, e)}
            className="absolute inset-y-0 right-0 z-10 flex w-10 items-center justify-center text-white"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-black/55 shadow-md ring-1 ring-white/20 transition-colors hover:bg-black/75">
              <ChevronRight className="h-5 w-5" />
            </span>
          </button>
          <div className="pointer-events-none absolute inset-x-0 bottom-2 z-10 flex items-center justify-center gap-1.5">
            {photos.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 w-1.5 rounded-full bg-white/60 transition-all",
                  i === index && "w-3 bg-white",
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
