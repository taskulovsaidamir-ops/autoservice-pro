"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Flame, Gauge, RotateCcw, Sparkles, Trophy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { AnimatedWords } from "@/components/motion/AnimatedWords";
import { Magnetic } from "@/components/motion/Magnetic";
import { SpotlightCard } from "@/components/motion/SpotlightCard";

export interface WonPromo {
  code: string;
  percent: number;
}

interface PerfectShiftGameSectionProps {
  onApplyDiscount: (promo: WonPromo) => void;
}

interface GearConfig {
  gear: number;
  speedRpmPerSec: number;
  perfectMin: number;
  perfectMax: number;
  goodMin: number;
  goodMax: number;
}

interface ShiftResult {
  gear: number;
  rpm: number;
  grade: "perfect" | "good" | "miss";
  bonusPercent: number;
}

const MAX_RPM = 8000;
const GEARS: GearConfig[] = [
  {
    gear: 1,
    speedRpmPerSec: 3600,
    perfectMin: 6100,
    perfectMax: 7200,
    goodMin: 5300,
    goodMax: 7600,
  },
  {
    gear: 2,
    speedRpmPerSec: 4600,
    perfectMin: 6350,
    perfectMax: 7200,
    goodMin: 5600,
    goodMax: 7550,
  },
  {
    gear: 3,
    speedRpmPerSec: 5600,
    perfectMin: 6550,
    perfectMax: 7200,
    goodMin: 5900,
    goodMax: 7500,
  },
];

const SPARKS = Array.from({ length: 12 }, (_, idx) => idx);

