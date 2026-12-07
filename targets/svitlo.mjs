// svitlo — Cloudflare Worker + n8n K6E2o0xZK6TEjaqY («Світло — громади», every 20 min).
// Dead-man switch: 07.12.2026 the n8n schedule silently stopped firing for 14h. No error
// execution (success runs aren't saved), so the n8n schedule watchdog saw nothing.
// The snapshot's generated_at is the only heartbeat that proves a run actually completed.
const API = 'https://svitlo.mimedia-telegram-bot.workers.dev';
// Run takes ~11-13 min, cadence 20 min; a run aborted by the guard skips some hromady,
// and the queue starts with the stalest one, so 90 min = several missed runs, not one slow one.
// ponytail: one fixed window for all; per-hromada windows only if one is legitimately slower.
const MAX_AGE_MIN = 90;
const SLUGS = ['snovsk', 'mena', 'koryukivka', 'nsiverskyi'];

export default {
    label: 'Світло',
    baseUrl: API,
    checks: SLUGS.map((slug) => ({
        name: `Snapshot fresh (${slug})`,
        type: 'json',
        url: `${API}/api/svitlo/${slug}`,
        must: (d) => {
            const t = Date.parse(d && d.generated_at);
            if (!t) return `no generated_at in snapshot`;
            const age = Math.round((Date.now() - t) / 60000);
            return age > MAX_AGE_MIN ? `last n8n run ${age} min ago (n8n K6E2o0xZK6TEjaqY not running)` : null;
        }
    }))
};
