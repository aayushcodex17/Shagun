import { loginAction } from "@/app/admin/actions";
import { coupleNames } from "@/lib/config";

interface AdminLoginProps {
  /** Where to land once the password is accepted. */
  next: string;
  heading: string;
  blurb: string;
  error?: boolean;
}

/**
 * One password, shared by the couple. Carried by both the register and the
 * dream list so that arriving at either from a link signs you in and leaves
 * you on the page you actually asked for.
 */
export function AdminLogin({ next, heading, blurb, error }: AdminLoginProps) {
  return (
    <>
      <h1 className="font-display text-2xl font-light">{heading}</h1>
      <p className="mt-2 text-sm text-ink-soft">{blurb}</p>

      <form action={loginAction} className="mt-7 space-y-4">
        <input type="hidden" name="next" value={next} />
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          placeholder="Password"
          aria-label={`Password for ${coupleNames()}`}
          className="w-full rounded-lg border border-gold-hairline bg-paper-raised px-3 py-3 text-base outline-none focus:ring-2 focus:ring-maroon"
        />
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-maroon/10 px-3 py-2 text-xs text-maroon"
          >
            That password doesn&apos;t match.
          </p>
        )}
        <button
          type="submit"
          className="w-full rounded-full bg-maroon-fill px-6 py-3 text-sm font-medium text-on-maroon transition hover:brightness-110"
        >
          Unlock
        </button>
      </form>
    </>
  );
}
