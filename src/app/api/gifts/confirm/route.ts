import { reportUtr } from "@/lib/gifts";
import { isValidUtr } from "@/lib/upi";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Expected a JSON body." }, { status: 400 });
  }

  const data = payload as Record<string, unknown>;
  const ref = typeof data.ref === "string" ? data.ref.trim().toUpperCase() : "";
  const utr = typeof data.utr === "string" ? data.utr.trim() : "";

  if (!/^SHG-[A-Z0-9]{6}$/.test(ref)) {
    return Response.json({ error: "That reference isn't valid." }, { status: 400 });
  }
  if (!isValidUtr(utr)) {
    return Response.json(
      { error: "A UPI reference is exactly 12 digits — check your payment receipt." },
      { status: 400 },
    );
  }

  try {
    const gift = await reportUtr(ref, utr);
    if (!gift) {
      // Either the ref doesn't exist, or a UTR was already recorded for it.
      return Response.json(
        { error: "We've either already got this one, or that reference is unknown." },
        { status: 409 },
      );
    }
    return Response.json({ ok: true, ref: gift.ref });
  } catch (error) {
    console.error("Failed to record UTR", error);
    return Response.json(
      { error: "We couldn't save that just now. Please try again." },
      { status: 500 },
    );
  }
}
