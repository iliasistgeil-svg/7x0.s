"use client";

import React, { useState } from "react";

export function HoverBorderGradient({
  children,
  containerClassName,
  className,
  as: Tag = "button",
  glowColor = "#3b82f6",
  ...props
}: React.PropsWithChildren<{
  containerClassName?: string;
  className?: string;
  as?: React.ElementType;
  glowColor?: string;
  [key: string]: unknown;
}>) {
  const [hovered, setHovered] = useState(false);

  return (
    <Tag
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={[
        "relative flex items-center justify-center overflow-hidden p-px transition-all duration-300",
        containerClassName,
      ]
        .filter(Boolean)
        .join(" ")}
      style={
        hovered
          ? { boxShadow: `0 0 20px 2px ${glowColor}40` }
          : { boxShadow: "none" }
      }
      {...props}
    >
      {/* Border layer */}
      <span className="absolute inset-0" aria-hidden="true">
        {hovered ? (
          <span
            className="absolute left-1/2 top-1/2 block aspect-square w-[200%] -translate-x-1/2 -translate-y-1/2 animate-spin"
            style={{
              background: `conic-gradient(from 0deg, transparent 0%, ${glowColor} 25%, #93c5fd 50%, transparent 75%)`,
              animationDuration: "2s",
            }}
          />
        ) : (
          <span className="absolute inset-0 bg-white/[0.07]" />
        )}
      </span>

      {/* Inner fill */}
      <span className="absolute inset-[1px] rounded-[inherit] bg-black" aria-hidden="true" />

      {/* Content */}
      <span
        className={[
          "relative z-10 flex rounded-[inherit]",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {children}
      </span>
    </Tag>
  );
}
