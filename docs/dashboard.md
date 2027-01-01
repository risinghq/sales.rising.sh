# The dashboard

The dashboard is the SvelteKit app in [`apps/frontend`](../apps/frontend/). A
business's staff use it to work conversations, edit the catalog and follow
orders. Its UI text is Spanish.

## How it reaches the backend

The dashboard is its own Worker, `vendeya-dashboard`, on the same host as the
backend. In production the browser's requests to `/api/*` and `/media/*` go
straight to the backend Worker, whose routes take those paths before the
dashboard sees them.

The dashboard's server reaches the backend through its `BACKEND` service
binding, a call between Workers that never leaves Cloudflare.
[`hooks.server.ts`](../apps/frontend/src/hooks.server.ts) does two things with
it:

- It passes any request for `/api/*` or `/media/*` that reaches the dashboard to
  the backend unchanged, body and headers included. A server load's `fetch` of
  `/api/...` takes this path, and so does every browser request under
  `bun run dev`.
- For every page, it asks the backend's `/api/auth/me` who the `session` cookie
  belongs to, and sends a visitor with no user from `/dashboard/*` to `/login`,
  which returns them to the page they asked for.

`/login` is prerendered and served from Workers assets, with no server code.

Components call the API with `fetchApi` from
[`lib/utils/api.ts`](../apps/frontend/src/lib/utils/api.ts), a thin `fetch`
wrapper that throws `ApiError` with the backend's `error` text on a non-2xx.
Server loads read the API with `readApi` from
[`lib/server/read-api.ts`](../apps/frontend/src/lib/server/read-api.ts):

```ts
// routes/dashboard/[tenantId=uuid]/catalog/+page.server.ts
export const load: PageServerLoad = async ({ fetch }) => ({
  products: await readApi<Product[]>(fetch, "/api/catalog/products"),
});
```

A load must use the `fetch` it is given. The global `fetch` cannot resolve a
relative `/api/...` URL on the server and throws. That `fetch` also carries the
session cookie. When the API refuses or fails, `readApi` throws, and the error
page says so with a way to try again.

## How auth state decides what renders

Sessions live on the backend. On every request,
[`hooks.server.ts`](../apps/frontend/src/hooks.server.ts) sends the `session`
cookie, and the business the URL names, to `GET /api/auth/me` and puts the
answer in `locals.user`. Its `role` is the role the user has in that business,
and null outside one. A request for any `/dashboard` path without a valid
session is redirected to `/login`.

On the client, the `auth` object in
[`lib/state/auth.svelte.ts`](../apps/frontend/src/lib/state/auth.svelte.ts)
holds the user, their role in the open business and the list of their
businesses. The root layout hydrates it from `locals.user`, so the server render
already shows the right role. Its getters (`isAdmin`, `canEditCatalog`,
`canAccessSimulator`, `canAccessProviders` and the rest) decide which tiles and
buttons show.

What each role may do is one table in
[`role-rights.ts`](../apps/frontend/src/lib/utils/role-rights.ts). The `auth`
getters and the "Qué puede hacer" list of a team member read it. The page guards
and the backend's `requireRole` keep their own lists, and nothing keeps them
equal to it. The backend's check is the one that holds.

These pages check the role on the server:

- [`[tenantId]/admin/+layout.server.ts`](../apps/frontend/src/routes/dashboard/[tenantId=uuid]/admin/+layout.server.ts)
  sends anyone but `admin` to the business's home.
- `[tenantId]/reports/+page.server.ts` and
  `[tenantId]/historial/+page.server.ts` allow `admin`, `developer`,
  `supervisor`.
- `[tenantId]/asistente/probar/+page.server.ts` and
  `[tenantId]/asistente/registro/+page.server.ts` allow `admin`, `developer`.
  Everyone else sees Asistente without its tabs.
- [`(platform)/+layout.server.ts`](<../apps/frontend/src/routes/dashboard/(platform)/+layout.server.ts>)
  allows platform operators only, and sends anyone else to `/dashboard`.

Other pages have no role guard. A load reads the API through `readApi`
([`lib/server/read-api.ts`](../apps/frontend/src/lib/server/read-api.ts)): a 404
opens the not-found page, and any other refusal opens the error page. A load
never turns a failure into an empty list.

## The business in the URL

