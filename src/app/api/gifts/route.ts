import QRCode from "qrcode";
import { envelopes, MAX_AMOUNT, MIN_AMOUNT, wedding } from "@/lib/config";
import { createGift } from "@/lib/gifts";
import { buildUpiLink, isValidVpa } from "@/lib/upi";
import { dreamExists } from "@/lib/wishlist";

const MAX_NAME = 60;
const MAX_BLESSING = 500;

function bad(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  // Fail loudly and early if the couple's UPI ID was never configured —
  // otherwise guests would sail through the whole flow and pay nobody.
  if (!isValidVpa(wedding.vpa)) {
    return bad(
      "This site is not finished being set up — the couple's UPI ID is missing.",
      503,
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return bad("Expected a JSON body.");
  }

  const data = payload as Record<string, unknown>;

  const guestName = typeof data.guestName === "string" ? data.guestName.trim() : "";
  if (guestName.length < 2 || guestName.length > MAX_NAME) {
    return bad("Please tell us your name.");
  }

  const envelope = typeof data.envelope === "string" ? data.envelope : "";
  if (!envelopes.some((e) => e.id === envelope)) {
    return bad("Pick one of the envelopes.");
  }

  const amountPaise = Number(data.amountPaise);
  if (
    !Number.isInteger(amountPaise) ||
    amountPaise < MIN_AMOUNT * 100 ||
    amountPaise > MAX_AMOUNT * 100
  ) {
    return bad(
      `Enter an amount between ₹${MIN_AMOUNT} and ₹${MAX_AMOUNT.toLocaleString("en-IN")}.`,
    );
  }

  const blessingRaw = typeof data.blessing === "string" ? data.blessing.trim() : "";
  if (blessingRaw.length > MAX_BLESSING) {
    return bad("That blessing is a little too long.");
  }

  const phoneRaw = typeof data.guestPhone === "string" ? data.guestPhone.trim() : "";
  if (phoneRaw && !/^[+\d][\d\s-]{7,16}$/.test(phoneRaw)) {
    return bad("That phone number doesn't look right.");
  }

  const showName = data.showName !== false;

  // An earmark is optional — null means "wherever it's needed most". When one
  // is given it has to be a real, unarchived dream, or the gift would point at
  // nothing and quietly vanish from every total.
  const wishlistItemId =
    typeof data.wishlistItemId === "string" && data.wishlistItemId
      ? data.wishlistItemId
      : null;

  try {
    if (wishlistItemId && !(await dreamExists(wishlistItemId))) {
      return bad("That dream is no longer on the couple's list.");
    }

    const gift = await createGift({
      guestName,
      guestPhone: phoneRaw || null,
      envelope,
      amountPaise,
      blessing: blessingRaw || null,
      showName,
      wishlistItemId,
    });

    const upiLink = buildUpiLink({
      vpa: wedding.vpa,
      payeeName: wedding.payeeName,
      amountPaise,
      reference: gift.ref,
      note: `Shagun ${gift.ref}`,
    });

    // Rendered server-side so desktop guests get a scannable code without
    // shipping a QR library to the browser.
    const qrDataUrl = await QRCode.toDataURL(upiLink, {
      errorCorrectionLevel: "M",
      margin: 1,
      width: 320,
      color: { dark: "#2b1a12", light: "#fffaf0" },
    });

    return Response.json({ ref: gift.ref, upiLink, qrDataUrl });
  } catch (error) {
    console.error("Failed to create gift", error);
    return bad(
      "We couldn't record that just now. Please try again in a moment.",
      500,
    );
  }
}
