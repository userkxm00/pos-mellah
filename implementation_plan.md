# Implementation Plan - World-Class Elite POS Upgrade

We propose upgrading **MELLAH POS** to a world-class, premium retail POS operating system inspired by leading international platforms (like Shopify POS, Square, and Lightspeed), tailored for luxury fashion boutiques.

---

## User Review Required

Please review the proposed elite modules below. You can choose to implement all of them or select specific ones:

> [!IMPORTANT]
> **Key Upgrade Modules Proposed:**
> 1. **Shift Management & Cash Drawer Reconciliation (إدارة الورديات والدرج اليومي)**
> 2. **Multi-Payment Method & Split Billing (تقسيم الدفع وتعدد وسائل السداد)**
> 3. **Premium Customer CRM & Size Profiles (الملف التفصيلي للزبائن وقياساتهم)**
> 4. **Visual Analytics Dashboard & Performance Charts (الإحصائيات والرسوم البيانية التفاعلية)**
> 5. **Dual Currency Mode (DZD / EUR / USD) (الدفع والتسعير متعدد العملات)**

---

## Proposed Technical Implementation Details

### 1. Shift & Cash Drawer Management (`shifts` Table)
Allows cashiers to open their day with a starting balance, track cash transactions, and reconcile their drawer at the end of the shift (expected vs. actual cash).

#### [NEW] [schema.ts](file:///c:/Users/user0/Desktop/POS%20MELLAH/electron/database/schema.ts)
Add a `shifts` table:
```sql
CREATE TABLE IF NOT EXISTS shifts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  opened_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  closed_at DATETIME,
  starting_cash REAL NOT NULL,
  expected_cash REAL DEFAULT 0,
  actual_cash REAL,
  difference REAL,
  status TEXT DEFAULT 'open', -- 'open' or 'closed'
  notes TEXT
);
```

#### [MODIFY] [POS.tsx](file:///c:/Users/user0/Desktop/POS%20MELLAH/src/pages/POS.tsx)
* Prevent sales unless a shift is active.
* Add an elegant **"Register Control"** modal to Open/Close shifts with cash audits.

---

### 2. Multi-Payment & Split Billing
Let customers pay using multiple payment methods on a single invoice (e.g., 2000 DA cash + 5000 DA BaridiMob, or part on Debt).

#### [MODIFY] [cart.store.ts](file:///c:/Users/user0/Desktop/POS%20MELLAH/src/store/cart.store.ts)
Modify state to support `paymentSplit: { cash: number, card: number, mobile_money: number, debt: number }`.

#### [MODIFY] [POS.tsx](file:///c:/Users/user0/Desktop/POS%20MELLAH/src/pages/POS.tsx)
Build a premium checkout pane where cashier can split values dynamically.

---

### 3. Sizing Profiles & Client CRM Dashboard
In premium boutiques, remembering client fit is essential. We will expand the customer selection to display sizing history and personalized fit preferences directly in the checkout sidebar.

#### [MODIFY] [schema.ts](file:///c:/Users/user0/Desktop/POS%20MELLAH/electron/database/schema.ts)
Add columns to `customers`:
```sql
ALTER TABLE customers ADD COLUMN sizing_shirt TEXT;
ALTER TABLE customers ADD COLUMN sizing_pants TEXT;
ALTER TABLE customers ADD COLUMN sizing_shoes TEXT;
ALTER TABLE customers ADD COLUMN preferred_colors TEXT;
```

---

### 4. Interactive SVG Analytics & Trends
Add a dedicated "Analytics" view inside MELLAH POS using sleek, custom CSS/SVG-based interactive charts (for peak checkout hours, top sizes sold, and gross margins).

---

### 5. Multi-Currency Display (DZD / EUR Exchange)
For premium boutiques dealing with imported European/Turkish fashion, allow switching the store pricing display between DZD and EUR/USD dynamically based on a custom exchange rate.

---

## Verification Plan

### Automated Build Verification
* Run `npm run build` to verify Electron bundles.

### Manual Verification
* Test opening and closing shifts.
* Verify split-payment math on checkout.