Every page that shows a business's data lives under `/dashboard/<tenant id>/`.
The URL is the only place the dashboard keeps the open business, so two tabs can
work in two businesses, and a link names the business it points into.

- `hooks.server.ts` reads the session in the URL's business. A business that
  does not exist, is suspended or is not the user's sends them to `/dashboard`.
- Its `handleFetch` adds `X-Tenant-Id` to a server load's `/api/` calls, and
  `apiFetch` in [`lib/utils/api.ts`](../apps/frontend/src/lib/utils/api.ts) adds
  the business of the current page to a browser call. A load or a component
  never names the business itself.
- `/dashboard` holds no business. It opens the business the session last named,
  else a member's only business, else lists the businesses to pick from.
- `(platform)/` holds the pages of VendeYa's own staff, which belong to no
  business: Negocios, Reportes, Historial, Crédito and Ajustes, with their own
  sidebar.
- `[...path]` catches a link from before the business was in the URL, such as
  `/dashboard/orders/42` in a WhatsApp alert, and opens it in the business last
  named.

`businessPath("/orders")` in
[`lib/state/business.svelte.ts`](../apps/frontend/src/lib/state/business.svelte.ts)
builds a link inside the open business. The switcher in
[`app-sidebar.svelte`](../apps/frontend/src/lib/components/shared/app-sidebar.svelte)
moves to the same section in another business with `samePageIn`.

## Counts in the menu

Conversaciones and Pedidos show how much waits for a person: conversations the
assistant left and nobody has taken, and orders to confirm. `GET /api/pending`
counts both within what the reader may see. The business layout loads them and
counts again every 20 seconds while the tab is on screen, through the
`PENDING_WORK` dependency in
[`lib/state/pending-work.ts`](../apps/frontend/src/lib/state/pending-work.ts). A
load that depends on it, such as the home page's, refreshes with the counts.
When the count fails, the menu shows none and the page still opens.

## Route layout

```text
routes/
  +page.server.ts                   sends a signed-in user to /dashboard
  +page.svelte                      the public landing page
  precios/                          the public pricing page
  para/  [tipo]/                    a page per type of shop, with an example to try
  sitemap.xml/                      the public pages, for search engines
  login/                            sign-in form, prerendered
  registro/                         opens a business and its admin's account
  invitacion/  [token]/             joins a business by invitation
  pagar/  [chargeId]/               a customer pays an order with TAYPI
  dashboard/
    +page.server.ts                 opens a business, or lists them to pick
    +layout.svelte                  the shell, a drawer below md
    [...path]/                      an old link, opened in the last business
    (platform)/                     platform operators only, no business
      negocios/                     businesses: create, open
      reports/                      reports across businesses
      historial/                    what changed outside any business
      providers/                    Consulta de crédito: one DNI lookup
      ajustes/                      Power BI and the provider switches
    [tenantId=uuid]/                one business, named by the URL
      +page.svelte                  home: what waits for a person, money and setup
      conversations/  [phone]/      inbox and one conversation
      asistente/                    the assistant's settings: a draft and what is published
        probar/                     every test chat: admin, developer
        registro/                   the assistant's model calls: admin, developer
      clientes/  [customerId]/      customers and one customer
      catalog/  inventory/[id]/     products; one product and its variants
        promociones/                discounts, packs and 3x2
        faltantes/                  what customers asked for and could not buy
      inventario/                   stock per variant and the movement ledger
      orders/  [orderId]/
      envios/                       delivery zones and shipments
      reports/                      admin, developer, supervisor
      historial/                    what the team changed: admin, developer, supervisor
      cuenta/                       the signed-in user's account
      admin/                        admin only
        users/  [userId]/           the team and one member
        channels/  conectar/        WhatsApp numbers and Instagram accounts; connecting a number
        orders/                     delivery zones, payment methods, TAYPI
        settings/                   the business, its plan, Cálidda
```

## Pages outside the panel

Login, sign-up, an invitation, a payment link, the business picker and the error
page share one frame,
[`entrance.svelte`](../apps/frontend/src/lib/components/shared/entrance.svelte).

The payment page asks TAYPI for confirmation for one minute after a payment.
Without an answer it tells the customer not to pay again and offers to check
once more. The browser remembers that the payment was made, so a reload does not
offer the pay button again. What the page shows in each case is decided by
`payStep` in [`pay-page.ts`](../apps/frontend/src/lib/utils/pay-page.ts).

