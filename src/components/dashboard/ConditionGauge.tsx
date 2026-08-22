"use client";
import { useEffect, useRef } from "react";
import { scoreColor } from "@/lib/utils";

interface ConditionGaugeProps {
  score: number;
  size?: "sm" | "lg";
  label?: string;
}

export function ConditionGauge({ score, size = "lg", label = "CONDITION SCORE" }: ConditionGaugeProps) {
  const pathRef = useRef<SVGPathElement>(null);

  const isLg = size === "lg";
  const svgSize   = isLg ? 200 : 120;
  const cx        = svgSize / 2;
  const cy        = svgSize / 2;
  const r         = isLg ? 80 : 48;
  const strokeW   = isLg ? 14 : 9;
  const fontSize  = isLg ? 36 : 20;
  const labelSize = isLg ? 10 : 7.5;

  // 240 degree arc: start at 150deg, end at 30deg (going clockwise)
  const startAngle = 150;
  const endAngle   = 30; // 150+240=390 = 30 mod 360
  const sweepDeg   = 240;

  function polarToXY(deg: number): { x: number; y: number } {
    const rad = ((deg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  }

  const start    = polarToXY(startAngle);
  const endTrack = polarToXY(endAngle + 360); // full arc end

  // Track: always full 240deg
  function arcPath(fromDeg: number, toDeg: number): string {
    const s = polarToXY(fromDeg);
    const e = polarToXY(toDeg);
    const large = (toDeg - fromDeg + 360) % 360 > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
  }

  const trackPath = arcPath(startAngle, startAngle + sweepDeg);

  // Score fill: score 0-100 maps to 0-240 degrees
  const fillDeg = (score / 100) * sweepDeg;
  const fillPath = fillDeg > 0 ? arcPath(startAngle, startAngle + fillDeg) : null;

  // Circumference for dash animation
  const arcLen = (sweepDeg / 360) * 2 * Math.PI * r;
  const targetDashOffset = arcLen - (score / 100) * arcLen;

  const color = scoreColor(score);

  useEffect(() => {
    if (!pathRef.current) return;
    const el = pathRef.current;
    const length = el.getTotalLength();
    el.style.strokeDasharray  = `${length}`;
    el.style.strokeDashoffset = `${length}`;
    requestAnimationFrame(() => {
      el.style.transition = "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)";
      el.style.strokeDashoffset = `${length - (score / 100) * length}`;
    });
  }, [score]);

  return (
    <div className="flex flex-col items-center">
      <svg
        width={svgSize}
        height={svgSize}
        viewBox={`0 0 ${svgSize} ${svgSize}`}
        style={{ overflow: "visible" }}
      >
        <defs>
          <filter id="glow-filter" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {/* Gradient for arc fill */}
          <linearGradient id={`gauge-grad-${size}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor="#27AE60" />
            <stop offset="50%"  stopColor="#F39C12" />
            <stop offset="100%" stopColor="#E74C3C" />
          </linearGradient>
        </defs>

        {/* Track */}
        <path
          d={trackPath}
          fill="none"
          stroke="#1E3A28"
          strokeWidth={strokeW}
          strokeLinecap="round"
        />

        {/* Glow layer */}
        {fillPath && (
          <path
            d={fillPath}
            fill="none"
            stroke={color}
            strokeWidth={strokeW + 4}
            strokeLinecap="round"
            opacity={0.15}
            filter="url(#glow-filter)"
          />
        )}

        {/* Fill arc (animated via ref) */}
        <path
          ref={pathRef}
          d={trackPath}
          fill="none"
          stroke={color}
          strokeWidth={strokeW}
          strokeLinecap="round"
        />

        {/* Score number */}
        <text
          x={cx}
          y={cy - (isLg ? 8 : 5)}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={fontSize}
          fontWeight={700}
          fill={color}
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          {score}
        </text>

        {/* "/100" sub */}
        <text
          x={cx}
          y={cy + (isLg ? 20 : 12)}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={isLg ? 11 : 7}
          fontWeight={500}
          fill="#4A6741"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          / 100
        </text>

        {/* Label */}
        <text
          x={cx}
          y={cy + (isLg ? 42 : 26)}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={labelSize}
          fontWeight={700}
          fill="#4A6741"
          letterSpacing="2"
          style={{ fontFamily: "'Inter', sans-serif", textTransform: "uppercase" }}
        >
          {label}
        </text>
      </svg>
    </div>
  );
}
