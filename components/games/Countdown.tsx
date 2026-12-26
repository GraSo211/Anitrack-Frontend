"use client";

import { useEffect, useState } from "react";
import { formatCountdown } from "@/utils/games/countdown";

export default function Countdown({ until }: { until: string }) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <time dateTime={until} className="font-mono tabular-nums text-text-primary">
            {formatCountdown(new Date(until).getTime() - now)}
        </time>
    );
}
