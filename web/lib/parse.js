/**
 * Small helpers for /documents/liveness results.
 * Used by the Node examples and, unchanged, by the browser demo (served at /lib/parse.js).
 * No dependencies.
 */

/** "portrait_replacement" -> "Portrait replacement". */
export function humanize(key) {
  const s = String(key)
    .replace(/[_.]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .trim()
    .toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** /documents/liveness scores, worst first: [{ key, label, score, flagged }]. A null score was not checked. */
export function livenessScores(res) {
  const flagged = new Set(res?.flagged ?? []);
  return Object.entries(res?.scores ?? {})
    .map(([key, score]) => ({ key, label: humanize(key), score, flagged: flagged.has(key) }))
    .sort((a, b) => (a.score ?? 2) - (b.score ?? 2));
}
