# Dashboard design

This page owns the visual rules of the dashboard and the public pages.
[The dashboard](./dashboard.md) covers routes and data.

Controls, tables, dialogs, the page frame and the marketing blocks come from the
kit, [`@risinghq/ui`](https://ui.rising.sh). VendeYa sets only what makes them
its own. It is a tool people run a business on, so it looks like one: white and
light grey surfaces, near-black text and buttons, thin lines and small corners.
Colour belongs to faces, pictures and the state of a thing. Cobalt marks a link,
the focus and a selection, and nothing else.

## Where a style lives

| File                                                                  | Holds                                                                  |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| [`lib/styles/brand.css`](../apps/frontend/src/lib/styles/brand.css)   | VendeYa's values for the kit's tokens: accent, fonts, the page's frame |
| [`lib/styles/global.css`](../apps/frontend/src/lib/styles/global.css) | The kit's theme, the fonts and the reset of plain elements             |
| The `<style>` block of a component                                    | That component's own layout                                            |

A page has no stylesheet of its own. When a kit part looks wrong, fix the kit:
do not restyle its `ui-` classes from a page.

A component's styles are outside the cascade layers, so they win over the kit.
Put a default that the kit may override inside `@layer base`.

## Theme

The theme follows the system. The kit's colours are `light-dark()` pairs, so no
class or toggle exists. Check a change in both themes.

## Tokens

Write the kit's tokens, never a raw colour or size. The ones used most:

| Token                                         | Use                                                     |
| --------------------------------------------- | ------------------------------------------------------- |
| `--surface`, `--surface-sunken`               | The page's sheet; an inset area                         |
| `--surface-hover`, `--surface-active`         | A hovered row; the selected one                         |
| `--fg`, `--fg-muted`                          | Primary text; labels and metadata                       |
| `--fg-subtle`                                 | Icons and separators. Too faint for text a reader needs |
| `--border`, `--border-strong`                 | Dividers; control outlines                              |
| `--primary`                                   | The main action's button: ink, not the accent           |
| `--accent`, `--accent-soft`, `--accent-fill`  | Links, the focus and a selection                        |
| `--danger`, `--danger-soft`                   | An error or a destructive action                        |
| `--space-1` to `--space-24`                   | Gaps and padding                                        |
| `--radius-sm`, `--radius-md`, `--radius-card` | Controls, panels and cards                              |

`<html>` carries `data-context="app"`, which gives the dense sizes of the
dashboard. The public pages wrap themselves in `data-context="site"`, which
gives the larger ones.

### Type

Geist is for everything, the logo included. A title is large and medium in
weight, never heavy; only a large one has tight letter spacing, since small
words run together with it. Geist Mono is for identifiers a person copies or
compares: ids, emails, phone numbers and JSON. Money, counts and dates are sans
with `tabular-nums`, and money aligns to the end of its column. Text is sentence
case. Do not uppercase labels.

## Layout

The dashboard layout draws the sidebar at 48rem and up. Below that it draws a
tab bar at the bottom. Every page renders inside
[`Page`](../apps/frontend/src/lib/components/shared/page.svelte), which puts the
page's name and its one main action in the top bar. The name is the `h1`, so
headings inside the page start at `h2`. `icon` is the same icon the menu shows
for that page.

A `list` page gives its table `variant="flush"` and puts the page's views in the
table's `views`. A view that is not a table goes in `ViewPanel`, so the bar
stays where it was.

| `width`  | Use                                                       |
| -------- | --------------------------------------------------------- |
| `wide`   | A list or a report. The default                           |
| `narrow` | A single column: a form, a record, the account            |
| `fill`   | A pane that scrolls inside itself, such as a conversation |
| `list`   | A table that fills the page, with its views in one bar    |

A page never sets its own maximum width or page padding. No page scrolls
sideways at 320 px, and a control is at least 44 px tall on a touch screen. A
table becomes a list of two-line rows when its container is narrow.

Sign-up, login, invitations and payment links use
[`Entrance`](../apps/frontend/src/lib/components/shared/entrance.svelte).
Sign-up fills its `aside` with what happens once the account exists.

## The public pages

The help guides (`/ayuda`) are data in
[`lib/help/guides.ts`](../apps/frontend/src/lib/help/guides.ts); see
[Dashboard](./dashboard.md#the-help-guides). The public pages render inside
[`Site`](../apps/frontend/src/lib/components/marketing/site.svelte), and the
product is their only decoration. They are built from a few parts in
[`lib/components/marketing/`](../apps/frontend/src/lib/components/marketing/):

| Part          | Use                                                                            |
| ------------- | ------------------------------------------------------------------------------ |
| `LiveChat`    | A chat with the real assistant over a sample catalog, through `POST /api/demo` |
| `Hero`        | The promise, beside a `LiveChat` and the owner's phone                         |
| `OwnerPhone`  | The alert a new order sends, then the order it opens                           |
| `ShopAlert`   | The same alert on the page, beside the other chats                             |
| `OwnProduct`  | The visitor types a product and a `LiveChat` offers it as they type            |
| `TryCatalog`  | A `LiveChat` with a catalog the visitor edits, for each type of shop           |
| `ShopPoints`  | What matters in one trade, each with the bit of chat where it happens          |
| `NightSale`   | One sale told from the first message to the parcel                             |
| `MissedSales` | What unanswered chats cost, from the shop's own numbers                        |
| `ShopList`    | A photo of each type of shop that links to its page                            |
| `Abilities`   | What the assistant does, each shown with a piece of the product                |
| `PanelDemo`   | The dashboard's own parts over a sample shop, with the visitor's sale in them  |
| `PlanPrices`  | The plans in one line. Names and prices come from `lib/marketing/plans`        |
| `Closing`     | The last invitation, on ink                                                    |

The assistant is the strongest argument, so every page that sells lets the
visitor buy from it. When the demo is busy, `LiveChat` answers the suggested
questions from `sample-answer` and says so. An order ends with a test payment
that moves no money, and the shop's side then shows it as paid.

The photos in `static/landing/photos/` are generated. They show products and a
shop, and no page presents a person in them as a customer.

Show the product instead of describing it, and never invent a customer, a count
or a quote. A page shows the dashboard with its real parts, such as `OrderTable`
and `MessageThread`, never with a picture. Their data is in
`lib/marketing/sample-shop`.

## Shared parts

A person is the kit's `Person`: a face, or initials on a tint that is always the
same for that name. A product or a business is the same part with
`shape="square"`.

Look in the kit first, then in
[`lib/components/shared/`](../apps/frontend/src/lib/components/shared/).

| Part                               | Use                                                           |
| ---------------------------------- | ------------------------------------------------------------- |
| `QueueTabs`                        | The work queues above a list, with their counts               |
| `ViewPanel`                        | A view of a `list` page that is not a table                   |
| `NavIcon`                          | A page's icon, the same in the menu and on the page           |
| `OrderStatus`                      | The state of an order: a shape and a word, never colour alone |
| `Brand`                            | The logo: the check mark in its tile, and the name            |
| `Record`, `RecordSection`, `Facts` | The page of one order, customer or member                     |
| `ListDetail`                       | A list beside the item that is open; one at a time on a phone |
| `SettingRows`, `SettingRow`        | Settings: what it is on the left, the control on the right    |
| `ConfirmDialog`                    | A confirm before an action that cannot be undone              |
| `SearchPick`                       | Find a record by typing and pick it                           |
| `CopyLine`                         | A value to copy, such as a link or an address                 |
| [`Icon`][icon]                     | The app's icons. The parent sets the size                     |

[icon]: ../apps/frontend/src/lib/components/ui/icon.svelte

## States

- A list says which it is: empty, with the next step, or without matches for the
  search.
- A request that failed says so and offers another try. It never shows as an
  empty list.
- A button that waits stays enabled for assistive technology and shows that it
  is busy. Use the kit's `pending`.
- A form shows an error beside its field. A toast reports what happened after
  the form closed.

Write UI text in Spanish, for the staff who use it, and name the next step
rather than the system state.
