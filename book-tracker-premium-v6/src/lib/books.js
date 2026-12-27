// Shared constants + date/stats helpers (streaks, progress, greeting).
export const STATUS_LABEL = {
    wishlist: "Want to read",
    reading: "Reading",
    completed: "Completed",
};
/* ---------- date / stats helpers ---------- */
export function dateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function addDays(d, n) {
    const c = new Date(d);
    c.setDate(c.getDate() + n);
    return c;
}
export function computeStreak(sessions) {
    const days = new Set(sessions.filter((s) => s.pages > 0).map((s) => s.sessionDate));
    let cursor = new Date();
    if (!days.has(dateKey(cursor)))
        cursor = addDays(cursor, -1);
    let streak = 0;
    while (days.has(dateKey(cursor))) {
        streak++;
        cursor = addDays(cursor, -1);
    }
    return streak;
}
export function bestStreak(sessions) {
    const days = [...new Set(sessions.filter((s) => s.pages > 0).map((s) => s.sessionDate))].sort();
    let best = 0;
    let run = 0;
    let prev = null;
    for (const day of days) {
        if (prev && dateKey(addDays(new Date(`${prev}T00:00:00`), 1)) === day)
            run++;
        else
            run = 1;
        best = Math.max(best, run);
        prev = day;
    }
    return best;
}
export function pagesOn(sessions, key) {
    return sessions.filter((s) => s.sessionDate === key).reduce((a, s) => a + s.pages, 0);
}
export function progressOf(b) {
    return b.totalPages > 0 ? Math.round((b.currentPage / b.totalPages) * 100) : 0;
}
export function greeting() {
    const h = new Date().getHours();
    return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}
