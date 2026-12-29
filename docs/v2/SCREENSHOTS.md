# V2 Screenshot Notes

## Бодитоор авсан After зургууд

- `after/login-1440.png` — Login page 1440px.
- `after/customer-dashboard-1440.png` — Individual customer dashboard live API values.
- `after/request-wizard-1440.png` — Support request form 1440px.
- `after/request-wizard-375.png` — Support request mobile 375px.
- `after/repair-tracking-375.png` — Customer repair tracking 375px.
- `after/technician-board-1440.png` — Technician board live API jobs 1440px.
- `after/inventory-1440.png` — Inventory page live SQLite parts 1440px.
- `after/manager-dashboard-1440.png` — Manager live report data 1440px.
- `after/manager-dashboard-375.png` — Manager report mobile 375px.
- `after/knowledge-base-375.png` — Knowledge base 375px.

## Before зургууд

Before folder-д V1 screenshot автоматаар хуулж хадгалаагүй. Ижил data/viewport-тай before screenshot байхгүй тул before/after дүрсийг мэдэгдэлгүй зохиож тааварласан гэж бүү баримтжа.

## Дахин screenshot авах заавар

1. Backend: `npm --prefix server run dev`
2. Frontend: `npm --prefix client run dev`
3. Browser: `http://localhost:5173/login`
4. Role credentials-аар нэвтрэнэ:
   - Customer: `customer@dern.test`
   - Technician: `technician@dern.test`
   - Inventory: `inventory@dern.test`
   - Manager: `manager@dern.test`
5. Viewport: Desktop 1440×900, Tablet 768×900, Mobile 375×812.
6. Developer Tools → Network → Fetch/XHR-д API хүсэлт, status шалгана.
7. Screenshot нэрийг `page-role-width.png` форматтай хадгална.

Зөвшилзөл/after screenshot дээр зөвхөн бодит logged-in role, live API data, одоогийн огноог харуулна.