### The help guides

`/ayuda` lists the guides for the people of a business, and `/ayuda/<slug>` is
one guide: numbered steps with a picture, then what to do when something fails.
All of them are data in
[`lib/help/guides.ts`](../apps/frontend/src/lib/help/guides.ts). A word between
two asterisks is a label of the panel, written exactly as the panel writes it.

To add a guide, add an entry to its group. The list, the menu, the next and
previous links and the sitemap follow. A picture is a scene: the panel's own
components with the sample records of
[`lib/help/sample-records.ts`](../apps/frontend/src/lib/help/sample-records.ts),
in a page or a window drawn around them. To add one, write it in
`lib/components/help/scenes/` and name it in
[`lib/help/scenes.ts`](../apps/frontend/src/lib/help/scenes.ts). A guide loads
only its own scenes, and nothing in a scene can be pressed.

A dialog keeps its fields in their own component, so the panel and the guide
show the same form. When you rename a button, update the guide that names it.

`/privacidad` says what the platform stores, for what, and who receives it.
Change it in the same commit as a new service, cookie or kind of personal data.

## Adding a page

A page under `dashboard/[tenantId=uuid]/` needs three things:

1. **A route.** `routes/dashboard/[tenantId=uuid]/<area>/+page.svelte`, and a
   `+page.server.ts` if it loads data on the server. If only some roles may see
   it, check `locals.user.role` there and
   ``redirect(303, `/dashboard/${params.tenantId}`)``.
2. **A sidebar entry.** A `NavItem` in
   [`app-sidebar.svelte`](../apps/frontend/src/lib/components/shared/app-sidebar.svelte)
   with `href: businessPath("/<area>")`, pushed under the `auth` getter for a
   restricted page. Without it nothing links to the page. A page under `admin/`
   gets a tab in
   [`admin-tabs.svelte`](../apps/frontend/src/lib/components/admin/admin-tabs.svelte)
   instead. A platform page goes under `(platform)/` and in
   [`platform-nav.ts`](../apps/frontend/src/lib/components/shared/platform-nav.ts),
   which the sidebar and the phone tabs both read.
3. **A title.** `<Page title="...">` from
   [`page.svelte`](../apps/frontend/src/lib/components/shared/page.svelte) sets
   the tab title and draws the heading in the top bar, so the content starts at
   `h2`.

The backend route it calls needs its own `requireRole`. The page guard only
hides the page.

Conventions the pages follow:

- Svelte 5 runes: `$props()` with a `Props` type, `$state`, `$derived`, callback
  props, snippets.
- Mutations are client-side `fetchApi` calls with feedback through `toast` from
  `@risinghq/ui/svelte/toast`. No page uses form actions.
- Dates and money go through
  [`lib/utils/formatters.ts`](../apps/frontend/src/lib/utils/formatters.ts),
  which formats for `es-PE` in `America/Lima`. Prices are written
  `S/ {formatPrice(x)}`. A variant's price and cost arrive in cents: show them
  with `formatCents` and read typed amounts with `parseCents`, both in
  [`lib/utils/money.ts`](../apps/frontend/src/lib/utils/money.ts).
- A component holds its own styles in its `<style>` block and writes the tokens
  of the kit. [docs/design.md](./design.md) owns the visual rules.
- Controls come from `@risinghq/ui/svelte`. The pieces that several pages share
  are in
  [`lib/components/shared/`](../apps/frontend/src/lib/components/shared/).

## The Crédito page

The page asks for a business, whose Cálidda login the check uses, and a DNI. It
calls `GET /api/providers/:dni?tenant=<tenant id>` and shows the `result` in the
answer. `result` is the `CreditCheck` from `@vendeya/types`: a `status`
(`eligible`, `not_eligible` or `system_outage`) and, for an approval, the
`source` that approved (`fnb` or `powerbi`), `credit`, `name` and `nse`. Only an
approval carries a credit line. When the check itself failed, `result` is
`{ error }`.

Under the result, each provider reads "Consultado" or "No consultado". That
comes from `providersChecked` in the same answer: the providers whose circuit
breaker was closed for that lookup. The page does not read `/api/health`.

## Products, variants and stock

