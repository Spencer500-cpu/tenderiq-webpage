function asDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function rateFor(from, to, rates, maxAgeHours, now) {
  if (from === to) return { rate: 1, source: 'same currency' };
  const cutoff = now.getTime() - maxAgeHours * 60 * 60 * 1000;
  const found = rates
    .filter((row) => row.base_currency === from && row.quote_currency === to)
    .filter((row) => {
      const observedAt = asDate(row.observed_at);
      const validUntil = asDate(row.valid_until);
      return observedAt && observedAt.getTime() >= cutoff && observedAt <= now && (!validUntil || validUntil > now);
    })
    .sort((a, b) => new Date(b.observed_at).getTime() - new Date(a.observed_at).getTime())[0];
  return found ? { rate: Number(found.rate), source: found.source, observedAt: found.observed_at } : null;
}

function checkOffer(item, offer, policy, targetCurrency, rates, now, targetLocation) {
  const reasons = [];
  const verifiedAt = asDate(offer.verified_at);
  if (!offer.verified) reasons.push('Supplier price is not verified.');
  if (!offer.exact_match || Number(offer.match_confidence || 0) < 99) reasons.push('Exact item specification is not confirmed.');
  if (!verifiedAt || verifiedAt > now || verifiedAt.getTime() < now.getTime() - Number(policy.max_price_age_hours || 24) * 3600000) reasons.push('Price confirmation is stale or missing.');
  if (offer.valid_until && new Date(offer.valid_until).getTime() <= now.getTime()) reasons.push('Supplier price has expired.');
  if (offer.unit !== item.unit) reasons.push('Supplier unit does not match the tender unit.');
  if (policy.require_verified_stock !== false && (offer.stock_quantity === null || offer.stock_quantity === undefined || Number(offer.stock_quantity) < Number(item.quantity))) reasons.push('Required quantity is not confirmed in stock.');
  if (!offer.delivery_confirmed || offer.delivery_cost === null || offer.delivery_cost === undefined) reasons.push('Delivered cost to the tender location is not confirmed.');
  if (!offer.delivery_location || String(offer.delivery_location).trim().toLowerCase() !== String(targetLocation || '').trim().toLowerCase()) reasons.push('Supplier has not confirmed delivery to this tender location.');
  if (policy.delivery_limit_days && (offer.delivery_days === null || offer.delivery_days === undefined || Number(offer.delivery_days) > Number(policy.delivery_limit_days))) reasons.push('Supplier delivery time exceeds the tender or company limit.');
  if (!offer.other_costs_confirmed || offer.other_costs === null || offer.other_costs === undefined) reasons.push('Additional supplier fees or a confirmed zero-fee amount are missing.');
  if (offer.tax_included === null || offer.tax_included === undefined) reasons.push('Tax treatment is not confirmed.');
  if (offer.tax_included === false && (policy.tax_rate_percent === null || policy.tax_rate_percent === undefined)) reasons.push('Tax rate is not configured for tax-exclusive prices.');

  const conversion = rateFor(offer.currency, targetCurrency, rates, Number(policy.max_price_age_hours || 24), now);
  if (!conversion) reasons.push(`No current ${offer.currency} to ${targetCurrency} rate is configured.`);

  return { eligible: reasons.length === 0, reasons, conversion };
}

function calculateOfferCost(item, offer, policy, conversion) {
  const exchange = conversion.rate;
  const quantity = Number(item.quantity);
  const unitCost = Number(offer.unit_price) * exchange;
  const goods = unitCost * quantity;
  const delivery = Number(offer.delivery_cost) * exchange;
  const fees = Number(offer.other_costs) * exchange;
  const taxRate = offer.tax_included ? 0 : Number(policy.tax_rate_percent || 0) / 100;
  const tax = (goods + delivery + fees) * taxRate;
  const landedCost = goods + delivery + fees + tax;
  const margin = Number(policy.minimum_margin_percent || 0) / 100;
  if (margin < 0 || margin >= 1) return null;
  const totalWithMargin = landedCost / (1 - margin);
  const lineUnit = totalWithMargin / quantity;
  return {
    unitCost,
    goods,
    delivery,
    fees,
    tax,
    landedCost,
    lineTotal: Number(totalWithMargin.toFixed(2)),
    quotedUnitPrice: Number(lineUnit.toFixed(4)),
    marginPercent: Number(policy.minimum_margin_percent || 0),
    rate: exchange,
    rateSource: conversion.source,
    rateObservedAt: conversion.observedAt || null,
  };
}

function candidateFor(item, offer, policy, targetCurrency, rates, now, targetLocation) {
  const check = checkOffer(item, offer, policy, targetCurrency, rates, now, targetLocation);
  if (!check.eligible) return { offer, eligible: false, reasons: check.reasons };
  const cost = calculateOfferCost(item, offer, policy, check.conversion);
  if (!cost) return { offer, eligible: false, reasons: ['Configured margin must be between 0 and 99.99 percent.'] };
  return { offer, eligible: true, cost };
}

export function buildQuotePlan({ items, offers, policy = {}, rates = [], currency = 'USD', targetLocation = '', now = new Date() }) {
  const lines = items.map((item) => {
    const itemOffers = offers.filter((offer) => String(offer.tender_item_id) === String(item.id));
    const candidates = itemOffers.map((offer) => candidateFor(item, offer, policy, currency, rates, now, targetLocation));
    const eligible = candidates.filter((candidate) => candidate.eligible).sort((a, b) => a.cost.lineTotal - b.cost.lineTotal);
    return { item, candidates, recommended: eligible[0] || null };
  });

  const complete = lines.length > 0 && lines.every((line) => line.recommended);
  const cheapestMix = complete ? {
    total: Number(lines.reduce((sum, line) => sum + line.recommended.cost.lineTotal, 0).toFixed(2)),
    currency,
    lines: lines.map((line) => ({ itemId: line.item.id, offerId: line.recommended.offer.id, supplier: line.recommended.offer.supplier_name, total: line.recommended.cost.lineTotal })),
  } : null;

  let singleSupplier = null;
  if (complete) {
    const suppliers = [...new Set(offers.map((offer) => offer.supplier_id).filter(Boolean).map(String))];
    const plans = suppliers.map((supplierId) => {
      const picked = lines.map((line) => line.candidates
        .filter((candidate) => candidate.eligible && String(candidate.offer.supplier_id) === supplierId)
        .sort((a, b) => a.cost.lineTotal - b.cost.lineTotal)[0]);
      if (picked.some((candidate) => !candidate)) return null;
      return {
        supplierId,
        supplier: picked[0].offer.supplier_name,
        total: Number(picked.reduce((sum, candidate) => sum + candidate.cost.lineTotal, 0).toFixed(2)),
        currency,
        offerIds: picked.map((candidate) => candidate.offer.id),
      };
    }).filter(Boolean).sort((a, b) => a.total - b.total);
    singleSupplier = plans[0] || null;
  }

  const missing = lines.flatMap((line) => {
    if (line.recommended) return [];
    const uniqueReasons = [...new Set(line.candidates.flatMap((candidate) => candidate.reasons))];
    return [{ itemId: line.item.id, description: line.item.description, reasons: uniqueReasons.length ? uniqueReasons : ['No supplier offers are connected for this line.'] }];
  });

  return {
    currency,
    lines,
    complete,
    status: complete ? 'ready' : 'needs_review',
    cheapestMix,
    singleSupplier,
    missing,
    total: complete ? cheapestMix.total : null,
  };
}
