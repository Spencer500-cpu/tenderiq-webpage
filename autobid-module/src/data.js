export const demoTender = {
  id: '136384',
  reference: '6542',
  buyer: 'Municipality of Kariba',
  title: 'Supply and delivery of timber',
  category: 'Timber and Boards · Tools and Hardware',
  region: 'Mashonaland West',
  location: 'Kariba Central Stores, Kariba',
  closingAt: '2026-12-30T08:00:00+02:00',
  deliveryDays: 3,
  validityDays: 30,
  sourceUrl: 'https://egp.praz.org.zw/Indexes/viewLiveTenderDetails/136384',
  isDemo: true,
  items: [
    { id: 'line-1', number: 1, description: 'Shutter ply', spec: '19 mm × 2.44 m × 1.22 m', quantity: 6, unit: 'sheet' },
    { id: 'line-2', number: 2, description: 'Planks', spec: '38 × 76 mm; length and grade not stated', quantity: 11, unit: 'each' },
    { id: 'line-3', number: 3, description: 'Planks', spec: '114 × 38 mm; length and grade not stated', quantity: 8, unit: 'each' },
    { id: 'line-4', number: 4, description: 'Wire nails', spec: '4 inch', quantity: 2, unit: 'kg' },
    { id: 'line-5', number: 5, description: 'Wire nails', spec: '6 inch', quantity: 1, unit: 'kg' },
    { id: 'line-6', number: 6, description: 'Planks', spec: '50 × 38 mm; length and grade not stated', quantity: 9, unit: 'each' },
    { id: 'line-7', number: 7, description: 'Wire nails', spec: '2 inch', quantity: 2, unit: 'kg' },
    { id: 'line-8', number: 8, description: 'Tying wire', spec: 'Specification not stated', quantity: 3, unit: 'kg' },
  ],
};

// Reference-only examples from public listings. They are deliberately not eligible
// for quotation totals until suppliers confirm today's price, stock and Kariba delivery.
export const referenceOffers = [
  {
    id: 'ref-ply-halsteds', itemId: 'line-1', supplier: 'Halsteds · Borrowdale', town: 'Harare',
    amount: 40.83, currency: 'USD', unit: 'sheet', spec: '19 × 1220 × 2440 mm',
    url: 'https://halsteds.co.zw/borrowdale/shutterply-untreated-local-19x1220x2440mm.html',
    age: 'Reference listing; reconfirm with supplier', status: 'Unverified',
  },
  {
    id: 'ref-ply-zbms', itemId: 'line-1', supplier: 'Zimbabwe Building Materials Suppliers', town: 'Harare',
    amount: 45, currency: 'USD', unit: 'sheet', spec: '19 × 1220 × 2440 mm',
    url: 'https://www.zbms.co.zw/shop/ceilings-partitions/shutter-ply/1220-by-2440-by-19mm/',
    age: 'Reference listing; transport not included', status: 'Unverified',
  },
  {
    id: 'ref-plank-3876', itemId: 'line-2', supplier: 'BuildEasy Hardware', town: 'Midlands branches',
    amount: 3.8, currency: 'USD', unit: 'length', spec: '38 × 76 mm × 3.6 m; tender length omitted',
    url: 'https://buildeasyhardware.co.zw/category/timber-boards',
    age: 'Reference listing; spec incomplete', status: 'Unverified',
  },
  {
    id: 'ref-plank-11438', itemId: 'line-3', supplier: 'BuildEasy Hardware', town: 'Midlands branches',
    amount: 7.2, currency: 'USD', unit: 'length', spec: '38 × 114 mm × 4.8 m; tender length omitted',
    url: 'https://buildeasyhardware.co.zw/category/timber-boards',
    age: 'Reference listing; spec incomplete', status: 'Unverified',
  },
  {
    id: 'ref-nails-46', itemId: 'line-4', supplier: 'Altcom Online Store', town: 'Bulawayo',
    amount: 2.5, currency: 'USD', unit: 'kg', spec: 'Listing mentions 3, 4, 5 and 6 inch nails',
    url: 'https://altcom.co.zw/store/other-products-c-7/wire-nails-p-76',
    age: 'Reference listing; confirm size-specific stock', status: 'Unverified',
  },
  {
    id: 'ref-nails-6', itemId: 'line-5', supplier: 'Altcom Online Store', town: 'Bulawayo',
    amount: 2.5, currency: 'USD', unit: 'kg', spec: 'Listing mentions 3, 4, 5 and 6 inch nails',
    url: 'https://altcom.co.zw/store/other-products-c-7/wire-nails-p-76',
    age: 'Reference listing; confirm size-specific stock', status: 'Unverified',
  },
  {
    id: 'ref-plank-5038', itemId: 'line-6', supplier: 'BuildEasy Hardware', town: 'Midlands branches',
    amount: 2.4, currency: 'USD', unit: 'length', spec: '38 × 50 mm × 3.6 m; tender length omitted',
    url: 'https://buildeasyhardware.co.zw/category/timber-boards',
    age: 'Reference listing; spec incomplete', status: 'Unverified',
  },
];

export const navigation = [
  { id: 'overview', label: 'Overview', icon: 'LayoutDashboard' },
  { id: 'tenders', label: 'Matched tenders', icon: 'Search' },
  { id: 'prices', label: 'Market prices', icon: 'Store' },
  { id: 'quotations', label: 'Quotations', icon: 'FileText' },
  { id: 'policy', label: 'Auto-bid rules', icon: 'SlidersHorizontal' },
  { id: 'submissions', label: 'Submission history', icon: 'ClipboardList' },
];
