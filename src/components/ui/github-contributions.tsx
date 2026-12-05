"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface Activity {
  date: string;
  count: number;
  level: number;
}

type Cell = Activity | null;

interface HoverTip {
  x: number;
  y: number;
  count: number;
  date: string;
}

interface GitHubContributionsProps {
  username?: string;
  className?: string;
  /** Cell edge length in px. */
  cellSize?: number;
  /** Gap between cells in px. */
  cellGap?: number;
  /** Show the count number inside each cell. */
  showCount?: boolean;
}

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

const CONTRIBUTION_YEAR = new Date().getFullYear();
const API_URL = (username: string) =>
  `https://github-contributions-api.jogruber.de/v4/${username}?y=${CONTRIBUTION_YEAR}`;

const CACHE_KEY = "gh-contributions-cache-v1";
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Weekday labels aligned to row index (0 = Sunday). */
const WEEKDAY_ROWS: Record<number, string> = {
  1: "Mon",
  3: "Wed",
  5: "Fri",
};

/** Five intensity levels, light + dark. */
const LEVEL_COLORS = [
  // Zero activity: near-white fill with a crisp #b8b8b8 outline so empty
  // squares stay visible on white/light backgrounds.
  "bg-[#f1f1f1] shadow-[inset_0_0_0_1px_#b8b8b8] dark:bg-[#161616] dark:shadow-none",
  "bg-[#d0d0d0] dark:bg-[#404040]",
  "bg-[#a3a3a3] dark:bg-[#737373]",
  "bg-[#646464] dark:bg-[#AAAAAA]",
  "bg-[#202020] dark:bg-[#EEEEEE]",
];

/* ------------------------------------------------------------------ */
/* Date helpers (avoid date-fns to keep the bundle lean)               */
/* ------------------------------------------------------------------ */

