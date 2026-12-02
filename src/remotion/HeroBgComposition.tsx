import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const BG_COLOR = "#F6F5F1";
const GRID_COLOR = "#DCD9D0";
const INK_COLOR = "#111315";
const MUTED_COLOR = "#555B63";
const ACCENT_COLOR = "#C84B1F";

const TICKS = Array.from({ length: 36 }, (_, idx) => idx);
const VENT_SLOTS = Array.from({ length: 12 }, (_, idx) => idx);
const BOLT_HOLES = Array.from({ length: 5 }, (_, idx) => idx);

export function HeroBgComposition() {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();

  const progress = frame / durationInFrames;
  const twoPiProgress = progress * Math.PI * 2;

  const rotorDeg = interpolate(frame, [0, durationInFrames], [0, 360]);
  const outerRingDeg = interpolate(frame, [0, durationInFrames], [0, -360]);
  const gridOffset = interpolate(frame, [0, durationInFrames], [0, 64]);

  // Seamless sinusoidal scan beam from top to bottom and back
  const scanNorm = (1 - Math.cos(twoPiProgress)) / 2;
  const scanY = interpolate(scanNorm, [0, 1], [72, height - 72]);

  // Subtle breathing pulse on telemetry bars (seamless cycle)
  const pulse = (Math.sin(twoPiProgress) + 1) / 2;
  const telemetryOpacity = interpolate(pulse, [0, 1], [0.22, 0.5]);

  const cx = width * 0.66;
  const cy = height * 0.5;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_COLOR,
        overflow: "hidden",
        fontFamily: "sans-serif",
      }}
    >
      {/* Engineering blueprint grid */}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <pattern
            id="apex-grid"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${gridOffset}, 0)`}
          >
            <path
              d="M 64 0 L 0 0 0 64"
              fill="none"
              stroke={GRID_COLOR}
              strokeWidth="1"
              strokeOpacity="0.65"
            />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#apex-grid)" />

        {/* Crosshair axes */}
        <line
          x1={0}
          y1={cy}
          x2={width}
          y2={cy}
          stroke={GRID_COLOR}
          strokeWidth="1.2"
          strokeDasharray="6 6"
        />
        <line
          x1={cx}
          y1={0}
          x2={cx}
          y2={height}
          stroke={GRID_COLOR}
          strokeWidth="1.2"
          strokeDasharray="6 6"
        />

        {/* Outer calibration ring (-360 deg seamless loop) */}
        <g transform={`translate(${cx}, ${cy}) rotate(${outerRingDeg})`}>
          <circle
            r={308}
            fill="none"
            stroke={INK_COLOR}
            strokeWidth="1.2"
            strokeOpacity="0.16"
          />
          <circle
            r={286}
            fill="none"
            stroke={INK_COLOR}
            strokeWidth="1"
            strokeOpacity="0.1"
            strokeDasharray="10 8"
          />
          {TICKS.map((idx) => {
            const angle = idx * 10;
            const isMajor = idx % 3 === 0;
            const innerR = isMajor ? 290 : 298;
            return (
              <line
                key={idx}
                x1={0}
                y1={-innerR}
                x2={0}
                y2={-308}
                stroke={isMajor ? ACCENT_COLOR : INK_COLOR}
                strokeWidth={isMajor ? 2 : 1}
                strokeOpacity={isMajor ? 0.45 : 0.22}
                transform={`rotate(${angle})`}
              />
            );
          })}
        </g>

        {/* Main ventilated brake rotor (+360 deg seamless loop) */}
        <g transform={`translate(${cx}, ${cy}) rotate(${rotorDeg})`}>
          <circle
            r={236}
            fill="none"
            stroke={INK_COLOR}
            strokeWidth="2"
            strokeOpacity="0.18"
          />
          <circle
            r={160}
            fill="none"
            stroke={INK_COLOR}
            strokeWidth="1.5"
            strokeOpacity="0.14"
          />
          <circle
            r={92}
            fill="none"
            stroke={ACCENT_COLOR}
            strokeWidth="2"
            strokeOpacity="0.35"
          />

          {VENT_SLOTS.map((idx) => {
            const angle = idx * 30;
            return (
              <g key={idx} transform={`rotate(${angle})`}>
                <line
                  x1={174}
                  y1={-12}
                  x2={220}
                  y2={18}
                  stroke={INK_COLOR}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeOpacity="0.2"
                />
                <circle
                  cx={198}
                  cy={-26}
                  r={3}
                  fill={ACCENT_COLOR}
                  fillOpacity="0.35"
                />
              </g>
            );
          })}

          {BOLT_HOLES.map((idx) => {
            const angle = idx * 72;
            return (
              <circle
                key={idx}
                cx={0}
                cy={-54}
                r={10}
                fill="none"
                stroke={INK_COLOR}
                strokeWidth="1.8"
                strokeOpacity="0.26"
                transform={`rotate(${angle})`}
              />
            );
          })}

          <circle
            r={28}
            fill="none"
            stroke={INK_COLOR}
            strokeWidth="2"
            strokeOpacity="0.24"
          />
        </g>

        {/* Static caliper arc highlight */}
        <path
          d={`M ${cx + 188} ${cy - 178} A 258 258 0 0 1 ${cx + 258} ${cy + 12}`}
          fill="none"
          stroke={ACCENT_COLOR}
          strokeWidth="6"
          strokeLinecap="round"
          strokeOpacity="0.32"
        />

        {/* Horizontal diagnostic scanner beam */}
        <line
          x1={0}
          y1={scanY}
          x2={width}
          y2={scanY}
          stroke={ACCENT_COLOR}
          strokeWidth="1.5"
          strokeOpacity="0.3"
        />
        <rect
          x={0}
          y={scanY - 18}
          width={width}
          height={18}
          fill={ACCENT_COLOR}
          fillOpacity="0.035"
        />

        {/* Subtle telemetry readout bars on right edge */}
        <g opacity={telemetryOpacity}>
          <rect
            x={width - 140}
            y={44}
            width={92}
            height={4}
            rx={2}
            fill={ACCENT_COLOR}
          />
          <rect
            x={width - 140}
            y={56}
            width={64}
            height={3}
            rx={1.5}
            fill={MUTED_COLOR}
          />
          <rect
            x={width - 140}
            y={height - 52}
            width={88}
            height={3}
            rx={1.5}
            fill={INK_COLOR}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
}
