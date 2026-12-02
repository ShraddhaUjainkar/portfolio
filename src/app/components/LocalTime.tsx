"use client";

import { useEffect, useState } from "react";

/** Live clock for a time zone. Renders a placeholder until mounted to avoid a hydration mismatch. */
export default function LocalTime({ timeZone, place }: { timeZone: string; place: string }) {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-IN", {
      timeZone,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZoneName: "short",
    });
    const tick = () => setNow(fmt.format(new Date()));
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 15_000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [timeZone]);

  return (
    <p className="localtime">
      <span>{place}</span>
      <time suppressHydrationWarning>{now ?? "--:--"}</time>
    </p>
  );
}
