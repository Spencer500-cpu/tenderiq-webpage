import { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck,
  Bell, Boxes, BriefcaseBusiness, Building2, Check, CheckCircle2, ChevronDown,
  ChevronRight, CircleAlert, CircleHelp, ClipboardCheck, Clock3, Database,
  Download, ExternalLink, FileCheck2, FileClock, FileText, Filter, Gauge,
  Info, Layers3, LockKeyhole, MapPin, PackageCheck, Plus, Search, Settings2,
  ShieldCheck, SlidersHorizontal, Sparkles, Store, Truck, WalletCards, X,
} from 'lucide-react';
import { demoTender, navigation, referenceOffers } from '../data.js';

const iconMap = {
  LayoutDashboard: Gauge,
  Search,
  Store,
  FileText,
  SlidersHorizontal,
  ClipboardList: FileClock,
};

const initialPolicy = {
  enabled: false,
  maxTenderValue: '5000',
  currency: 'USD',
  minMargin: '12',
  taxRate: '',
  deliveryDays: '3',
  priceAge: '24',
  categories: ['Timber and Boards', 'Tools and Hardware'],
  regions: ['Mashonaland West'],
  verifiedStock: true,
  requireCompanyDocs: true,
};

function money(amount, currency = 'USD') {
  if (amount === null || amount === undefined || amount === '') return '—';
  const value = Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${currency === 'ZiG' ? 'ZiG' : 'US$'} ${value}`;
}

function normalizeTender(source) {
  return {
    ...source,
    location: source.location || source.delivery_location || '',
    sourceUrl: source.sourceUrl || source.source_url || '',
    items: (source.items || []).map((item, index) => ({
      ...item,
      number: item.number || item.lineNumber || item.line_number || index + 1,
      spec: item.spec || item.specification || '',
      quantity: Number(item.quantity || 0),
    })),
  };
}

function normalizeOffer(source) {
  const verifiedAt = source.verified_at || source.verifiedAt;
  return {
    ...source,
    itemId: source.itemId || source.tender_item_id,
    supplier: source.supplier || source.supplier_name || 'Supplier offer',
    town: source.town || source.branch || 'Location not stated',
    amount: source.amount ?? source.unit_price,
    spec: source.spec || (source.specification ? JSON.stringify(source.specification) : 'Specification not stated'),
    url: source.url || source.source_url || '',
    status: source.status || (source.verified ? 'Verified' : 'Unverified'),
    age: source.age || (verifiedAt ? `Checked ${new Date(verifiedAt).toLocaleString()}` : 'Verification time not recorded'),
  };
}

function policyFromApi(source) {
  if (!source) return null;
  return {
    enabled: Boolean(source.enabled),
    maxTenderValue: String(source.max_tender_value ?? ''),
    currency: source.currency || 'USD',
    minMargin: String(source.minimum_margin_percent ?? 0),
    taxRate: source.tax_rate_percent === null || source.tax_rate_percent === undefined ? '' : String(source.tax_rate_percent),
    deliveryDays: String(source.delivery_limit_days ?? ''),
    priceAge: String(source.max_price_age_hours ?? 24),
    categories: source.categories || [],
    regions: source.regions || [],
    verifiedStock: source.require_verified_stock !== false,
    requireCompanyDocs: source.require_company_docs !== false,
  };
}

function downloadQuoteCsv(tender, quote) {
  const planLines = quote?.plan?.recommendedLines || [];
  const cell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const header = ['Line', 'Description', 'Specification', 'Quantity', 'Unit', 'Supplier', 'Source currency', 'Quoted unit price', 'Line total', 'Status', 'Source'];
  const rows = (tender?.items || []).map((item) => {
    const line = planLines.find((entry) => String(entry.itemId) === String(item.id));
    const offer = line?.offer;
    const values = [item.number, item.description, item.spec, item.quantity, item.unit,
      offer?.supplier_name || offer?.supplier || '', offer?.currency || quote?.plan?.quotation?.currency || '',
      line?.cost?.quotedUnitPrice ?? '', line?.cost?.lineTotal ?? '', line?.status || 'Needs review',
      offer?.source_url || offer?.source_label || ''];
    return values.map(cell).join(',');
  });
  const blob = new Blob([[header.map(cell).join(','), ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `tender-${tender?.id || 'quote'}-${quote?.id || 'draft'}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function Status({ children, tone = 'muted', dot = false }) {
  return <span className={`status status-${tone}`}>{dot && <i />}{children}</span>;
}

function Button({ children, icon: Icon, variant = 'primary', onClick, disabled = false, size = 'md', className = '', type = 'button' }) {
  return (
    <button type={type} className={`button button-${variant} button-${size} ${className}`} onClick={onClick} disabled={disabled}>
      {Icon && <Icon size={size === 'sm' ? 15 : 17} strokeWidth={2.1} />}{children}
    </button>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="page-heading-action">{action}</div>}
    </div>
  );
}

