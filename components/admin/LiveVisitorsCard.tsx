'use client';

import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';

type LiveVisitorsData = {
    count: number;
    topPages: Array<{ path: string; visitors: number }>;
    missingTable?: boolean;
};

export default function LiveVisitorsCard() {
    const [data, setData] = useState<LiveVisitorsData | null>(null);

    useEffect(() => {
        let active = true;

        const fetchLive = async () => {
            try {
                const res = await fetch('/api/live-visitors', { cache: 'no-store' });
                if (!res.ok) return;
                const json = (await res.json()) as LiveVisitorsData;
                if (active) setData(json);
            } catch {
                // Ignore transient network errors
            }
        };

        fetchLive();
        const interval = window.setInterval(fetchLive, 15_000);
        return () => {
            active = false;
            window.clearInterval(interval);
        };
    }, []);

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
            <div>
                <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-500 flex items-center gap-2">
                        <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                        </span>
                        Live Visitors
                    </p>
                    <Eye className="w-4 h-4 text-gray-400" />
                </div>
                <p className="text-2xl font-semibold text-gray-900 mt-2 tabular-nums">
                    {data === null ? '—' : data.count}
                </p>
                <p className="text-xs text-gray-400 mt-1">Active in last 2 min</p>
            </div>

            {data && data.topPages.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-100 space-y-1">
                    {data.topPages.slice(0, 2).map((page) => (
                        <div key={page.path} className="flex items-center justify-between text-xs text-gray-500">
                            <span className="truncate max-w-[140px]" title={page.path}>
                                {page.path}
                            </span>
                            <span className="font-semibold text-gray-700 tabular-nums">{page.visitors}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
