import { useEffect, useState } from "react";

function getIndiaTime() {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
}

export default function IndiaClock({
  className = "text-muted-foreground",
}: {
  className?: string;
}) {
  const [time, setTime] = useState("--:--:--");

  useEffect(() => {
    const update = () => setTime(getIndiaTime());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      className={`flex w-[90px] shrink-0 items-baseline justify-end gap-1 whitespace-nowrap sm:w-[126px] sm:gap-2 ${className}`}
      aria-hidden="true"
      style={{ fontFamily: "ui-monospace, monospace" }}
    >
      <span className="text-[12px] leading-none tracking-[0.02em] tabular-nums sm:text-[20px] sm:tracking-[0.08em]">
        {time}
      </span>
      <span className="text-[8px] tracking-[0.06em] sm:text-[9px] sm:tracking-[0.14em]">IST</span>
    </div>
  );
}