function rpmToAngle(rpm: number): number {
  const clamped = Math.max(0, Math.min(MAX_RPM, rpm));
  // Sweep from -120 deg to +120 deg
  return -120 + (clamped / MAX_RPM) * 240;
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const toRad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(toRad(startDeg));
  const y1 = cy + r * Math.sin(toRad(startDeg));
  const x2 = cx + r * Math.cos(toRad(endDeg));
  const y2 = cy + r * Math.sin(toRad(endDeg));
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`;
}

export function PerfectShiftGameSection({
  onApplyDiscount,
}: PerfectShiftGameSectionProps) {
  const [phase, setPhase] = useState<"idle" | "playing" | "finished">("idle");
  const [gearIndex, setGearIndex] = useState(0);
  const [rpm, setRpm] = useState(900);
  const [results, setResults] = useState<ShiftResult[]>([]);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const [wonPromo, setWonPromo] = useState<WonPromo | null>(null);

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const rpmRef = useRef<number>(900);
  const dirRef = useRef<1 | -1>(1);
  const gearIndexRef = useRef<number>(0);
  const phaseRef = useRef<"idle" | "playing" | "finished">("idle");

  const currentGear = GEARS[gearIndex] ?? GEARS[0];

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTimeRef.current = null;
  }, []);

  const startLoop = useCallback(() => {
    stopLoop();

    const tick = (now: number) => {
      if (phaseRef.current !== "playing") return;
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;

      const cfg = GEARS[gearIndexRef.current] ?? GEARS[0];
      let nextRpm = rpmRef.current + dirRef.current * cfg.speedRpmPerSec * dt;

      if (nextRpm >= MAX_RPM) {
        nextRpm = MAX_RPM;
        dirRef.current = -1;
      } else if (nextRpm <= 1200) {
        nextRpm = 1200;
        dirRef.current = 1;
      }

      rpmRef.current = nextRpm;
      setRpm(Math.round(nextRpm));
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [stopLoop]);

  useEffect(() => {
    return () => stopLoop();
  }, [stopLoop]);

  const startGame = useCallback(() => {
    setResults([]);
    setLastFeedback(null);
    setWonPromo(null);
    gearIndexRef.current = 0;
    setGearIndex(0);
    rpmRef.current = 1400;
    dirRef.current = 1;
    setRpm(1400);
    phaseRef.current = "playing";
    setPhase("playing");
    startLoop();
  }, [startLoop]);

  const handleShift = useCallback(() => {
    if (phaseRef.current !== "playing") return;

    const currentRpm = Math.round(rpmRef.current);
    const cfg = GEARS[gearIndexRef.current] ?? GEARS[0];

    let grade: ShiftResult["grade"] = "miss";
    let bonusPercent = 0;

    if (currentRpm >= cfg.perfectMin && currentRpm <= cfg.perfectMax) {
      grade = "perfect";
      bonusPercent = 5;
      setLastFeedback(`PERFECT! ${currentRpm} RPM (+5%)`);
    } else if (currentRpm >= cfg.goodMin && currentRpm <= cfg.goodMax) {
      grade = "good";
      bonusPercent = 2;
      setLastFeedback(`GOOD! ${currentRpm} RPM (+2%)`);
    } else {
      grade = "miss";
      bonusPercent = 0;
      setLastFeedback(
        currentRpm > cfg.goodMax
          ? `ПЕРЕКРУТ! ${currentRpm} RPM (0%)`
          : `РАНО! ${currentRpm} RPM (0%)`
      );
    }

    const entry: ShiftResult = {
      gear: cfg.gear,
      rpm: currentRpm,
      grade,
      bonusPercent,
    };

    setResults((prev) => {
      const updated = [...prev, entry];

      if (gearIndexRef.current + 1 >= GEARS.length) {
        stopLoop();
        phaseRef.current = "finished";
        setPhase("finished");

        const totalDiscount = Math.min(
          15,
          updated.reduce((acc, item) => acc + item.bonusPercent, 0)
        );
        if (totalDiscount > 0) {
          const suffix = Math.floor(100 + Math.random() * 900);
          setWonPromo({
            code: `APEX-SHIFT${totalDiscount}-${suffix}`,
            percent: totalDiscount,
          });
        } else {
          setWonPromo(null);
        }
      } else {
        gearIndexRef.current += 1;
        setGearIndex(gearIndexRef.current);
        rpmRef.current = 1600;
        dirRef.current = 1;
        setRpm(1600);
      }

      return updated;
    });
  }, [stopLoop]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Space" && phaseRef.current === "playing") {
        event.preventDefault();
        handleShift();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleShift]);

  const totalDiscount = Math.min(
    15,
    results.reduce((acc, item) => acc + item.bonusPercent, 0)
  );
  const needleAngle = rpmToAngle(rpm);
  const inPerfectZone =
    rpm >= currentGear.perfectMin && rpm <= currentGear.perfectMax;

  return (
    <section
      id="game"
      data-testid="perfect-shift-game"
      className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Flame className="h-3.5 w-3.5" />
              <span>Мини-игра · Скидка до 15%</span>
            </div>

            <AnimatedWords
              as="h2"
              text="Perfect Shift — поймай обороты и забери скидку"
              className="mt-4 text-2xl font-bold leading-tight tracking-tight text-[var(--ink)] sm:text-4xl"
            />

            <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              Нажми <strong>«ПЕРЕКЛЮЧИТЬ»</strong> (или пробел) ровно в зелёной
              зоне тахометра 3 раза подряд. Каждое идеальное переключение даёт{" "}
              <span className="font-mono font-semibold text-[var(--success)]">
                +5%
              </span>{" "}
              к скидке на диагностику или ТО!
            </p>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {GEARS.map((g, idx) => {
                const res = results[idx];
                const isCurrent = phase === "playing" && gearIndex === idx;
                return (
                  <div
                    key={g.gear}
                    className={`rounded-lg border p-3 text-center transition-colors ${
                      res?.grade === "perfect"
                        ? "border-[var(--success)]/60 bg-[var(--success-soft)]"
                        : res?.grade === "good"
                        ? "border-[var(--warning)]/60 bg-[var(--warning-soft)]"
                        : res?.grade === "miss"
                        ? "border-[var(--danger)]/60 bg-[var(--danger-soft)]"
                        : isCurrent
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : "border-[var(--border)] bg-[var(--bg)]"
                    }`}
                  >
                    <p className="font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                      Передача {g.gear}
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold text-[var(--ink)]">
                      {res
                        ? res.grade === "perfect"
                          ? "+5%"
                          : res.grade === "good"
                          ? "+2%"
                          : "0%"
                        : isCurrent
                        ? "LIVE"
                        : "—"}
                    </p>
                  </div>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              {lastFeedback && (
                <motion.p
                  key={lastFeedback}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="mt-4 font-mono text-sm font-semibold text-[var(--accent)]"
                >
                  {lastFeedback}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-7">
            <SpotlightCard
              tiltStrength={3}
              className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-6 sm:p-8"
            >
              <div className="relative flex flex-col items-center">
                {/* Celebratory sparks when player wins a discount */}
                <AnimatePresence>
                  {phase === "finished" && wonPromo && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden"
                    >
                      {SPARKS.map((idx) => {
                        const angle = (idx / SPARKS.length) * Math.PI * 2;
                        const dist = 110 + (idx % 3) * 35;
                        return (
                          <motion.span
                            key={idx}
                            initial={{
                              x: "50%",
                              y: "45%",
                              scale: 0,
                              opacity: 1,
                            }}
                            animate={{
                              x: `calc(50% + ${Math.cos(angle) * dist}px)`,
                              y: `calc(45% + ${Math.sin(angle) * dist}px)`,
                              scale: [0, 1.2, 0],
                              opacity: [1, 1, 0],
                            }}
                            transition={{
                              duration: 0.9,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="absolute h-2 w-2 rounded-full bg-[var(--accent)]"
                          />
                        );
                      })}
                    </div>
                  )}
                </AnimatePresence>

                <div className="flex w-full items-center justify-between border-b border-[var(--border)] pb-4">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--ink-muted)]">
                    <Gauge className="h-4 w-4 text-[var(--accent)]" />
                    <span>
                      GEAR {Math.min(gearIndex + 1, 3)} / {GEARS.length}
                    </span>
                  </div>
                  <div className="font-mono text-xs font-bold text-[var(--success)]">
                    СКИДКА: {totalDiscount}%
                  </div>
                </div>

                {/* SVG Tachometer */}
                <div className="relative my-4 w-full max-w-[360px]">
                  <svg viewBox="0 0 320 220" className="w-full overflow-visible">
                    {/* Base arc */}
                    <path
                      d={describeArc(160, 170, 122, -120, 120)}
                      fill="none"
                      stroke="var(--border)"
                      strokeWidth="16"
                      strokeLinecap="round"
                    />

                    {/* Good zone arc */}
                    <path
                      d={describeArc(
                        160,
                        170,
                        122,
                        rpmToAngle(currentGear.goodMin),
                        rpmToAngle(currentGear.goodMax)
                      )}
                      fill="none"
                      stroke="var(--warning)"
                      strokeOpacity="0.45"
                      strokeWidth="16"
                    />

                    {/* Perfect green zone arc */}
                    <path
                      d={describeArc(
                        160,
                        170,
                        122,
                        rpmToAngle(currentGear.perfectMin),
                        rpmToAngle(currentGear.perfectMax)
                      )}
                      fill="none"
                      stroke="var(--success)"
                      strokeWidth="18"
                    />

                    {/* Redline zone arc */}
                    <path
                      d={describeArc(160, 170, 122, rpmToAngle(7250), 120)}
                      fill="none"
                      stroke="var(--danger)"
                      strokeWidth="16"
                      strokeLinecap="round"
                    />

                    {/* Scale labels 0..8 */}
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((num) => {
                      const deg = rpmToAngle(num * 1000);
                      const rad = ((deg - 90) * Math.PI) / 180;
                      const lx = 160 + 95 * Math.cos(rad);
                      const ly = 170 + 95 * Math.sin(rad);
                      return (
                        <text
                          key={num}
                          x={lx}
                          y={ly}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill={num >= 7 ? "var(--danger)" : "var(--ink-muted)"}
                          fontSize="12"
                          fontFamily="var(--font-mono)"
                          fontWeight="600"
                        >
                          {num}
                        </text>
                      );
                    })}

                    {/* Needle */}
                    <g transform={`translate(160, 170) rotate(${needleAngle})`}>
                      <line
                        x1="0"
                        y1="14"
                        x2="0"
                        y2="-106"
                        stroke={
                          inPerfectZone ? "var(--success)" : "var(--accent)"
                        }
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                      <circle r="10" fill="var(--surface)" stroke="var(--accent)" strokeWidth="3" />
                    </g>
                  </svg>

                  <div className="-mt-6 text-center">
                    <span
                      className={`font-mono text-3xl font-extrabold tracking-tight ${
                        inPerfectZone
                          ? "text-[var(--success)]"
                          : "text-[var(--ink)]"
                      }`}
                    >
                      {rpm}
                    </span>
                    <span className="ml-1.5 font-mono text-xs uppercase text-[var(--ink-muted)]">
                      RPM
                    </span>
                  </div>
                </div>

                {/* Controls / Result */}
                <div className="mt-4 w-full">
                  {phase === "idle" && (
                    <div className="flex justify-center">
                      <Magnetic>
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={startGame}
                          className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-8 py-3.5 text-sm font-bold text-[#ffffff] transition-colors hover:bg-[var(--accent-hover)]"
                        >
                          <Sparkles className="h-4 w-4" />
                          <span>Старт — поймать скидку</span>
                        </motion.button>
                      </Magnetic>
                    </div>
                  )}

                  {phase === "playing" && (
                    <div className="flex flex-col items-center gap-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={handleShift}
                        className={`w-full max-w-xs rounded-lg px-6 py-4 font-mono text-base font-extrabold uppercase tracking-wider text-[#ffffff] transition-colors ${
                          inPerfectZone
                            ? "bg-[var(--success)]"
                            : "bg-[var(--accent)] hover:bg-[var(--accent-hover)]"
                        }`}
                      >
                        ПЕРЕКЛЮЧИТЬ (SHIFT)
                      </motion.button>
                      <span className="text-[11px] text-[var(--ink-muted)]">
                        Нажмите кнопку или клавишу Пробел в зелёной зоне
                      </span>
                    </div>
                  )}

                  {phase === "finished" && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-center"
                    >
                      {wonPromo ? (
                        <>
                          <div className="inline-flex items-center gap-2 font-mono text-sm font-bold text-[var(--success)]">
                            <Trophy className="h-4 w-4" />
                            <span>
                              Победа! Ваша скидка: -{wonPromo.percent}%
                            </span>
                          </div>
                          <p className="mt-2 font-mono text-lg font-extrabold tracking-wider text-[var(--ink)]">
                            {wonPromo.code}
                          </p>
                          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => onApplyDiscount(wonPromo)}
                              className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-[#ffffff] hover:bg-[var(--accent-hover)]"
                            >
                              <span>Применить скидку к заявке</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </motion.button>
                            <button
                              type="button"
                              onClick={startGame}
                              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>Улучшить результат</span>
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <p className="text-sm font-bold text-[var(--ink)]">
                            Почти получилось! Попробуйте поймать зелёную зону.
                          </p>
                          <button
                            type="button"
                            onClick={startGame}
                            className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-[#ffffff] hover:bg-[var(--accent-hover)]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Сыграть ещё раз</span>
                          </button>
                        </>
                      )}
                    </motion.div>
                  )}
                </div>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </div>
    </section>
  );
}
