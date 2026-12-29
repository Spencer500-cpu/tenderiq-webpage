# TenderIQ landing page

A responsive React and Tailwind CSS landing page for TenderIQ.

The page includes a product overview, an illustrative PRAZ email digest, proposed subscription plans with a savings calculator, and Enterprise information. Sample opportunities are not live listings. Visitors can contact TenderIQ at `info@tenderiq.co.zw` or via WhatsApp for PRAZ verification assistance; request links prompt for the person's or company's name. Visitors can share the site through either channel. A mobile action bar keeps Register and WhatsApp links accessible on small screens. The TenderIQ brand logo is served from `public/tenderiq-logo.jpeg`.

## Run locally

```sh
npm install
npm run dev
```

The Register links point to the existing TenderIQ login route. Subscription prices are marked as proposed and subject to review before public launch.
## AutoBid & Quotation module scaffold

A separate Vite, React, JavaScript and Tailwind scaffold is available in [`autobid-module/`](autobid-module/). To run its preview:

```powershell
cd autobid-module
npm install
npm run dev
```

The module is not connected to Tender IQ's authenticated tender dashboard, live supplier feeds or tender submission portal yet. Those integrations require the dashboard source and service credentials.

When this branch is deployed, click **AutoBid preview** on the landing page or open `/?view=autobid` to view the demo module.