function parseISO(date: string): Date {
  // "YYYY-MM-DD" → local date at midnight
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDays(d: Date, n: number): Date {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
}

function dayOfWeek(d: Date): number {
  return d.getDay(); // 0 = Sun … 6 = Sat
}

/* ------------------------------------------------------------------ */
/* Build padded weeks (aligned to Sunday)                              */
/* ------------------------------------------------------------------ */

function buildWeeks(contributions: Activity[], year: number): Cell[][] {
  const byDate = new Map(contributions.map((activity) => [activity.date, activity]));
  const first = new Date(year, 0, 1);
  const last = new Date(year, 11, 31);
  const startPad = dayOfWeek(first);
  const cells: Cell[] = [...(new Array(startPad).fill(null) as Cell[])];

  for (let date = first; date <= last; date = addDays(date, 1)) {
    const iso = toISODate(date);
    cells.push(byDate.get(iso) ?? { date: iso, count: 0, level: 0 });
  }

  const weeks: Cell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

/** Month label per week column (only when the month changes). */
function monthLabelsForWeeks(weeks: Cell[][]): { weekIndex: number; label: string }[] {
  const out: { weekIndex: number; label: string }[] = [];
  let prevMonth = -1;
  weeks.forEach((week, weekIndex) => {
    const first = week.find((c): c is Activity => c !== null);
    if (!first) return;
    const month = parseISO(first.date).getMonth();
    if (month !== prevMonth) {
      out.push({ weekIndex, label: MONTHS[month] });
      prevMonth = month;
    }
  });
  return out;
}

function formatTipDate(date: string): string {
  return parseISO(date).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/* ------------------------------------------------------------------ */
/* Data fetching                                                       */
/* ------------------------------------------------------------------ */

function useGitHubContributions(username: string) {
  const [data, setData] = useState<Activity[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cacheKey = `${CACHE_KEY}:${username}:${CONTRIBUTION_YEAR}`;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    // Fresh cache?
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const { data: cached, timestamp } = JSON.parse(raw) as {
          data: Activity[];
          timestamp: number;
        };
        if (Date.now() - timestamp < CACHE_TTL) {
          setData(cached);
          setLoading(false);
          return;
        }
      }
    } catch {
      // ignore cache errors
    }

    try {
      const res = await fetch(API_URL(username), {
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`GitHub API ${res.status}`);
      const json = (await res.json()) as { contributions?: Activity[] };
      const contributions = json.contributions ?? [];
      if (contributions.length === 0) throw new Error("No contribution data returned");

      try {
        localStorage.setItem(
          cacheKey,
          JSON.stringify({ data: contributions, timestamp: Date.now() }),
        );
      } catch {
        // ignore storage errors
      }

      setData(contributions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load contributions");
    } finally {
      setLoading(false);
    }
  }, [username, cacheKey]);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, retry: load };
}

function ContributionGrid({
  weeks,
  cellSize,
  cellGap,
  labelWidth,
  showCount,
  onEnter,
  onLeave,
}: {
  weeks: Cell[][];
  cellSize: number;
  cellGap: number;
  labelWidth: number;
  showCount: boolean;
  onEnter: (activity: Activity, element: HTMLElement) => void;
  onLeave: () => void;
}) {
  const colWidth = cellSize + cellGap;
  const months = monthLabelsForWeeks(weeks).filter((month, index, labels) => {
    if (index === 0) return true;
    const previous = labels[index - 1];
    return (month.weekIndex - previous.weekIndex) * colWidth >= 28;
  });

  return (
    <div>
      <div
        className="relative h-4 font-mono text-[10px] leading-none text-[#404040] dark:text-muted-foreground"
        style={{ marginLeft: labelWidth }}
      >
        {months.map((month) => (
          <span
            key={`${month.weekIndex}-${month.label}`}
            className="absolute whitespace-nowrap"
            style={{ left: month.weekIndex * colWidth }}
          >
            {month.label}
          </span>
        ))}
      </div>

      <div className="flex gap-[6px]">
        <div
          className="grid shrink-0 font-mono text-[10px] leading-none text-[#404040] dark:text-muted-foreground"
          style={{
            gridTemplateRows: `repeat(7, ${cellSize}px)`,
            rowGap: cellGap,
            width: labelWidth,
          }}
        >
          {Array.from({ length: 7 }, (_, row) => (
            <span key={row} className="flex items-center justify-end">
              {WEEKDAY_ROWS[row] ?? ""}
            </span>
          ))}
        </div>

        <div
          className="grid min-w-0"
          style={{
            gridTemplateRows: `repeat(7, ${cellSize}px)`,
            gridAutoFlow: "column",
            gap: cellGap,
          }}
        >
          {weeks.map((week, weekIndex) =>
            week.map((cell, dayIndex) => {
              if (!cell) {
                return (
                  <div
                    key={`${weekIndex}-${dayIndex}`}
                    style={{ width: cellSize, height: cellSize }}
                    aria-hidden="true"
                  />
                );
              }
              const level = Math.min(4, Math.max(0, cell.level));
              return (
                <div
                  key={`${weekIndex}-${dayIndex}`}
                  role="img"
                  aria-label={`${cell.count} contribution${cell.count === 1 ? "" : "s"} on ${cell.date}`}
                  className={cn(
                    "rounded-[2px] transition-[transform,box-shadow] duration-150",
                    "hover:scale-110 hover:shadow-[0_0_0_1.5px_rgba(255,255,255,0.45)] dark:hover:shadow-[0_0_0_1.5px_rgba(0,0,0,0.55)]",
                    "cursor-default",
                    LEVEL_COLORS[level],
                  )}
                  style={{ width: cellSize, height: cellSize }}
                  onMouseEnter={(event) => onEnter(cell, event.currentTarget)}
                  onMouseLeave={onLeave}
                  onClick={(event) => onEnter(cell, event.currentTarget)}
                >
                  {showCount && cell.count > 0 && (
                    <span
                      className={cn(
                        "flex h-full w-full items-center justify-center font-mono text-[8px] leading-none",
                        level >= 3 ? "text-white/85" : "text-black/70 dark:text-white/70",
                      )}
                    >
                      {cell.count}
                    </span>
                  )}
                </div>
              );
            }),
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export default function GitHubContributions({
  username = "PranavChaudhari009",
  className = "",
  cellSize = 11,
  cellGap = 3,
  showCount = false,
}: GitHubContributionsProps) {
  const { data, loading, error, retry } = useGitHubContributions(username);
  const [tip, setTip] = useState<HoverTip | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const mobileScrollRef = useRef<HTMLDivElement>(null);
  const mobileInitialPositioned = useRef(false);
  const [chartWidth, setChartWidth] = useState(0);

  const weeks = useMemo(() => buildWeeks(data ?? [], CONTRIBUTION_YEAR), [data]);
  const total = data?.reduce((sum, a) => sum + a.count, 0) ?? 0;

  const labelWidth = 26; // px reserved for weekday labels

  useEffect(() => {
    if (loading) return;
    const element = chartRef.current;
    if (!element) return;
    const updateWidth = () => setChartWidth(element.clientWidth);
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(element);
    return () => observer.disconnect();
  }, [data, loading]);

  useEffect(() => {
    if (loading || weeks.length === 0 || chartWidth === 0 || mobileInitialPositioned.current) {
      return;
    }
    if (!window.matchMedia("(max-width: 767px)").matches) return;

    const frame = window.requestAnimationFrame(() => {
      const element = mobileScrollRef.current;
      if (!element || element.scrollWidth <= element.clientWidth) return;
      element.scrollLeft = element.scrollWidth - element.clientWidth;
      mobileInitialPositioned.current = true;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [chartWidth, loading, weeks.length]);

  const chartLayout = useMemo(() => {
    const width = chartWidth;
    if (width === 0 || weeks.length === 0) {
      return { effectiveCellSize: cellSize, panels: [] as Cell[][][] };
    }
    const availableForCells = Math.max(1, width - labelWidth - 6);
    const maxCell = Math.min(
      cellSize,
      Math.floor(
        (availableForCells - Math.max(0, weeks.length - 1) * cellGap) / Math.max(1, weeks.length),
      ),
    );
    const minimumReadableCell = 5;
    const split = maxCell < minimumReadableCell && weeks.length > 1;
    const effectiveCellSize = split ? minimumReadableCell : Math.max(3, maxCell);
    const maxWeeksPerPanel = split
      ? Math.max(1, Math.floor((availableForCells + cellGap) / (effectiveCellSize + cellGap)))
      : weeks.length;
    const panelCount = split ? Math.ceil(weeks.length / maxWeeksPerPanel) : 1;
    const weeksPerPanel = split ? Math.ceil(weeks.length / panelCount) : weeks.length;
    const panels: Cell[][][] = [];
    for (let index = 0; index < weeks.length; index += weeksPerPanel) {
      panels.push(weeks.slice(index, index + weeksPerPanel));
    }
    return { effectiveCellSize, panels };
  }, [chartWidth, cellGap, cellSize, labelWidth, weeks]);

  const legendCellSize = chartWidth > 0 && chartWidth < 768 ? 11 : chartLayout.effectiveCellSize;

  const handleEnter = useCallback((activity: Activity, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    setTip({
      x: r.left + r.width / 2,
      y: r.top - 6,
      count: activity.count,
      date: activity.date,
    });
  }, []);

  const handleLeave = useCallback(() => setTip(null), []);

  /* ---- loading ---- */
  if (loading) {
    return (
      <div>
        <SectionHeader total={null} />
        <div className="flex items-center justify-center py-14">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground" />
          <span className="ml-2 text-sm text-muted-foreground">Loading contributions…</span>
        </div>
      </div>
    );
  }

  /* ---- error ---- */
  if (error || !data || data.length === 0) {
    return (
      <div>
        <SectionHeader total={null} />
        <div className="flex flex-col items-center justify-center py-14 text-muted-foreground">
          <p className="text-sm">Unable to load GitHub contributions</p>
          <button
            type="button"
            onClick={() => void retry()}
            className="mt-3 text-xs underline underline-offset-4 hover:text-accent transition-colors"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  /* ---- chart ---- */
  return (
    <div>
      <SectionHeader total={total} />

      <div ref={chartRef} className="w-full min-w-0 pb-1">
        <div className="hidden space-y-4 md:block">
          {chartLayout.panels.map((panel, index) => (
            <ContributionGrid
              key={index}
              weeks={panel}
              cellSize={chartLayout.effectiveCellSize}
              cellGap={chartLayout.effectiveCellSize >= 8 ? cellGap : 2}
              labelWidth={labelWidth}
              showCount={showCount}
              onEnter={handleEnter}
              onLeave={handleLeave}
            />
          ))}
        </div>
        <div
          ref={mobileScrollRef}
          className="hide-scrollbar overscroll-x-contain overflow-x-auto touch-pan-x md:hidden"
          tabIndex={0}
          aria-label="Scrollable GitHub contribution calendar"
        >
          <div className="w-max min-w-max">
            <ContributionGrid
              weeks={weeks}
              cellSize={Math.max(10, Math.min(12, cellSize))}
              cellGap={Math.max(2, Math.min(3, cellGap))}
              labelWidth={labelWidth}
              showCount={showCount}
              onEnter={handleEnter}
              onLeave={handleLeave}
            />
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex items-center justify-end gap-[3px] font-mono text-[10px] text-[#404040] dark:text-muted-foreground">
        <span className="mr-1 text-[#404040] dark:text-muted-foreground">Less</span>
        {LEVEL_COLORS.map((cls, level) => (
          <span
            key={level}
            className={cn("inline-block rounded-[2px]", cls)}
            style={{ width: legendCellSize, height: legendCellSize }}
            aria-hidden="true"
          />
        ))}
        <span className="ml-1 text-[#404040] dark:text-muted-foreground">More</span>
      </div>

      {/* Single lightweight tooltip */}
      {tip && (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border border-border bg-card px-2.5 py-1.5 font-mono text-[11px] text-foreground shadow-lg"
          style={{ left: tip.x, top: tip.y }}
        >
          <span className="text-muted-foreground">{formatTipDate(tip.date)}</span>
          <span className="ml-2 font-semibold">
            {tip.count} contribution{tip.count === 1 ? "" : "s"}
          </span>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section header                                                      */
/* ------------------------------------------------------------------ */

function SectionHeader({ total }: { total: number | null }) {
  return (
    <div className="section-heading-band mb-6 flex flex-wrap items-baseline justify-between gap-4 py-4">
      <h2 className="section-title">GitHub Contributions</h2>
      {total !== null && (
        <div className="text-right">
          <p className="text-lg font-bold leading-none text-foreground">
            {total.toLocaleString("en")}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">contributions</p>
        </div>
      )}
    </div>
  );
}