A product is what the business sells: name, description, category, brand, model,
specs and a status (`draft`, `active` or `archived`). A variant is the sellable
unit: its own SKU, `price_cents` and optional `cost_cents`. A product sold in
one form has one variant with no name. A SKU is unique inside a business, and a
second use answers 409.

| Endpoint                                         | Does                                                      |
| ------------------------------------------------ | --------------------------------------------------------- |
| `GET`, `POST /api/catalog/products/:id/variants` | A product's variants; add one (201)                       |
| `PATCH /api/catalog/variants/:id`                | Change name, SKU, price, cost or `is_active`              |
| `GET /api/stock[?location_id=]`                  | On hand, reserved and available per variant               |
| `GET`, `POST /api/stock/locations`               | Where stock is kept; a duplicate name is 409              |
| `GET /api/stock/movements[?variant_id=&limit=]`  | The ledger, newest first                                  |
| `POST /api/stock/movements`                      | Record `{variant_id, location_id?, kind, quantity, note}` |

Stock changes only through a movement. Each movement and its level change are
one `batch()`, and the table's CHECK keeps on hand and reserved at zero or more,
with reserved never above on hand. A movement that would break that answers 409
and writes nothing. The kinds:

- `receive` adds a positive quantity to on hand.
- `adjust` adds a signed quantity to on hand, after a count.
- `reserve` and `release` move a positive quantity into and out of reserved.
- `ship` takes a positive quantity out of both on hand and reserved.

A business with no location gets "Almacén principal" on its first movement. With
one location, a movement may leave out `location_id`. With several, it must name
one, or the API answers 400. Reading stock is open to every role in the
business. Writing variants, locations and movements needs admin, developer or
supervisor.

