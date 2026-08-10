"use client";

import { motion } from "framer-motion";

const BAR_COUNT = 24;

export function Waveform({ active, color }: { active: boolean; color: string }) {
  return (
    <div className="flex h-8 items-center gap-[3px]" aria-hidden="true">
      {Array.from({ length: BAR_COUNT }).map((_, i) => {
        const base = 4 + ((i * 7) % 13);
        return (
          <motion.span
            key={i}
            className="w-[2.5px] rounded-full"
            style={{ backgroundColor: color }}
            animate={
              active
                ? { height: [base, base + 16, base * 0.6, base + 10, base] }
                : { height: 3 }
            }
            transition={{
              duration: 1.1 + (i % 5) * 0.12,
              repeat: active ? Infinity : 0,
              ease: "easeInOut",
              delay: i * 0.03,
            }}
          />
        );
      })}
    </div>
  );
}
