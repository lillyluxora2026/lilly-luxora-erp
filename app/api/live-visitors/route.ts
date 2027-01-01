import { NextResponse } from 'next/server';
import { getCurrentAccess } from '@/lib/auth';
import { createClient } from '@/lib/supabase';

const ACTIVE_WINDOW_MS = 2 * 60 * 1000;

export async function GET() {
    const access = await getCurrentAccess();
    if (!access.user || !access.profile?.is_active) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = await createClient();
    const cutoffIso = new Date(Date.now() - ACTIVE_WINDOW_MS).toISOString();

    const { data, count, error } = await supabase
        .from('live_visitors')
        .select('current_path', { count: 'exact' })
        .gte('last_seen_at', cutoffIso);

    if (error) {
        return NextResponse.json({ count: 0, topPages: [], missingTable: true });
    }

    const pageCounts = new Map<string, number>();
    for (const row of data || []) {
        const path = row.current_path || '/';
        pageCounts.set(path, (pageCounts.get(path) || 0) + 1);
    }

    const topPages = Array.from(pageCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([path, visitors]) => ({ path, visitors }));

    return NextResponse.json({
        count: count ?? (data?.length || 0),
        topPages,
        missingTable: false,
    });
}
