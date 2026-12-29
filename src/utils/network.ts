export async function checkLatency(): Promise<number | null> {
    if (!isOnline()) return null;
    const start = performance.now();
    try {
        await fetch(`/?t=${Date.now()}`, {
            method: 'HEAD',
            cache: 'no-store'
        });
        return Math.max(1, Math.round(performance.now() - start));
    } catch {
        return null;
    }
}

export function isOnline(): boolean {
    return typeof navigator !== 'undefined' && navigator.onLine;
}