function TenderSummary({ tender = demoTender, onOpen }) {
  const closing = tender.closingAt || tender.closing_at;
  const closingLabel = closing
    ? new Date(closing).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
    : 'Closing date not stated';
  return (
    <button type="button" className="tender-list-card" onClick={onOpen}>
      <div className="tender-card-mark"><Boxes size={20} /></div>
      <div className="tender-card-main">
        <div className="tender-card-title-row">
          <strong>{tender.title}</strong>
          <Status tone="blue">RFQ</Status>
        </div>
        <div className="tender-card-meta">
          <span><Building2 size={14} />{tender.buyer}</span>
          <span><MapPin size={14} />{tender.location || tender.region || 'Location not stated'}</span>
          <span><Clock3 size={14} />Closes {closingLabel}</span>
        </div>
        <div className="tender-card-tags">
          <span>{tender.items?.length || 0} line items</span><span>{tender.deliveryDays || tender.delivery_days || '—'} day delivery</span><span>Matched from saved filters</span>
        </div>
      </div>
      <div className="tender-card-right">
        <Status tone="amber" dot>Needs pricing</Status>
        <ChevronRight size={19} className="card-chevron" />
      </div>
    </button>
  );
}

function StatCard({ label, value, note, icon: Icon, tone = 'green' }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon stat-icon-${tone}`}><Icon size={18} /></div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}

function Overview({ tender, matchedTenderCount, onOpenTender, onNavigate }) {
  return (
    <>
      <PageHeading
        eyebrow="PROCUREMENT AUTOMATION"
        title="AutoBid & Quotations"
        description="Turn matched tenders into priced, reviewable bid packages."
        action={<Button icon={Settings2} variant="secondary" onClick={() => onNavigate('policy')}>Configure rules</Button>}
      />

      <div className="integration-banner">
        <span className="integration-banner-icon"><Info size={17} /></span>
        <div><strong>Preview mode</strong><span>Supplier feeds, live exchange rates and PRAZ submission are not connected. Reference prices below are unverified and excluded from quote totals.</span></div>
        <Status tone="amber" dot>Integrations needed</Status>
      </div>

      <section className="stats-grid">
        <StatCard label="Matching tenders" value={String(matchedTenderCount)} note="From your saved preferences" icon={Search} tone="blue" />
        <StatCard label="Verified market offers" value="0" note="No connected live price sources" icon={Store} tone="violet" />
        <StatCard label="Quotes ready" value="0" note="Current RFQ needs supplier prices" icon={FileCheck2} tone="amber" />
        <StatCard label="Auto-submit status" value="Off" note="Portal connector not configured" icon={ShieldCheck} tone="slate" />
      </section>

      <div className="content-grid overview-grid">
        <section className="panel tenders-panel">
          <div className="panel-heading">
            <div><h2>Matched tenders</h2><p>Opportunities that match your saved categories and regions.</p></div>
            <button className="link-button" onClick={() => onNavigate('tenders')}>View all <ArrowRight size={15} /></button>
          </div>
          {tender ? <TenderSummary tender={tender} onOpen={onOpenTender} /> : <EmptyState icon={Search} title="No matching tenders" body="Tender matches will appear here when they meet the saved company preferences." />}
          <div className="panel-footer-note"><Sparkles size={15} /><span>Auto processing starts from Tender IQ’s existing tender match.</span></div>
        </section>

        <section className="panel side-panel">
          <div className="panel-heading"><div><h2>Automation health</h2><p>Connections required for hands-off bids.</p></div><span className="pulse-dot" /></div>
          <div className="health-list">
            <HealthRow icon={Database} label="Tender matching" detail="Uses saved preferences" state="Ready" tone="green" />
            <HealthRow icon={Store} label="Zimbabwe supplier prices" detail="Connect catalogs or import lists" state="Setup" tone="amber" />
            <HealthRow icon={WalletCards} label="USD / ZiG exchange rates" detail="Rate source not configured" state="Setup" tone="amber" />
            <HealthRow icon={ShieldCheck} label="PRAZ submission" detail="No submission connector" state="Off" tone="muted" />
          </div>
          <Button variant="secondary" size="sm" icon={ArrowRight} onClick={() => onNavigate('prices')}>Review connections</Button>
        </section>
      </div>

      <section className="panel workflow-panel">
        <div className="panel-heading"><div><h2>How this module works</h2><p>Only verified offers can contribute to an automatic quotation.</p></div></div>
        <div className="workflow-steps">
          <WorkflowStep num="01" title="Tender matched" body="Your saved filters trigger processing." icon={Search} />
          <WorkflowStep num="02" title="Local prices compared" body="Exact item, stock, currency and delivery are checked." icon={Store} />
          <WorkflowStep num="03" title="Quotation prepared" body="Cheapest compliant sourcing plan is calculated." icon={FileText} />
          <WorkflowStep num="04" title="Bid checked" body="Submission waits for policy and portal checks." icon={ShieldCheck} last />
        </div>
      </section>
    </>
  );
}

function HealthRow({ icon: Icon, label, detail, state, tone }) {
  return <div className="health-row"><div className="health-row-icon"><Icon size={16} /></div><div className="health-row-copy"><strong>{label}</strong><span>{detail}</span></div><Status tone={tone}>{state}</Status></div>;
}

function WorkflowStep({ num, title, body, icon: Icon, last }) {
  return <div className={`workflow-step ${last ? 'workflow-step-last' : ''}`}><div className="workflow-num">{num}</div><div className="workflow-icon"><Icon size={17} /></div><div><strong>{title}</strong><span>{body}</span></div>{!last && <ChevronRight className="workflow-arrow" size={17} />}</div>;
}

function Tenders({ tenders, onCreateQuote, onOpenSource }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All matches');
  const matches = useMemo(() => {
    const text = query.toLowerCase().trim();
    const matching = tenders.filter((tender) => !text || `${tender.title} ${tender.buyer} ${tender.location}`.toLowerCase().includes(text));
    return filter === 'All matches' || filter === 'Needs review' ? matching : [];
  }, [query, filter, tenders]);

  return <>
    <PageHeading eyebrow="YOUR PIPELINE" title="Matched tenders" description="Tenders matching the categories and regions in the company profile." action={<Button icon={Filter} variant="secondary" onClick={() => setFilter(filter === 'All matches' ? 'Needs review' : 'All matches')}>{filter}</Button>} />
    <div className="filter-row"><label className="search-box"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search buyer, tender, or location" /></label><span className="result-count">{matches.length} matching tender</span></div>
    {matches.length ? <div className="tender-match-list">{matches.map((tender) => <section className="panel tender-results" key={tender.id}><TenderSummary tender={tender} onOpen={() => onCreateQuote(tender)} /><div className="tender-result-actions"><span><CircleAlert size={15} />Items without verified local prices or delivery confirmation need review.</span><div><Button variant="secondary" size="sm" icon={ExternalLink} onClick={() => onOpenSource(tender)}>Open tender notice</Button><Button size="sm" icon={FileText} onClick={() => onCreateQuote(tender)}>Create quote draft</Button></div></div></section>)}</div> : <EmptyState icon={Search} title="No tenders match that search" body="Try a buyer name, tender title or town." />}
  </>;
}

function Prices({ tender, offers }) {
  const [selected, setSelected] = useState('all');
  const rows = selected === 'all' ? offers : offers.filter((offer) => String(offer.itemId) === String(selected));
  return <>
    <PageHeading eyebrow="ZIMBABWE SUPPLIER DATA" title="Market prices" description="Compare offers by specification, town, currency, stock and delivered cost." action={<Button icon={Plus} variant="secondary" disabled>Connect a price source</Button>} />
    <div className="integration-banner integration-banner-amber"><span className="integration-banner-icon"><CircleAlert size={17} /></span><div><strong>Reference listings only</strong><span>There are no connected supplier feeds. These examples are unverified and must not be used in a real quotation.</span></div><Status tone="amber">0 verified offers</Status></div>
    <div className="source-cards">
      <SourceCard icon={Store} title="Retailer catalogs" body="Connect shop APIs or approved product feeds." tag="Not connected" />
      <SourceCard icon={Database} title="Price sheet import" body="Import supplier CSV files with price and stock dates." tag="Not connected" />
      <SourceCard icon={BriefcaseBusiness} title="Marketplace sellers" body="Request current offers from verified Tender IQ sellers." tag="Not connected" />
    </div>
    <section className="panel price-panel">
      <div className="panel-heading price-heading"><div><h2>{tender ? 'Supplier offers for matched tender' : 'Public listing references'}</h2><p>Offers are context only until source freshness, stock and delivery are verified.</p></div><select value={selected} onChange={(e) => setSelected(e.target.value)} aria-label="Filter market prices"><option value="all">All tender items</option>{tender?.items.map((item) => <option key={item.id} value={item.id}>Line {item.number}: {item.description}</option>)}</select></div>
      <div className="table-wrap"><table><thead><tr><th>Tender item</th><th>Listed item</th><th>Supplier / location</th><th>Listed price</th><th>Source status</th><th></th></tr></thead><tbody>{rows.map((offer) => {
        const item = tender?.items.find((entry) => String(entry.id) === String(offer.itemId || offer.tender_item_id));
        return <tr key={offer.id}><td><span className="table-primary">Line {item?.number}: {item?.description}</span><small>{item?.spec}</small></td><td>{offer.spec}<small>per {offer.unit}</small></td><td><span className="table-primary">{offer.supplier}</span><small><MapPin size={12} /> {offer.town}</small></td><td><span className="price-value">{money(offer.amount, offer.currency)}</span><small>listed unit price · delivery not included</small></td><td><Status tone={offer.verified ? 'green' : 'amber'} dot>{offer.status}</Status><small>{offer.age}</small></td><td>{offer.url ? <a className="icon-link" href={offer.url} target="_blank" rel="noreferrer" aria-label={`Open ${offer.supplier} listing`}><ExternalLink size={15} /></a> : <span className="text-muted">—</span>}</td></tr>;
      })}</tbody></table></div>
      <div className="table-disclaimer"><Info size={15} />Offers without confirmed stock, exact specifications, current price and delivery to Kariba are excluded from quotation totals.</div>
    </section>
  </>;
}

function SourceCard({ icon: Icon, title, body, tag }) {
  return <div className="source-card"><div className="source-card-icon"><Icon size={18} /></div><strong>{title}</strong><p>{body}</p><Status tone="muted">{tag}</Status></div>;
}

function Quotations({ quote, tender, offers, onCreate, onOpenTender, onDownload, onPrepareBid, canRunBidChecks, bidCheck }) {
  const tenderItems = tender?.items || [];
  const planLines = quote?.plan?.recommendedLines || [];
  const verifiedLines = planLines.filter((line) => line.status === 'ready').length;
  const deliveryDays = tender?.deliveryDays || tender?.delivery_days || 'the required';
  return <>
    <PageHeading eyebrow="PRICING WORKSPACE" title="Quotations" description="Build line-by-line quotations from verified local offers and configured costs." action={<Button icon={Plus} onClick={onCreate}>Create from tender</Button>} />
    {!quote ? <EmptyState icon={FileText} title="No quotation drafts yet" body="Start with a matched tender. Lines without confirmed prices will remain incomplete." action={<Button icon={FileText} onClick={onCreate}>Create RFQ draft</Button>} /> : <>
      <div className="quote-header-card"><div className="quote-header-main"><div className="quote-file-icon"><FileText size={21} /></div><div><div className="quote-title-line"><h2>{tender?.title || 'Tender quotation'}</h2><Status tone={quote.status === 'ready' ? 'green' : 'amber'} dot>{quote.status === 'ready' ? 'Ready' : 'Needs review'}</Status></div><p>Quote draft {quote.id} · Tender {tender?.id} · {tender?.buyer}</p></div></div><div className="quote-header-actions"><Button variant="secondary" icon={Download} onClick={onDownload}>Export quote CSV</Button><Button icon={ShieldCheck} variant="secondary" disabled={!canRunBidChecks} onClick={onPrepareBid}>Run bid checks</Button></div></div>
      <div className="quote-metrics"><QuoteMetric label="Items" value={String(tenderItems.length)} /><QuoteMetric label="Verified price lines" value={`${verifiedLines} / ${tenderItems.length}`} /><QuoteMetric label="Quotation total" value={quote.plan?.quotation?.total !== null && quote.plan?.quotation?.total !== undefined ? money(quote.plan.quotation.total, quote.plan.quotation.currency) : 'Awaiting prices'} /><QuoteMetric label="Currency" value={quote.plan?.quotation?.currency || 'USD / ZiG'} /></div>
      <section className="panel quote-lines-panel"><div className="panel-heading"><div><h2>Quotation lines</h2><p>Candidate prices are shown for context. The quote total needs verified source and delivery data.</p></div><Status tone="amber">Draft v1</Status></div><div className="table-wrap"><table><thead><tr><th>Line / specification</th><th>Qty</th><th>Candidate source</th><th>Listed unit price</th><th>Line total</th><th>Check</th></tr></thead><tbody>{tenderItems.map((item) => {
        const planLine = planLines.find((entry) => String(entry.itemId) === String(item.id));
        const offer = planLine?.offer || offers.find((entry) => String(entry.itemId || entry.tender_item_id) === String(item.id));
        const linePrice = planLine?.cost?.quotedUnitPrice;
        const lineTotal = planLine?.cost?.lineTotal;
        return <tr key={item.id}><td><span className="table-primary">{item.description}</span><small>{item.spec}</small></td><td>{item.quantity} {item.unit}</td><td>{offer ? <><span className="table-primary">{offer.supplier || offer.supplier_name}</span><small>{offer.town || offer.branch || 'Location not stated'} · {planLine?.status === 'ready' ? 'verified offer' : 'candidate only'}</small></> : <span className="text-muted">No offer found</span>}</td><td>{linePrice !== undefined ? <span className="price-value">{money(linePrice, quote.plan?.quotation?.currency || 'USD')}</span> : offer ? <span className="reference-price">{money(offer.amount, offer.currency)}</span> : '—'}</td><td>{lineTotal !== undefined ? money(lineTotal, quote.plan?.quotation?.currency || 'USD') : '—'}</td><td>{planLine?.status === 'ready' ? <Status tone="green">Verified</Status> : offer ? <Status tone="amber">Confirm</Status> : <Status tone="red">Missing</Status>}</td></tr>;
      })}</tbody></table></div><div className="quote-total-row"><span>Quote total</span><strong>{quote.plan?.quotation?.total !== null && quote.plan?.quotation?.total !== undefined ? money(quote.plan.quotation.total, quote.plan.quotation.currency) : `Awaiting ${tenderItems.length} verified supplier prices`}</strong></div></section>
      <div className="quote-warning"><CircleAlert size={18} /><div><strong>This draft is not ready for submission.</strong><span>Confirm exact specifications, current stock and prices, and delivery to {tender?.location || 'the tender location'} within {deliveryDays} days.</span></div><Button size="sm" variant="secondary" onClick={onOpenTender}>Review tender</Button></div>
      {bidCheck && <div className="bid-check-card"><div><Status tone={bidCheck.status === 'not_eligible' ? 'red' : 'amber'} dot>{bidCheck.status === 'not_eligible' ? 'Not eligible' : 'Needs review'}</Status><strong>Bid preflight result</strong></div><ul>{(bidCheck.reasons || []).map((reason) => <li key={reason}>{reason}</li>)}</ul><small>Preflight only. No bid was submitted.</small></div>}
    </>}
  </>;
}

function QuoteMetric({ label, value }) {
  return <div className="quote-metric"><span>{label}</span><strong>{value}</strong></div>;
}

function Policy({ policy, setPolicy, onSave }) {
  const setField = (key, value) => setPolicy((prev) => ({ ...prev, [key]: value }));
  return <>
    <PageHeading eyebrow="COMPANY CONTROLS" title="Auto-bid rules" description="Set the conditions Tender IQ must satisfy before it can prepare or submit a bid." action={<Button icon={Check} onClick={onSave}>Save draft rules</Button>} />
    <div className="policy-banner"><div className="policy-banner-icon"><LockKeyhole size={18} /></div><div><strong>Auto-submit is locked until integrations are connected.</strong><span>Saving these rules does not enable a live bid. Tender IQ authentication, verified supplier prices and an approved submission connector are required.</span></div><Status tone="muted">Draft only</Status></div>
    <div className="policy-layout">
      <section className="panel policy-main">
        <div className="panel-heading"><div><h2>Bid eligibility</h2><p>Set the limits that apply to every automatically processed tender.</p></div></div>
        <label className="policy-switch-row"><span className="switch-copy"><strong>Allow automatic bid preparation</strong><small>Prepare bids that match every rule below. Submission remains disabled until a portal connector is active.</small></span><input type="checkbox" checked={policy.enabled} onChange={(e) => setField('enabled', e.target.checked)} className="toggle-input" /><span className="toggle-visual" /></label>
        <div className="form-grid"><label className="form-field"><span>Maximum tender value</span><div className="input-with-select"><input value={policy.maxTenderValue} onChange={(e) => setField('maxTenderValue', e.target.value)} inputMode="decimal" /><select value={policy.currency} onChange={(e) => setField('currency', e.target.value)}><option>USD</option><option>ZiG</option></select></div></label><label className="form-field"><span>Minimum gross margin</span><div className="input-suffix"><input value={policy.minMargin} onChange={(e) => setField('minMargin', e.target.value)} inputMode="decimal" /><b>%</b></div></label><label className="form-field"><span>Maximum delivery period</span><div className="input-suffix"><input value={policy.deliveryDays} onChange={(e) => setField('deliveryDays', e.target.value)} inputMode="numeric" /><b>days</b></div></label><label className="form-field"><span>Maximum supplier price age</span><div className="input-suffix"><input value={policy.priceAge} onChange={(e) => setField('priceAge', e.target.value)} inputMode="numeric" /><b>hours</b></div></label><label className="form-field"><span>Tax rate for exclusive prices</span><div className="input-suffix"><input value={policy.taxRate} onChange={(e) => setField('taxRate', e.target.value)} inputMode="decimal" placeholder="Not configured" /><b>%</b></div></label></div>
        <div className="form-divider" />
        <div className="policy-checks"><h3>Required checks</h3><CheckRow checked={policy.verifiedStock} onChange={(value) => setField('verifiedStock', value)} title="Require confirmed stock" text="Every quoted supplier must confirm stock for the tender quantity." /><CheckRow checked={policy.requireCompanyDocs} onChange={(value) => setField('requireCompanyDocs', value)} title="Check company documents" text="Confirm required registrations and supporting documents are available." /></div>
      </section>
      <aside className="panel policy-side"><div className="panel-heading"><div><h2>Allowed coverage</h2><p>From the current company profile.</p></div><button className="small-icon-button" aria-label="More coverage options"><ChevronDown size={16} /></button></div><div className="coverage-group"><span>Categories</span><div className="chip-row">{policy.categories.map((category) => <span className="filter-chip" key={category}>{category}<X size={12} /></span>)}<button className="add-chip" disabled><Plus size={13} /> Add</button></div></div><div className="coverage-group"><span>Regions</span><div className="chip-row">{policy.regions.map((region) => <span className="filter-chip" key={region}>{region}<X size={12} /></span>)}<button className="add-chip" disabled><Plus size={13} /> Add</button></div></div><div className="policy-side-note"><CircleHelp size={16} /><span>Production policies should be tied to Tender IQ’s verified company profile and user permissions.</span></div></aside>
    </div>
  </>;
}

function CheckRow({ checked, onChange, title, text }) {
  return <label className="check-row"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span className="check-box"><Check size={12} /></span><span><strong>{title}</strong><small>{text}</small></span></label>;
}

function History() {
  return <>
    <PageHeading eyebrow="AUDIT LOG" title="Submission history" description="Track quote versions, checks and confirmed portal receipts." action={<Button icon={Download} variant="secondary" disabled>Export log</Button>} />
    <section className="panel history-panel"><div className="history-empty-icon"><Activity size={23} /></div><h2>No submissions recorded</h2><p>This module is not connected to a tender submission portal. It will only record a submission after a connected portal returns a receipt.</p><Status tone="muted">Connector not configured</Status></section>
    <section className="panel audit-preview"><div className="panel-heading"><div><h2>Audit trail includes</h2><p>Each decision is traceable to its tender and source data.</p></div></div><div className="audit-grid"><AuditItem icon={Search} title="Tender match" text="Saved filter and match reason" /><AuditItem icon={Store} title="Price evidence" text="Supplier, source, time, currency and stock" /><AuditItem icon={CalculatorIcon} title="Price calculation" text="FX rate, delivery, fees, tax and margin" /><AuditItem icon={FileCheck2} title="Submission outcome" text="Connector, timestamp and receipt reference" /></div></section>
  </>;
}

function CalculatorIcon(props) { return <span className="calculator-glyph" {...props}>∑</span>; }

function AuditItem({ icon: Icon, title, text }) {
  return <div className="audit-item"><span><Icon size={16} /></span><div><strong>{title}</strong><small>{text}</small></div></div>;
}

function EmptyState({ icon: Icon, title, body, action }) {
  return <div className="empty-state"><div className="empty-state-icon"><Icon size={22} /></div><h2>{title}</h2><p>{body}</p>{action}</div>;
}

export default function AutoBidModule({ onBack = () => {}, matchedTenders = [demoTender], marketOffers = referenceOffers, apiClient = null }) {
  const [page, setPage] = useState('overview');
  const [quote, setQuote] = useState(null);
  const [bidCheck, setBidCheck] = useState(null);
  const [activeTenderId, setActiveTenderId] = useState(null);
  const [policy, setPolicy] = useState(initialPolicy);
  const [toast, setToast] = useState('');
  const [apiError, setApiError] = useState('');
  const [tenderRecords, setTenderRecords] = useState(matchedTenders);
  const [offerRecords, setOfferRecords] = useState(marketOffers);
  const tenders = tenderRecords.map(normalizeTender);
  const tender = tenders.find((candidate) => String(candidate.id) === String(activeTenderId)) || tenders[0] || null;
  const offers = offerRecords.map(normalizeOffer);

  useEffect(() => {
    if (!apiClient) return undefined;
    let current = true;
    Promise.all([apiClient.getTenders(), apiClient.getOffers(), apiClient.getPolicy()])
      .then(([tenderResponse, offerResponse, policyResponse]) => {
        if (!current) return;
        setTenderRecords(tenderResponse.tenders || []);
        setOfferRecords(offerResponse.offers || []);
        const savedPolicy = policyFromApi(policyResponse.policy);
        if (savedPolicy) setPolicy(savedPolicy);
        setApiError('');
      })
      .catch((error) => {
        if (current) setApiError(error.message || 'Tender IQ API connection is unavailable.');
      });
    return () => { current = false; };
  }, [apiClient]);

  const pageInfo = navigation.find((item) => item.id === page) || navigation[0];
  const showToast = (text) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 2800);
  };
  const createQuote = async (requestedTender = tender) => {
    if (!requestedTender) return;
    setActiveTenderId(requestedTender.id);
    setBidCheck(null);
    setPage('quotations');
    if (apiClient) {
      setQuote({ id: 'Creating…', tenderId: requestedTender.id, status: 'needs_review', loading: true });
      try {
        const result = await apiClient.createQuote(requestedTender.id, { currency: policy.currency });
        setQuote({ id: result.quotation?.id || `Q-${requestedTender.id}`, tenderId: requestedTender.id, status: result.status || 'needs_review', plan: result, createdAt: result.quotation?.created_at });
        showToast(result.status === 'ready' ? 'Quotation calculated from verified offers.' : 'Quotation draft created with review items.');
      } catch (error) {
        setQuote({ id: `Q-${requestedTender.id}-draft`, tenderId: requestedTender.id, status: 'needs_review', error: error.message });
        showToast(`Could not create a live quotation: ${error.message}`);
      }
      return;
    }
    setQuote((current) => String(current?.tenderId) === String(requestedTender.id) ? current : { id: `Q-${requestedTender.id}-01`, tenderId: requestedTender.id, status: 'needs_review', createdAt: new Date().toISOString() });
    showToast('Preview quotation draft created. Live price integrations are not connected.');
  };
  const runBidChecks = async () => {
    if (!apiClient || !tender) return;
    try {
      const result = await apiClient.prepareBid(tender.id);
      setBidCheck(result);
      showToast('Bid preflight finished. No submission was made.');
    } catch (error) {
      showToast(`Could not run bid checks: ${error.message}`);
    }
  };
  const savePolicy = async () => {
    if (!apiClient) return showToast('Rules saved in this preview only. Connect Tender IQ API to persist them.');
    try {
      await apiClient.savePolicy({
        enabled: policy.enabled,
        maxTenderValue: policy.maxTenderValue === '' ? null : Number(policy.maxTenderValue),
        currency: policy.currency,
        minimumMarginPercent: Number(policy.minMargin || 0),
        taxRatePercent: policy.taxRate === '' ? null : Number(policy.taxRate),
        deliveryLimitDays: policy.deliveryDays === '' ? null : Number(policy.deliveryDays),
        maxPriceAgeHours: Number(policy.priceAge || 24),
        categories: policy.categories,
        regions: policy.regions,
        requireVerifiedStock: policy.verifiedStock,
        requireCompanyDocs: policy.requireCompanyDocs,
      });
      showToast('Auto-bid rules saved to Tender IQ.');
    } catch (error) {
      showToast(`Could not save rules: ${error.message}`);
    }
  };

  const content = (() => {
    if (page === 'overview') return <Overview tender={tender} matchedTenderCount={tenders.length} onOpenTender={() => setPage('tenders')} onNavigate={setPage} />;
    if (page === 'tenders') return <Tenders tenders={tenders} onCreateQuote={createQuote} onOpenSource={(sourceTender) => sourceTender?.sourceUrl && window.open(sourceTender.sourceUrl, '_blank', 'noopener,noreferrer')} />;
    if (page === 'prices') return <Prices tender={tender} offers={offers} />;
    if (page === 'quotations') return <Quotations quote={quote} tender={tender} offers={offers} onCreate={createQuote} onOpenTender={() => setPage('tenders')} onDownload={() => downloadQuoteCsv(tender, quote)} onPrepareBid={runBidChecks} canRunBidChecks={Boolean(apiClient)} bidCheck={bidCheck} />;
    if (page === 'policy') return <Policy policy={policy} setPolicy={setPolicy} onSave={savePolicy} />;
    return <History />;
  })();

  return (
    <div className="module-shell">
      <aside className="module-sidebar">
        <div className="sidebar-brand"><div className="brand-symbol">t<span>i</span></div><div><strong>tender<span>IQ</span></strong><small>AutoBid module</small></div></div>
        <button className="back-to-product" onClick={onBack}><ArrowLeft size={15} /> Back to Tender IQ</button>
        <div className="sidebar-divider" />
        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="module-nav" aria-label="AutoBid module navigation">{navigation.map((item) => {
          const Icon = iconMap[item.icon];
          return <button key={item.id} className={`module-nav-item ${page === item.id ? 'module-nav-item-active' : ''}`} onClick={() => setPage(item.id)}><Icon size={17} strokeWidth={2} /><span>{item.label}</span>{item.id === 'tenders' && <em>{tenders.length}</em>}</button>;
        })}</nav>
        <div className="sidebar-grow" />
        <div className="sidebar-connection"><div className="connection-header"><span className="connection-led" />Demo workspace</div><p>Live prices and bid submission are not connected.</p><button onClick={() => setPage('prices')}>View connections <ArrowUpRight size={13} /></button></div>
        <div className="sidebar-user"><div className="avatar">T</div><div><strong>Company workspace</strong><small>Preview account</small></div><ChevronDown size={15} /></div>
      </aside>
      <main className="module-main">
        <header className="module-topbar"><div className="breadcrumbs"><span>Tender IQ</span><ChevronRight size={14} /><strong>{pageInfo.label}</strong></div><div className="topbar-right"><Status tone="amber" dot>{apiClient ? (apiError ? 'API unavailable' : 'API connected') : 'Demo mode'}</Status><button className="topbar-icon" aria-label="Notifications"><Bell size={17} /><i /></button><div className="topbar-avatar">TW</div></div></header>
        {apiError && <div className="module-api-error"><CircleAlert size={15} />{apiError}</div>}
        <div className="module-content">{content}<footer className="module-footer"><span>AutoBid &amp; Quotations · Preview module</span><span>All demo prices are reference-only.</span></footer></div>
      </main>
      {toast && <div className="toast-message"><CheckCircle2 size={17} />{toast}</div>}
    </div>
  );
}
