// Stable id generator usable in both browser and server contexts.
export function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Fallback for older runtimes.
  return "id-" + Math.abs(hashString(String(performanceNow()) + ":" + counter())).toString(36);
}

let _counter = 0;
function counter(): number {
  return (_counter = (_counter + 1) % Number.MAX_SAFE_INTEGER);
}

function performanceNow(): number {
  if (typeof performance !== "undefined" && typeof performance.now === "function") {
    return performance.now();
  }
  // Avoid Date.now in hot id paths where possible; acceptable here as a last resort.
  return Date.now();
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  }
  return h;
}
