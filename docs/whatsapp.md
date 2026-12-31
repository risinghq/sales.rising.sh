# Connecting WhatsApp

A business connects its own WhatsApp number from the panel, in a window Meta
opens. Each number becomes a channel account on the tenant (see
[Tenancy](./tenancy.md#channel-accounts)).

## From the panel

You need an admin of the business in VendeYa, and the Facebook account that
manages the business.

| The number                                | What happens to it                                                                    |
| ----------------------------------------- | ------------------------------------------------------------------------------------- |
| Already used in the WhatsApp Business app | stays on the phone with its chats. A reply from the phone hands the conversation over |
| New, with no WhatsApp account             | lives in VendeYa only. It needs one SMS or call to verify it                          |
| Used in the personal WhatsApp app         | has to move to the WhatsApp Business app first                                        |

1. Open Administración > Números and choose "Conectar WhatsApp".
2. Choose "Continuar con Meta" and sign in to Facebook.
3. Choose the business and the number. For a number on a phone, scan the code
   Meta shows with the WhatsApp Business app.
4. Meta returns to Números. One shared number is active at once. When several
   were shared, activate the ones the assistant should answer on.
5. Add a card in WhatsApp Manager. Without one, Meta stops delivering replies
   after the free ones of the month.

When it stops halfway, the panel says why:

| The panel says                     | What to do                                                                        |
| ---------------------------------- | --------------------------------------------------------------------------------- |
| El permiso de Meta venció          | start again; the permission lasts five minutes                                    |
| No elegiste ningún número          | start again and pick a number in the window                                       |
| Ese número ya está en otro negocio | the number is on another tenant; use another, or release it there                 |
| El número tiene un PIN propio      | turn off two-step verification in WhatsApp Manager, then press Activar            |
| Meta no aceptó la conexión         | the backend log "Meta refused to activate a number" has the reason; press Activar |

## How the connection works

The window is Meta's Embedded Signup, opened as a full page rather than with
Meta's script. The code is
[`adapters/meta/signup.ts`](../apps/backend/src/adapters/meta/signup.ts), the
Graph calls, and
[`domains/channels/signup.ts`](../apps/backend/src/domains/channels/signup.ts),
what they mean here.

1. `/dashboard/<tenant id>/admin/channels/conectar/meta` asks the backend for
   the window's address, keeps the tenant and a random state in a cookie for 30
   minutes, and redirects.
2. Meta returns to `/conectar/whatsapp`, one address for every tenant. The state
   has to match the cookie, which is read once.
3. The backend trades the code for a token, reads which numbers the business
   shared, and stores each as a `pending` account whose `connection` is
   `signup`. A number another tenant holds is left alone.
4. Activating a number points its WhatsApp account at `/api/webhook`, registers
   the number with the Cloud API unless it is on a phone or already registered,
   and only then sets it `active`.

The webhook address is set per WhatsApp account (`override_callback_uri`), so
the Meta app can serve other products too. A number's registration PIN is
derived from `SECRETS_KEY` and its id, so nothing extra is stored.

### The platform's Meta app

Every business connects through one Meta app, approved for
`whatsapp_business_messaging` and `whatsapp_business_management`. Set
`META_APP_ID`, `META_SIGNUP_CONFIG_ID` (a Facebook Login for Business
configuration of the WhatsApp Embedded Signup kind) and the secret
`META_APP_SECRET`. In the app's Facebook Login for Business settings, list
`https://sales.rising.sh/conectar/whatsapp` as a valid OAuth redirect URI, and
subscribe the `whatsapp_business_account` object to `messages` and
`smb_message_echoes`. Without the three settings the panel says the window
cannot be opened, and numbers are registered by hand.

### A reply from the phone

Meta reports a message sent from the WhatsApp Business app as
`smb_message_echoes`. It joins the conversation, cancels the answer the
assistant had pending, and hands the conversation over with the reason
`owner_replied`. A reaction or a sticker changes nothing.

## By hand

A platform operator can also register a number of a Meta app the business owns.
It takes four values from Meta and one registration call:

| Value                        | From Meta                                | Stored as                          |
| ---------------------------- | ---------------------------------------- | ---------------------------------- |
| Phone number id              | the number's id in the WhatsApp settings | `channel_accounts.phone_number_id` |
| WhatsApp Business Account id | the account the number belongs to        | `channel_accounts.waba_id`         |
| Permanent access token       | a system user's token                    | encrypted in `channel_secrets`     |
| App secret                   | the Meta app's basic settings            | encrypted in `channel_secrets`     |

The phone number id is not the phone number.

### Meta's side

These steps happen in Meta's consoles. This repository cannot check them, and
Meta changes them without notice. Meta's guide is at
<https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started>.

1. At <https://developers.facebook.com/apps>, create an app and add the use case
   "Connect with customers through WhatsApp".
2. In the app's WhatsApp settings, open "Manage phone numbers", add the business
   number and verify it. Note its phone number id and the WhatsApp Business
   Account id.
3. In Business Manager, <https://business.facebook.com/settings>, open Users >
   System users and create a system user with the admin role.
4. Assign the system user two assets, the app and the WhatsApp number, with full
   control of each.
5. On the system user, generate a token for the app, with no expiry and the
   WhatsApp permissions (`whatsapp_business_messaging`,
   `whatsapp_business_manage_events`). This is the permanent access token.
6. Copy the app secret from the app's basic settings.
7. Configure the webhook, as described below, once the channel account exists.

The backend calls one Graph endpoint with the token,
`POST https://graph.facebook.com/<version>/<phone number id>/messages`, to send
replies and mark messages read
([`cloud-api.ts`](../apps/backend/src/adapters/whatsapp/cloud-api.ts)). The
version is `GRAPH_API_VERSION`, `v26.0` when unset. A value that does not look
like `v26.0` makes every send throw. `GRAPH_API_BASE_URL` replaces
`https://graph.facebook.com`, for a proxy or a fake server. Every Graph URL is
built by `graphUrl` in [`config/graph.ts`](../apps/backend/src/config/graph.ts).

### Registering the number

A platform operator registers the number from the command line, with no deploy.
The command reads the access token and the app secret from hidden prompts:

```sh
SECRETS_KEY=<the deployed key> bun run account channel create --tenant <tenant id> \
  --phone-number-id <phone number id> --waba-id <whatsapp business account id> \
  --display-phone-number "+51 999 999 999" --label Ventas --remote
```

[Operations](./operations.md#accounts) explains the key and the other forms. The
system generates the number's webhook verify token when the account is created;
the business's Números page (`/dashboard/<tenant id>/admin/channels`) shows it
with the webhook URL.

A platform operator can also register the number on that page, or through the
API, naming the business in `X-Tenant-Id`. `SECRETS_KEY` must be set on the
backend, or a request carrying a credential answers 503.

```sh
curl -X POST -b "session=<token>" -H "X-Tenant-Id: <tenant id>" \
  -H 'content-type: application/json' \
  -d '{
    "phoneNumberId": "<phone number id>",
    "wabaId": "<whatsapp business account id>",
    "displayPhoneNumber": "+51 999 999 999",
    "label": "Ventas",
    "accessToken": "<permanent access token>",
    "appSecret": "<app secret>"
  }' \
  https://sales.rising.sh/api/admin/channels
```

The answer is the account with its `verify_token` and `webhook_url`; the access
token and app secret never come back, only `has_access_token` and
`has_app_secret`. An account created with an access token is `active` at once. A
`phoneNumberId` another account holds answers 409. The routes are in
[`routes/admin/channels.ts`](../apps/backend/src/routes/admin/channels.ts).

To list the tenant's numbers, replace a token, or switch a number off:

```sh
curl -b "session=<token>" -H "X-Tenant-Id: <tenant id>" \
  https://sales.rising.sh/api/admin/channels
curl -X PATCH -b "session=<token>" -H "X-Tenant-Id: <tenant id>" \
  -H 'content-type: application/json' \
  -d '{"accessToken":"<new token>"}' https://sales.rising.sh/api/admin/channels/<id>
curl -X PATCH -b "session=<token>" -H "X-Tenant-Id: <tenant id>" \
  -H 'content-type: application/json' \
  -d '{"status":"disabled"}' https://sales.rising.sh/api/admin/channels/<id>
```

`status` accepts `active`, `pending` and `disabled`. An account with no access
token cannot be made `active`. When Meta refuses to activate a number connected
from the panel, the answer is 502 with the reason in `code`.

The local seed registers a `pending` placeholder number for the demo business,
with no Meta credentials
([`db/seeds/demo.ts`](../apps/backend/src/db/seeds/demo.ts)). A real number is
registered as above.

## The callback URL

In the app's WhatsApp configuration, set the callback URL to the public host
followed by `/api/webhook`:

```text
https://sales.rising.sh/api/webhook
```

The backend Worker's route on `/api/*` takes the request straight from Meta
([`routes/webhook.ts`](../apps/backend/src/routes/webhook.ts)).

Then subscribe the app to the number's `messages` webhook field. The backend
reads `messages` and `smb_message_echoes`, and ignores delivery statuses.

## The verification handshake

When the callback URL is saved, Meta sends a GET with `hub.mode=subscribe`, a
`hub.verify_token` and a `hub.challenge`. The backend answers the challenge if
the token matches the verify token of any channel account. Anything else
answers 403. The handshake carries no phone number id, so any stored verify
token passes it. Each business's Números page shows its numbers' tokens.

```sh
curl "https://sales.rising.sh/api/webhook?hub.mode=subscribe&hub.verify_token=<verify token>&hub.challenge=42"
```

prints `42`.

## The webhook signature

Meta signs every delivery with the app secret, in the header
`X-Hub-Signature-256: sha256=<hex HMAC-SHA256 of the raw body>`. The backend
reads the phone number ids the body names, finds each number's channel account,
and checks the signature against every named account's app secret before
processing anything. A number that is not registered, an account with no app
secret, a missing header or a mismatch all answer 401 and nothing is stored
([`routes/webhook.ts`](../apps/backend/src/routes/webhook.ts)). A delivery that
names numbers on several channel accounts must verify against each of them,
which in practice means the numbers belong to Meta apps that share the app
secret.

A signed test delivery with no messages:

```sh
body='{"entry":[]}'
sig=$(printf '%s' "$body" | openssl dgst -sha256 -hmac "$WHATSAPP_APP_SECRET" | sed 's/^.* //')
curl -X POST -H 'content-type: application/json' \
  -H "X-Hub-Signature-256: sha256=$sig" -d "$body" \
  https://sales.rising.sh/api/webhook
```

prints `{"results":[]}`. Each message of a real delivery adds one entry with its
`phoneNumberId` and its `status`
([Conversation](./conversation.md#the-webhook)).

## Body size

Meta documents webhook payloads of up to 3 MB. The backend refuses a body over 3
MiB with 413, before it checks the signature, and stops reading a chunked body
at the limit. A refused delivery is not stored.
