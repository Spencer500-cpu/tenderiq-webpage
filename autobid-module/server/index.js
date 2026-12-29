import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { query, withTransaction } from './db.js';
import { buildQuotePlan } from './quote-engine.js';

const app = express();
const port = Number(process.env.PORT || 3001);
const allowedOrigin = process.env.WEB_ORIGIN || 'http://localhost:5173';

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json({ limit: '1mb' }));

// Hook Tender IQ's existing session/auth middleware in this position.
// Routes below require req.user.organizationId; they fail closed until connected.
function requireTenderIQUser(req, res, next) {
  if (!req.user?.organizationId) {
    return res.status(503).json({
      error: 'AUTH_NOT_INTEGRATED',
      message: 'Connect Tender IQ authentication and organization context before using this API.',
    });
  }
  next();
}

function matchesSavedPreference(preferences, value) {
  if (!Array.isArray(preferences) || preferences.length === 0) return true;
  const actual = (Array.isArray(value) ? value : String(value || '').split(/[;,|]/))
    .map((entry) => String(entry).trim().toLowerCase()).filter(Boolean);
  return preferences.some((preference) => actual.includes(String(preference).trim().toLowerCase()));
}

app.get('/api/health', async (_req, res) => {
  let database = 'not-configured';
  try {
    await query('SELECT 1');
    database = 'connected';
  } catch {
    database = process.env.DATABASE_URL ? 'unavailable' : 'not-configured';
  }
  res.json({
    status: 'ok',
    module: 'tenderiq-autobid',
    database,
    supplierFeeds: 'not-configured',
    tenderSubmission: 'not-configured',
    mode: 'integration-scaffold',
  });
});

app.get('/api/tenders', requireTenderIQUser, async (req, res, next) => {
  try {
    const result = await query(
      `SELECT t.*, COALESCE(json_agg(json_build_object(
        'id', ti.id, 'lineNumber', ti.line_number, 'description', ti.description,
        'specification', ti.specification, 'quantity', ti.quantity, 'unit', ti.unit
      ) ORDER BY ti.line_number) FILTER (WHERE ti.id IS NOT NULL), '[]') AS items
       FROM tenders t LEFT JOIN tender_items ti ON ti.tender_id = t.id
       WHERE t.organization_id = $1
       GROUP BY t.id ORDER BY t.closing_at ASC NULLS LAST`,
      [req.user.organizationId],
    );
    res.json({ tenders: result.rows });
  } catch (error) {
    next(error);
  }
});

app.get('/api/offers', requireTenderIQUser, async (req, res, next) => {
  try {
    const result = await query(
      `SELECT mo.*, s.name AS supplier_name, s.town, s.branch
       FROM market_offers mo LEFT JOIN suppliers s ON s.id = mo.supplier_id
       WHERE mo.organization_id = $1
       ORDER BY mo.verified DESC, mo.verified_at DESC NULLS LAST`,
      [req.user.organizationId],
    );
    res.json({ offers: result.rows });
  } catch (error) {
    next(error);
  }
});

app.get('/api/price-sources', requireTenderIQUser, async (req, res, next) => {
  try {
    const result = await query(
      `SELECT id, label, source_type, town, status, last_synced_at
       FROM price_sources WHERE organization_id = $1 ORDER BY label`,
      [req.user.organizationId],
    );
    res.json({ sources: result.rows });
  } catch (error) {
    next(error);
  }
});

app.get('/api/portal-connectors', requireTenderIQUser, async (req, res, next) => {
  try {
    const result = await query(
      `SELECT id, portal_name, connector_type, status, last_checked_at
       FROM portal_connectors WHERE organization_id = $1 ORDER BY portal_name`,
      [req.user.organizationId],
    );
    res.json({ connectors: result.rows });
  } catch (error) {
    next(error);
  }
});

app.get('/api/quotes', requireTenderIQUser, async (req, res, next) => {
  try {
    const result = await query(
      `SELECT q.*, t.reference, t.buyer, t.title, t.closing_at,
              COUNT(ql.id)::int AS line_count,
              COUNT(ql.id) FILTER (WHERE ql.price_verified)::int AS verified_lines
       FROM quotations q JOIN tenders t ON t.id = q.tender_id
       LEFT JOIN quotation_lines ql ON ql.quotation_id = q.id
       WHERE q.organization_id = $1
       GROUP BY q.id, t.reference, t.buyer, t.title, t.closing_at
       ORDER BY q.created_at DESC`,
      [req.user.organizationId],
    );
    res.json({ quotations: result.rows });
  } catch (error) {
    next(error);
  }
});

