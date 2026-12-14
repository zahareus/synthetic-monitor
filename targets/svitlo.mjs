// svitlo — Cloudflare Worker + n8n xAWdzW7LMq8cjEoV («Світло — черги», every 20 min).
// Since 14.12.2026 the service reads the hours of the 12 oblenergo queues from alerts.energy
// and writes one snapshot (slug `queues`) for all hromady. Success runs aren't saved in n8n,
// so the snapshot's generated_at is the only heartbeat that proves a run actually completed.
const API = 'https://svitlo.mimedia-telegram-bot.workers.dev';
// Cadence 20 min, a run takes seconds; the snapshot is not rewritten when the source fails
// (rate limit, a page missing), so 60 min = three missed runs in a row.
const MAX_AGE_MIN = 60;

export default {
    label: 'Світло',
    baseUrl: API,
    checks: [{
        name: 'Snapshot fresh (queues)',
        type: 'json',
        url: `${API}/api/svitlo/queues`,
        must: (d) => {
            const t = Date.parse(d && d.generated_at);
            if (!t) return `no generated_at in snapshot`;
            const age = Math.round((Date.now() - t) / 60000);
            return age > MAX_AGE_MIN ? `last good run ${age} min ago (n8n xAWdzW7LMq8cjEoV or alerts.energy)` : null;
        }
    }]
};
