import { toMathPayload } from "@/components/math-text/math-payload";
import {
  AttemptIdSchema,
  MAX_BODY_BYTES,
  OpenHintSchema,
} from "@/features/attempts/schemas";
import { openHint } from "@/features/attempts/service";
import { getCurrentUser } from "@/features/auth/queries";
import { jsonResult, readJsonBody } from "@/lib/api-response";
import { rateLimit } from "@/lib/rate-limit";
import { err, ok } from "@/lib/result";
import { isSameOrigin } from "@/lib/same-origin";

/**
 * "Xem gợi ý" in a test whose lesson allows hints: one question's hint, with
 * its formulas already rendered. A JSON route for the same reason as `check`.
 */
export async function POST(
  req: Request,
  ctx: RouteContext<"/api/attempts/[id]/hint">,
) {
  if (!isSameOrigin(req.headers, req.url)) return jsonResult(err("FORBIDDEN"));
  const user = await getCurrentUser();
  if (!user || user.mustChangePassword)
    return jsonResult(err("UNAUTHENTICATED"));

  const id = AttemptIdSchema.safeParse((await ctx.params).id);
  if (!id.success) return jsonResult(err("NOT_FOUND"));
  const body = await readJsonBody(req, MAX_BODY_BYTES);
  if (!body.ok) return jsonResult(body);
  const input = OpenHintSchema.safeParse(body.data);
  if (!input.success) return jsonResult(err("VALIDATION"));

  // Opened hints stay on the page: this only stops scripted hammering.
  const limit = await rateLimit(`attempt:hint:${user.id}`, 120, "10m");
  if (!limit.ok) return jsonResult(err("RATE_LIMITED"));
  const result = await openHint(user.id, id.data, input.data.index);
  return jsonResult(
    result.ok ? ok({ hint: toMathPayload(result.data.hint) }) : result,
  );
}