app.get('/api/submissions', requireTenderIQUser, async (req, res, next) => {
  try {
    const result = await query(
      `SELECT se.*, t.reference, t.buyer, t.title
       FROM submission_events se JOIN tenders t ON t.id = se.tender_id
       WHERE se.organization_id = $1 ORDER BY se.occurred_at DESC LIMIT 100`,
      [req.user.organizationId],
    );
    res.json({ events: result.rows });
  } catch (error) {
    next(error);
  }
});

app.get('/api/policy', requireTenderIQUser, async (req, res, next) => {
  try {
    const result = await query('SELECT * FROM bid_policies WHERE organization_id = $1', [req.user.organizationId]);
    res.json({ policy: result.rows[0] || null });
  } catch (error) {
    next(error);
  }
});

app.put('/api/policy', requireTenderIQUser, async (req, res, next) => {
  try {
    const body = req.body || {};
    const currency = body.currency === 'ZiG' ? 'ZiG' : 'USD';
    const result = await query(
      `INSERT INTO bid_policies
        (organization_id, enabled, categories, regions, max_tender_value, currency,
         minimum_margin_percent, tax_rate_percent, delivery_limit_days, max_price_age_hours,
         require_verified_stock, require_company_docs)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       ON CONFLICT (organization_id) DO UPDATE SET
         enabled = EXCLUDED.enabled, categories = EXCLUDED.categories, regions = EXCLUDED.regions,
         max_tender_value = EXCLUDED.max_tender_value, currency = EXCLUDED.currency,
         minimum_margin_percent = EXCLUDED.minimum_margin_percent,
         tax_rate_percent = EXCLUDED.tax_rate_percent,
         delivery_limit_days = EXCLUDED.delivery_limit_days,
         max_price_age_hours = EXCLUDED.max_price_age_hours,
         require_verified_stock = EXCLUDED.require_verified_stock,
         require_company_docs = EXCLUDED.require_company_docs, updated_at = NOW()
       RETURNING *`,
      [
        req.user.organizationId,
        Boolean(body.enabled),
        Array.isArray(body.categories) ? body.categories : [],
        Array.isArray(body.regions) ? body.regions : [],
        body.maxTenderValue ?? null,
        currency,
        Number(body.minimumMarginPercent || 0),
        body.taxRatePercent === '' || body.taxRatePercent === undefined ? null : Number(body.taxRatePercent),
        body.deliveryLimitDays ?? null,
        Number(body.maxPriceAgeHours || 24),
        body.requireVerifiedStock !== false,
        body.requireCompanyDocs !== false,
      ],
    );
    res.json({ policy: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

app.post('/api/tenders/:tenderId/quotes', requireTenderIQUser, async (req, res, next) => {
  try {
    const tender = await query(
      'SELECT id, delivery_days, delivery_location FROM tenders WHERE id = $1 AND organization_id = $2',
      [req.params.tenderId, req.user.organizationId],
    );
    if (!tender.rowCount) return res.status(404).json({ error: 'TENDER_NOT_FOUND' });
    const currency = req.body?.currency === 'ZiG' ? 'ZiG' : 'USD';
    const [itemResult, offerResult, policyResult, rateResult] = await Promise.all([
      query('SELECT id, line_number, description, specification, quantity, unit FROM tender_items WHERE tender_id = $1 ORDER BY line_number', [req.params.tenderId]),
      query(
        `SELECT mo.*, s.name AS supplier_name, s.town, s.branch
         FROM market_offers mo LEFT JOIN suppliers s ON s.id = mo.supplier_id
         WHERE mo.organization_id = $1 AND mo.tender_item_id IN
           (SELECT id FROM tender_items WHERE tender_id = $2)`,
        [req.user.organizationId, req.params.tenderId],
      ),
      query('SELECT * FROM bid_policies WHERE organization_id = $1', [req.user.organizationId]),
      query('SELECT base_currency, quote_currency, rate, source, observed_at, valid_until FROM exchange_rates WHERE valid_until IS NULL OR valid_until > NOW()'),
    ]);
    const items = itemResult.rows.map((item) => ({ ...item, id: item.id, quantity: Number(item.quantity) }));
    const policy = policyResult.rows[0] || {};
    const deliveryLimits = [policy.delivery_limit_days, tender.rows[0].delivery_days]
      .filter((value) => value !== null && value !== undefined && Number(value) > 0)
      .map(Number);
    const effectivePolicy = {
      ...policy,
      delivery_limit_days: deliveryLimits.length ? Math.min(...deliveryLimits) : null,
    };
    const plan = buildQuotePlan({ items, offers: offerResult.rows, policy: effectivePolicy, rates: rateResult.rows, currency, targetLocation: tender.rows[0].delivery_location });
    const quote = await withTransaction(async (client) => {
      await client.query('SELECT id FROM tenders WHERE id = $1 AND organization_id = $2 FOR UPDATE', [req.params.tenderId, req.user.organizationId]);
      const versionResult = await client.query(
        'SELECT COALESCE(MAX(version), 0) + 1 AS version FROM quotations WHERE organization_id = $1 AND tender_id = $2',
        [req.user.organizationId, req.params.tenderId],
      );
      const version = Number(versionResult.rows[0].version);
      const totals = plan.lines.reduce((sum, line) => {
        if (line.recommended) {
          sum.subtotal += line.recommended.cost.goods;
          sum.delivery += line.recommended.cost.delivery;
          sum.fees += line.recommended.cost.fees;
          sum.tax += line.recommended.cost.tax;
        }
        return sum;
      }, { subtotal: 0, delivery: 0, fees: 0, tax: 0 });
      const inserted = await client.query(
        `INSERT INTO quotations
          (organization_id, tender_id, version, currency, status, subtotal, delivery_total, fees_total, tax_total, margin_percent, total, notes)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
        [req.user.organizationId, req.params.tenderId, version, currency, plan.complete ? 'ready' : 'needs_review',
         plan.complete ? Number(totals.subtotal.toFixed(2)) : null,
         plan.complete ? Number(totals.delivery.toFixed(2)) : null,
         plan.complete ? Number(totals.fees.toFixed(2)) : null,
         plan.complete ? Number(totals.tax.toFixed(2)) : null,
         Number(policy.minimum_margin_percent || 0), plan.total,
         plan.complete ? 'Calculated from exact-match, fresh, verified offers and configured cost rules.' : 'Incomplete: see line-level sourcing and verification reasons.'],
      );
      const quotation = inserted.rows[0];
      for (const line of plan.lines) {
        const selected = line.recommended;
        const offer = selected?.offer;
        const cost = selected?.cost;
        await client.query(
          `INSERT INTO quotation_lines
            (quotation_id, tender_item_id, supplier_id, market_offer_id, description,
             quantity, unit, currency, unit_cost, quoted_unit_price, source_currency,
             exchange_rate, exchange_rate_source, exchange_rate_observed_at, delivery_cost, other_costs,
             tax_cost, margin_percent, line_total, price_verified, price_observed_at,
             price_source, price_source_url, match_confidence)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)`,
          [quotation.id, line.item.id, offer?.supplier_id || null, offer?.id || null,
           line.item.description, line.item.quantity, line.item.unit, currency,
           cost?.unitCost ?? null, cost?.quotedUnitPrice ?? null, offer?.currency || null,
           cost?.rate ?? null, cost?.rateSource ?? null, cost?.rateObservedAt ?? null,
           cost?.delivery ?? null, cost?.fees ?? null, cost?.tax ?? null,
           cost?.marginPercent ?? Number(policy.minimum_margin_percent || 0), cost?.lineTotal ?? null,
           Boolean(offer && cost), offer?.verified_at || null,
           offer ? `${offer.supplier_name || 'Supplier'} · ${offer.source_label || 'Connected source'}` : null,
           offer?.source_url || null, offer?.match_confidence ?? null],
        );
      }
      return quotation;
    });
    res.status(201).json({
      quotation: quote,
      pricedLines: plan.lines.filter((line) => line.recommended).length,
      totalLines: plan.lines.length,
      status: plan.status,
      cheapestMix: plan.cheapestMix,
      cheapestSingleSupplier: plan.singleSupplier,
      recommendedLines: plan.lines.map((line) => ({
        itemId: line.item.id,
        status: line.recommended ? 'ready' : 'needs_review',
        offer: line.recommended ? {
          id: line.recommended.offer.id,
          supplier_id: line.recommended.offer.supplier_id,
          supplier_name: line.recommended.offer.supplier_name,
          town: line.recommended.offer.town,
          branch: line.recommended.offer.branch,
          currency: line.recommended.offer.currency,
          source_label: line.recommended.offer.source_label,
          source_url: line.recommended.offer.source_url,
          verified_at: line.recommended.offer.verified_at,
        } : null,
        cost: line.recommended?.cost || null,
        reasons: line.recommended ? [] : [...new Set(line.candidates.flatMap((candidate) => candidate.reasons))],
      })),
      missing: plan.missing,
    });
  } catch (error) {
    next(error);
  }
});

app.post('/api/tenders/:tenderId/prepare-bid', requireTenderIQUser, async (req, res, next) => {
  try {
    const [tenderResult, policyResult, quoteResult, documentResult, connectorResult] = await Promise.all([
      query('SELECT * FROM tenders WHERE id = $1 AND organization_id = $2', [req.params.tenderId, req.user.organizationId]),
      query('SELECT * FROM bid_policies WHERE organization_id = $1', [req.user.organizationId]),
      query(
        `SELECT id, status, total, currency FROM quotations
         WHERE tender_id = $1 AND organization_id = $2 ORDER BY version DESC LIMIT 1`,
        [req.params.tenderId, req.user.organizationId],
      ),
      query(
        `SELECT COUNT(*)::int AS verified_count FROM company_documents
         WHERE organization_id = $1 AND verified = TRUE
           AND (expires_at IS NULL OR expires_at >= CURRENT_DATE)`,
        [req.user.organizationId],
      ),
      query("SELECT COUNT(*)::int AS connected_count FROM portal_connectors WHERE organization_id = $1 AND status = 'connected'", [req.user.organizationId]),
    ]);
    if (!tenderResult.rowCount) return res.status(404).json({ error: 'TENDER_NOT_FOUND' });
    const policy = policyResult.rows[0];
    const tender = tenderResult.rows[0];
    const latestQuote = quoteResult.rows[0];
    const reasons = [];
    if (!policy?.enabled) reasons.push('Auto-bid policy is not enabled for this organization.');
    if (!matchesSavedPreference(policy?.categories, tender.category)) reasons.push('Tender category is outside the company auto-bid policy.');
    if (!matchesSavedPreference(policy?.regions, tender.region)) reasons.push('Tender region is outside the company auto-bid policy.');
    if (tender.closing_at && new Date(tender.closing_at).getTime() <= Date.now()) reasons.push('Tender closing time has passed.');
    if (policy?.delivery_limit_days && tender.delivery_days && Number(tender.delivery_days) > Number(policy.delivery_limit_days)) reasons.push('Tender delivery period exceeds the company limit.');
    if (!latestQuote || latestQuote.status !== 'ready' || latestQuote.total === null) reasons.push('A complete quotation using verified current offers is not ready.');
    if (policy?.max_tender_value && latestQuote?.total && latestQuote.currency === policy.currency && Number(latestQuote.total) > Number(policy.max_tender_value)) reasons.push('Calculated tender total exceeds the company limit.');
    if (latestQuote && policy?.currency && latestQuote.currency !== policy.currency) reasons.push('Quotation currency does not match the company bid policy.');
    if (policy?.require_company_docs && Number(documentResult.rows[0]?.verified_count || 0) === 0) reasons.push('No verified company documents are available.');
    if (Number(connectorResult.rows[0]?.connected_count || 0) === 0) reasons.push('No connected tender portal is available for submission.');
    const notEligible = reasons.some((reason) => /outside the company auto-bid policy|closing time has passed|delivery period exceeds|exceeds the company limit/i.test(reason));
    res.json({
      tenderId: req.params.tenderId,
      status: notEligible ? 'not_eligible' : 'needs_review',
      canSubmit: false,
      reasons: reasons.length ? reasons : ['The submission adapter is not implemented in this scaffold.'],
      message: 'This scaffold prepares bids only; it does not submit to PRAZ or any tender portal.',
    });
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'INTERNAL_ERROR', message: 'The request could not be completed.' });
});

app.listen(port, () => {
  console.log(`Tender IQ AutoBid API listening on ${port}`);
});
