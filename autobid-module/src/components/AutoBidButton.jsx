import { ArrowUpRight, Bot } from 'lucide-react';

/**
 * Add this button to Tender IQ's existing navigation and connect onClick to its router.
 * Example: <AutoBidButton onClick={() => navigate('/autobid')} />
 */
export default function AutoBidButton({ onClick, active = false, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`autobid-entry ${active ? 'autobid-entry-active' : ''} ${className}`}
    >
      <span className="autobid-entry-icon"><Bot size={18} strokeWidth={2.2} /></span>
      <span className="autobid-entry-copy">
        <span>AutoBid &amp; Quotations</span>
        <small>Local pricing and bid prep</small>
      </span>
      <ArrowUpRight size={15} className="autobid-entry-arrow" />
    </button>
  );
}
