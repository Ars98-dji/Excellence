# L'Excellence — Restaurant: table booking, ordering & delivery

**🇬🇧 English · [🇫🇷 Français](#-français)**

A full-stack website for a restaurant in Cotonou: online table booking with a deposit,
delivery and pickup ordering with live tracking, payments by **Mobile Money (FedaPay)** and **PayPal**,
and a back office with a kitchen board.

> Demo project by **[Arsène Djivoedo](https://arsene-djivoedo.vercel.app)**. The restaurant, dishes and orders are fictional.
> Back-office login: `demo@lexcellence-restaurant.com` / `demo2026` (data resets every 24 h).

## Features

**For guests**
- Bilingual menu (French / English) with dietary labels, sold-out and dine-in-only dishes
- Basket kept in the browser; names, prices and availability always re-read from the live menu
- Delivery (6 areas with their own fee, minimum order and lead time) or pickup, ASAP or scheduled slot
- **Table booking** with live availability per 30-minute slot, deposit per guest, add-to-calendar (.ics)
- **Payments**: MTN MoMo / Moov Money / cards through FedaPay (XOF), PayPal (charged in EUR at the fixed CFA peg), or cash
- Order tracking page that updates itself (received → in the kitchen → on its way → delivered)
- Retry after a declined or abandoned payment

**For the team**
- Overview: sales today, average ticket, covers booked, 14-day sales chart, best sellers
- **Kitchen board** refreshed every 15 s, with flows that differ for delivery and pickup
- Bookings by day: seat, no-show, table number, lunch / dinner covers
- Menu editor (bilingual, photo upload) and one-tap "sold out" toggles during service
- Roles: staff run service; only the manager edits the menu and delivery areas

## How it is built

| Layer | Choice |
|---|---|
| Backend | **Laravel 12** (PHP 8.2+), MySQL / MariaDB |
| Front end | **React 18 + TypeScript**, Vite, Tailwind CSS 4, TanStack Query, i18next |
| Payments | FedaPay REST API, PayPal Orders v2, behind one `PaymentGateway` interface |

**Design decisions**
- **Prices are never trusted from the browser.** Orders are priced server-side from the database; dine-in-only or sold-out dishes are refused.
- **Payment status is always confirmed with the provider**, never read from the redirect URL. Free hosting blocks inbound webhooks, so the status is checked when the customer returns and again whenever the tracking page is opened. Settling is idempotent and row-locked.
- **No double booking.** Seats are computed as the *peak occupancy* over the 2-hour table duration; bookings are created under a lock. Unpaid bookings hold their seats for 30 minutes, then expire.
- **Demo mode without keys.** With no FedaPay / PayPal keys, a clearly labelled simulated checkout replaces the provider page, so the whole flow can be tried safely. Adding keys switches to the real providers: no code change.
- Tracking links use random codes (`C-7KQ2M9XA`), not ids, and never expose the customer's phone number.

## Run locally

```bash
composer install && npm install
cp .env.example .env && php artisan key:generate
touch database/database.sqlite && php artisan migrate --seed
npm run build && php artisan serve
```

```bash
php artisan test     # 29 feature tests: ordering, pricing, booking capacity, FedaPay & PayPal (HTTP faked), roles
npm run typecheck
```

Deployment on free shared hosting (InfinityFree): **[DEPLOYMENT.md](DEPLOYMENT.md)**.

---

## 🇫🇷 Français

Site complet pour un restaurant de Cotonou :
- **réservation de table** avec acompte et disponibilités en direct ;
- **commande en livraison ou à emporter** avec suivi en temps réel ;
- **paiement Mobile Money (FedaPay)**, **PayPal** ou espèces ;
- **back-office** avec tableau cuisine, réservations du jour, carte et zones de livraison.

Points techniques : prix toujours recalculés côté serveur, statut de paiement vérifié auprès du fournisseur, calcul des places sans surréservation, mode démo sans clés de paiement, 29 tests automatisés.

Compte du back-office : `demo@lexcellence-restaurant.com` / `demo2026`.
