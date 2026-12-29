# Tender IQ AutoBid & Quotations module

This is a Vite + React + JavaScript + Tailwind module preview for an **AutoBid & Quotations** button inside the existing Tender IQ navigation. It is not a replacement for the live Tender IQ application.

## Preview locally

Requires Node.js 20.19+.

```powershell
cd tenderiq-autobid
npm install
npm run dev
```

Open the Vite URL shown in the terminal. The preview starts on a small Tender IQ host screen. Click **AutoBid & Quotations** in the left navigation to open the module.

## Add the button to Tender IQ

Copy `src/components/AutoBidButton.jsx`, `src/components/AutoBidModule.jsx`, `src/data.js`, and the module styles into the existing application. If Tender IQ uses React Router, add the navigation entry and route like this:

```jsx
import AutoBidButton from './components/AutoBidButton.jsx';
import AutoBidModule from './components/AutoBidModule.jsx';
import { createAutoBidApiClient } from './apiClient.js';

const autoBidApi = createAutoBidApiClient();

// In the existing Tender IQ navigation:
<AutoBidButton
  active={location.pathname.startsWith('/autobid')}
  onClick={() => navigate('/autobid')}
/>

// In the existing route list:
<Route path="/autobid" element={<AutoBidModule apiClient={autoBidApi} onBack={() => navigate(-1)} />} />
```

Adapt the route and style imports to Tender IQ's existing app. `apiClient` loads matched tenders, offers and policy from the module API; the host must first connect the existing Tender IQ session middleware. The module also accepts `matchedTenders` and `marketOffers` props for an existing data layer. The demo host in `src/App.jsx` only shows where the new button can appear.

## API and database scaffold

The Express API is intentionally fail-closed until Tender IQ's existing authentication middleware adds `req.user.organizationId`.

1. Create a PostgreSQL database, then copy `.env.example` to `.env` and set `DATABASE_URL`.
2. Apply the schema with `npm run db:migrate`.
3. Start the API with `npm run api`.
4. Start the Vite preview separately with `npm run dev`.

API routes in this scaffold:

- `GET /api/health`
- `GET /api/tenders`
- `GET /api/offers`
- `GET /api/price-sources`
- `GET /api/portal-connectors`
- `GET /api/quotes`
- `GET /api/policy` and `PUT /api/policy`
- `GET /api/submissions`
- `POST /api/tenders/:tenderId/quotes`
- `POST /api/tenders/:tenderId/prepare-bid`

## Integration work still needed

- Hook the module into Tender IQ's real session, roles, organization IDs, database and tender matching events.
- Add authorized retailer feeds, seller catalogs, CSV ingestion and supplier quote confirmation. Do not place API credentials in the browser.
- Add a trusted USD/ZiG rate source and landed-cost calculation rules. Delivery and other-cost values must be allocated per tender line, or the price service must allocate each supplier's order-level delivery cost before the quotation is calculated.
- Implement company-document checks and supplier delivery confirmation.
- Confirm the supported submission method for each tender portal, then build the connector and store the submission receipt. This scaffold does not submit bids.

The Kariba RFQ and public listing examples in the preview are demo/reference data. They are marked unverified, excluded from quote totals and must not be used to submit a real bid.
