export interface LimitDecision {
  allowed: boolean;
  /** Uses left today for this key after this request. */
  remaining: number;
  reason?: "user" | "global";
}

/**
 * Counts AI rewrites per visitor and in total, resetting at midnight UTC.
 *
 * It lives in server memory, so on a serverless host each warm instance keeps
 * its own count and a cold start resets it. That is a deliberate trade-off for a
 * $0 demo: the global cap sits below Groq's free daily quota, and Groq's own 429
 * is still handled if several instances add up past it. For stricter limits,
 * swap this for a shared store such as Redis.
 */
export class DailyLimiter {
  private day = "";
  private readonly used = new Map<string, number>();
  private total = 0;

  constructor(
    readonly perKeyLimit: number,
    readonly globalLimit: number,
    private readonly now: () => Date = () => new Date(),
  ) {}

  private rollOver(): void {
    const today = this.now().toISOString().slice(0, 10);
    if (today !== this.day) {
      this.day = today;
      this.used.clear();
      this.total = 0;
    }
  }

  remaining(key: string): number {
    this.rollOver();
    const forKey = this.perKeyLimit - (this.used.get(key) ?? 0);
    const overall = this.globalLimit - this.total;
    return Math.max(0, Math.min(forKey, overall));
  }

  /** Records one use if the key and the server still have uses left today. */
  take(key: string): LimitDecision {
    this.rollOver();
    if (this.total >= this.globalLimit) return { allowed: false, remaining: 0, reason: "global" };
    const used = this.used.get(key) ?? 0;
    if (used >= this.perKeyLimit) return { allowed: false, remaining: 0, reason: "user" };

    this.used.set(key, used + 1);
    this.total += 1;
    return { allowed: true, remaining: this.remaining(key) };
  }

  /** Gives a use back, e.g. when the AI service failed through no fault of the visitor. */
  refund(key: string): void {
    this.rollOver();
    const used = this.used.get(key) ?? 0;
    if (used === 0) return;
    this.used.set(key, used - 1);
    this.total = Math.max(0, this.total - 1);
  }
}

/** Identify a visitor by IP. On Vercel, x-forwarded-for is set by the platform and can't be spoofed. */
export function clientKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "anonymous";
}

export function limitFromEnv(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : fallback;
}