The Inventario page records only `receive` and `adjust`. Orders reserve, release
and ship on their own; [Orders](#orders) says when.

### Importing a catalog

The Catálogo page's «Importar desde Excel» reads an xlsx, xls or CSV file with
one row per variant, up to 500 rows and 2 MB. The first row names the columns.
Producto and Precio are required; Categoría, SKU, Costo, Stock, Marca, Modelo,
Descripción and Variante are optional, and the headers in
`apps/backend/src/domains/catalog/import.ts` list the other spellings each one
accepts. Columns such as Talla, Color, Medida or Presentación are joined into
the variant name, "M / Rojo". Money may be written 49.90, 49,90 or S/ 1,299.00.
The dialog's template is a CSV with the columns for the business's kind.

| Endpoint                           | Does                                                           |
| ---------------------------------- | -------------------------------------------------------------- |
| `POST /api/catalog/import/preview` | Multipart `file`; what each row would do, its errors, and more |
| `POST /api/catalog/import`         | Multipart `file` and `location_id?`; writes the file (201)     |

A row whose SKU exists updates that variant's price, and its cost when the row
gives one. A row without a SKU updates the variant of the same product and name,
so importing a file twice changes nothing. Any other row is a new variant. Stock
is only set on new variants, as a `receive` movement; an existing variant's
stock moves through Inventario. The whole file is one `batch()`: a row with an
error answers 400 with every error and writes nothing. With stock and several
locations, the import must name `location_id`; the preview lists the locations
when it must. Importing needs admin, developer or supervisor.

## Orders

An order belongs to a customer, a business-scoped record keyed by phone. Its
lines name a variant, or are free lines with a name, SKU and price but no stock.
Numbers start at 1001 in each business. Amounts are integer cents.

The statuses and their moves are `ORDER_TRANSITIONS` in
[`packages/types/src/orders.ts`](../packages/types/src/orders.ts):

```text
pending ─▶ confirmed ─▶ packed ─▶ shipped ─▶ delivered
   │           │           └──────────────────▲  (pickup)
   └───────────┴───────────┴──▶ cancelled
```

Stock follows the status. Creating an order reserves its variant lines.
`shipped`, or `delivered` straight from `packed` for a pickup, ships them.
Cancelling before `shipped` releases them. A move that short stock or the
transition table forbids answers 409 and writes nothing.

A payment is recorded as `pending` and counts toward the balance only once
confirmed. A shipment is optional: an order with a delivery zone carries the
zone's fee and an address; an order without one is a pickup. Who may do what is
in [Tenancy](./tenancy.md).

| Endpoint                                                                      | Does                                                     |
| ----------------------------------------------------------------------------- | -------------------------------------------------------- |
| `GET /api/orders[?queue=&status=&search=&startDate=&endDate=&limit=&offset=]` | One page of summaries, and the `total` that match        |
| `GET /api/orders/shipments?status=`                                           | Shipments of the orders in those statuses                |
| `GET /api/orders/metrics`                                                     | Count per status, outstanding and delivered cents        |
| `GET /api/orders/:id`                                                         | Customer, lines, payments, shipment                      |
| `POST /api/orders`                                                            | Create from a customer id or `{phone, name}`, with lines |
| `POST /api/orders/:id/transition`                                             | Move to `{status}`                                       |
| `POST /api/orders/:id/payments`                                               | Record a payment                                         |
| `POST /api/orders/:id/payments/:paymentId/confirm`                            | Confirm it; `/reject` rejects it                         |
| `PATCH /api/orders/:id/shipment`                                              | Change the address, carrier or tracking                  |
| `/api/customers[?search=&limit=&offset=]`                                     | One page and its `total`; create, update and delete      |
| `/api/delivery-zones`, `/api/payment-methods`                                 | List, create, update and delete                          |
| `/api/promotions`                                                             | List, create, update and delete                          |

The Pedidos page sorts orders into queues by what they wait for (`queue`): to
confirm, to dispatch or to collect. It also searches them. Reportes exports them
by date. One order's page shows its lines, shipment and payments, and offers the
next moves the caller's role allows.

### Promotions

A promotion is a percentage, a pack price or a "take 3, pay 2", over some
products or the whole catalog, between two Lima dates that may be open.
[`discounts`](../packages/types/src/promotions.ts) works out what the running
ones take off, and the API, the assistant's quote and the new order page all
call it, so they agree.

A line uses one promotion: its best percentage, unless one by quantity saves
more. A price typed by hand takes none. The order line keeps the discount and
the promotion's name, so ending or deleting a promotion changes no order.
Shopify gets the sum as one discount code, `PROMOCION`.

### Product photos

A product holds up to 10 photos in order, and the first is its cover. The
product list returns the cover as `cover_url`, and the Productos grid shows it
next to the name. The product editor's Fotos section uploads, deletes and picks
the cover.

| Endpoint                                     | Does                                                         |
| -------------------------------------------- | ------------------------------------------------------------ |
| `GET /api/catalog/products/:id/images`       | The photos in order, each with its public `url`              |
| `POST /api/catalog/products/:id/images`      | Upload the multipart field `image`; it goes last             |
| `PUT /api/catalog/products/:id/images/order` | `{ids}` naming every photo once; the first becomes the cover |
| `DELETE /api/catalog/images/:id`             | Delete the photo, its asset row and its file                 |

An upload is fit inside 1024 × 1024 and stored as JPEG, and is served without a
session at `/media/...` because Meta fetches it with no credentials. Over 10 MB
answers 413, an eleventh photo 409, and a file the Images binding cannot
read 400. There is no upload from a URL, so the server never fetches an address
a user chose. Writing needs admin, developer or supervisor.

## Onboarding a business

`/dashboard/negocios` is the platform operator's business page: the tenant list,
whose rows open `/dashboard/<tenant id>`, and a "Crear negocio" dialog that
posts `POST /api/tenants` with a name and opens the new business. People join a
business by invitation from its Equipo page
(`/dashboard/<tenant id>/admin/users`): `POST /api/admin/invitations` with
`{ email, role }` answers a link the admin copies and sends. The link opens
`/invitacion/<token>`. A business owner who is not VendeYa staff starts at
`/registro`, which opens the business and logs them in as its admin. Each user's
own profile, password and API tokens are on the Cuenta page of a business they
belong to (`/dashboard/<tenant id>/cuenta`), and so is the "Avisos en este
dispositivo" switch that subscribes the browser to Web Push alerts.

While a business is unfinished, its home page shows admins a setup checklist
(`lib/components/home/setup-checklist.svelte`) that the server load fills from
`GET /api/admin/setup-status`. Its steps run in the order a new business takes
them: an active product with an active variant, units of such a variant that are
not reserved, an active payment method, one conversation in the simulator, and a
WhatsApp number with its token and app secret. The first pending step carries
the primary action. The checklist hides once every step is done. A team and the
Cálidda login are optional: the footer points to them, but they do not hold the
checklist open. The owner who signed up is already a member.
