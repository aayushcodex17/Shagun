# Shagun

A digital *lifafa* for one wedding. Guests pick an envelope, write a blessing,
and send shagun over UPI. The couple gets a private register of who gave what.

## How the money moves

There is no payment gateway, and that is the point.

Guests are handed a `upi://pay` deep link (or a QR of the same string) built
from the couple's own VPA. Their UPI app does the transfer, bank to bank. The
money never enters a merchant account controlled by this app, so there is no
pooling of funds and none of the RBI payment-aggregator obligations that come
with it.

The trade-off is that **nothing here can confirm a payment**. A gift's status is
a record of what we were told:

| Status | Means |
| --- | --- |
| `initiated` | The guest opened their UPI app. Proves nothing. |
| `reported` | The guest came back and gave us a 12-digit UTR. Probably real. |
| `verified` | The couple matched that UTR to a credit on their statement. |
| `rejected` | No matching credit was found. |

Only `verified` means money actually arrived. The register says so on the page,
so nobody mistakes a total for a bank balance.

## Setup

```bash
pnpm install
cp .env.example .env.local   # then fill it in
pnpm db:push                 # create the tables
pnpm dev
```

### Running against a local Postgres

The database client picks its driver from `DATABASE_URL`: a Neon URL uses
Neon's HTTP driver, anything else uses node-postgres. So you can develop
offline against a local cluster:

```bash
PGDATA="$HOME/.local/share/shagun-pgdata"
initdb -D "$PGDATA" -U postgres --auth=trust
pg_ctl -D "$PGDATA" -o "-p 55432 -c unix_socket_directories=''" -l "$PGDATA/pg.log" start
createdb -h 127.0.0.1 -p 55432 -U postgres shagun

DATABASE_URL="postgres://postgres@127.0.0.1:55432/shagun" pnpm db:push
DATABASE_URL="postgres://postgres@127.0.0.1:55432/shagun" pnpm dev
```

**Do not put the cluster under `/tmp`.** macOS periodically sweeps it and
will delete files from inside a running cluster — including `PG_VERSION`,
the configs and the `pg_multixact` segments — which leaves a data directory
that looks intact but cannot be started or repaired. Keep it somewhere
durable such as `~/.local/share`.

Restart it after a reboot with:

```bash
pg_ctl -D "$HOME/.local/share/shagun-pgdata" \
  -o "-p 55432 -c unix_socket_directories=''" \
  -l "$HOME/.local/share/shagun-pgdata/pg.log" start
```

### Environment

| Variable | Required | What it does |
| --- | --- | --- |
| `UPI_VPA` | yes | The couple's UPI ID. Gift money goes straight here. |
| `UPI_PAYEE_NAME` | no | Name UPI apps display as payee. Max 30 chars. |
| `ADMIN_PASSWORD` | yes | Opens `/admin`. Unset means `/admin` stays sealed. |
| `ADMIN_SESSION_SECRET` | no | Signs the admin cookie. Falls back to the password. |
| `DATABASE_URL` | yes | Neon Postgres. From `vercel env pull`. |

Without a valid `UPI_VPA`, `/gift` refuses to start the flow rather than
walking a guest all the way to a broken handoff.

## Making it your wedding

Everything particular to the couple lives in `src/lib/config.ts` — names, date,
venue, the invitation line, the hashtag, the five envelope designs, and the
preset amounts.

Preset amounts all end in `1`. That is deliberate: shagun is traditionally
₹101, ₹501, ₹2,101 — the extra rupee is the part that can't be divided or
spent. If a guest types a round number, the form offers to add the one.

## The dream list

Rather than a registry of objects, the couple lists things they are saving
toward — a trip, a table, a deposit — each with what it costs. A guest picks
one while sending their shagun, or chooses "wherever it's needed most".

Each dream's bar has **two segments, and they mean different things**:

- the solid fill is money the couple has matched to their bank statement
- the paler fill is reported by a guest but not yet verified

**The headline percentage only ever counts the solid part.** A guest typing a
UTR is a claim, not a receipt, and the bar must not pretend otherwise. A gift
still sitting at `initiated` counts toward nothing at all.

Over-funded dreams clamp at 100% and read "fully funded" rather than showing
105%. Archiving a dream hides it from guests but keeps every gift's link to
it, so no past gift is ever orphaned.

Manage the list at `/admin/dreams`.

## Routes

| Route | |
| --- | --- |
| `/` | The invitation, and what they're saving for. |
| `/gift` | Envelope → amount + dream → note → UPI handoff → UTR. |
| `/blessings` | Public wall. Amounts are never shown here. |
| `/admin` | Private register, one password. Verify gifts, moderate the wall. |
| `/admin/dreams` | The couple's dream list: add, edit, reorder, archive. |

## Privacy

Guests choose whether their name appears on the wall; untick it and they show
as *a well-wisher*, though the couple still sees who they were. **Amounts are
never rendered publicly** — `listWall()` does not even select the column.

## Stack

Next.js 16 (App Router, Cache Components), React 19, Tailwind 4, Drizzle ORM,
Neon Postgres. Deploys to Vercel as-is.

Pages are a prerendered static shell with the live data streaming in through a
Suspense boundary, which is why there is no `force-dynamic` anywhere — under
Cache Components an uncached read is dynamic by default.

## Scripts

```bash
pnpm dev          # dev server
pnpm build        # production build
pnpm typecheck    # tsc --noEmit
pnpm lint         # eslint
pnpm db:generate  # new migration from schema changes
pnpm db:push      # apply schema to the database
pnpm db:studio    # browse the data
```
