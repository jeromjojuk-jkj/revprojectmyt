import { NextResponse } from "next/server";
import { pingDatastore } from "@/lib/server/db";
import { paymentConfig } from "@/lib/server/payments";

export const dynamic = "force-dynamic";

const TIMEOUT_MS = 8000;

/**
 * Health check for uptime monitors (e.g. UptimeRobot, every 5 minutes).
 * 200 + {"status":"ok"} when the app can read its datastore; 503 + {"status":"down"} when it can't.
 * Public on purpose, so it says nothing sensitive: no data, hostnames, keys or error details.
 */
async function check() {
  const started = Date.now();
  let datastore: "ok" | "down" = "down";
  // Which kind of failure, in fixed words only (never the raw error, which could name hosts):
  let reason: "plan-limit" | "auth" | "unreachable" | "timeout" | "error" | undefined;
  try {
    await Promise.race([
      pingDatastore(),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("datastore timeout")), TIMEOUT_MS)),
    ]);
    datastore = "ok";
  } catch (e) {
    console.error("Health check: datastore failed", e);
    const m = String((e as Error)?.message ?? e);
    reason = /limit|quota|exceeded|max .*requests|bandwidth/i.test(m) ? "plan-limit"
      : /unauthori[sz]ed|WRONGPASS|NOAUTH|invalid.*token|\b40[13]\b/i.test(m) ? "auth"
      : /timeout/i.test(m) ? "timeout"
      : /fetch failed|ENOTFOUND|ECONN|EAI_AGAIN|network/i.test(m) ? "unreachable"
      : "error";
  }
  const ok = datastore === "ok";
  return NextResponse.json(
    {
      status: ok ? "ok" : "down",
      checks: { datastore, ...(reason ? { reason } : {}), payments: paymentConfig().onlineEnabled ? "ok" : "off" },
      ms: Date.now() - started,
      time: new Date().toISOString(),
    },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store, max-age=0", "X-Robots-Tag": "noindex" } },
  );
}

export const GET = check;

/** Some monitors use HEAD; same check, no body. */
export async function HEAD() {
  const res = await check();
  return new NextResponse(null, { status: res.status, headers: res.headers });
}
