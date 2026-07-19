# Antigravity Persistent Project Memory & Customization Rules

This directory and file serve as the official workspace memory card and guidelines for **MELLAH POS**. Any future Antigravity session MUST read this file upon startup to synchronize context, code standards, and project goals.

---

## 1. Project Overview & Architecture
* **Name**: MELLAH POS (High-End Fashion Boutique POS)
* **Design Philosophy**: Light-mode only, minimalist macOS/Stripe dashboard inspired aesthetics, hairline borders, Outfit/Inter typography, clean gradients.
* **Tech Stack**:
  * **Frontend**: React (TypeScript), Vite, Vanilla CSS + Tailwind CSS.
  * **Backend / Desktop Host**: Electron.
  * **Database**: SQLite (managed via `better-sqlite3` in the Electron main process).
  * **IPC Preload**: Handled in `electron/preload.ts` and registered in `window.electronAPI`.

---

## 2. Code Locations
* **POS Checkout Page**: `src/pages/POS.tsx` (handles auto-scanning, cart, payments, training mode, loyalty redemption, QR code invoice).
* **Product Catalog Page**: `src/pages/Products.tsx` (handles list view, season/category filters, visual size templates, preset/custom colors, Matrix Inventory Grid, and thermal label barcode printing).
* **Database Schema**: `electron/database/schema.ts`
* **Database Migration & Seeding**: `electron/database/db.ts`
* **IPC Handlers (Backend)**: `electron/main.ts`
* **Type Definitions**: `src/types/index.ts`

---

## 3. Implemented Premium Features (As of July 2026)
1. **Matrix Inventory Grid (شبكة القياسات والألوان)**: Dynamic color-rows & size-columns input grid for rapid stock entry.
2. **Thermal Barcode Label Printing**: Visual preview and native printing for 50x30mm thermal stickers with custom vector `BarcodeSVG` rendered offline.
3. **Customer Loyalty Points (نظام نقاط الولاء)**: 1 point earned per 100 DA spent, points redeemable for a 1 point = 1 DA discount at checkout.
4. **Digital QR Code Invoicing**: Offline base64 QR code invoice representing a digital receipt link displayed inside checkout confirmation.
5. **Cashier Training Mode (وضع المحاكاة)**: Toggle training switch that displays a warning banner and skips database writes during mock checkout sessions.

---

## 4. Current Milestone: The World-Class POS Upgrade
The project is prepared for the next phase of elite features, outlined in `implementation_plan.md`:
* **Shift Management (إدارة الورديات)**: Track cash drawer starting balance, transaction totals, and expected vs. actual reconciliation.
* **Split Billing (تقسيم الدفع)**: Multi-method checkouts (e.g. paying cash + card + debt).
* **Customer CRM Sizing Profiles**: Saving customer shirt, pants, and shoe size preferences directly into their CRM record.
* **Dual Currency Display**: Instant toggle between DZD and EUR/USD based on manually set exchange rates.

---

## 5. Developer Rules
1. **Strictly Light Mode Only**: Do not introduce dark mode components or styles.
2. **Preserve Comments**: Do not delete existing system comments or code explanations.
3. **No External Network Dependencies**: Keep packages like QR and Barcode generators purely offline-compatible.
4. **Database Safety**: Never drop tables. Use `ALTER TABLE` migrations wrapped in try-catch blocks in `db.ts` to add columns.
