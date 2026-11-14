import { createBlessing } from "@/lib/gifts";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Expected a JSON body." }, { status: 400 });
  }

  const data = payload as Record<string, unknown>;
  const guestName = typeof data.guestName === "string" ? data.guestName.trim() : "";
  const message = typeof data.message === "string" ? data.message.trim() : "";

  if (guestName.length < 2 || guestName.length > 60) {
    return Response.json({ error: "Please tell us your name." }, { status: 400 });
  }
  if (message.length < 2 || message.length > 500) {
    return Response.json({ error: "Write us a line or two." }, { status: 400 });
  }

  try {
    await createBlessing({
      guestName,
      message,
      showName: data.showName !== false,
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Failed to save blessing", error);
    return Response.json(
      { error: "We couldn't save that just now. Please try again." },
      { status: 500 },
    );
  }
}
