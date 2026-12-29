import { useState } from 'react';
import { ArrowRight, Bell, CircleHelp, LayoutDashboard, Search, Settings2 } from 'lucide-react';
import AutoBidButton from './components/AutoBidButton.jsx';
import AutoBidModule from './components/AutoBidModule.jsx';

export default function App() {
  const [moduleOpen, setModuleOpen] = useState(false);
  if (moduleOpen) return <AutoBidModule onBack={() => setModuleOpen(false)} />;

  return (
    <div className="preview-host">
      <aside className="preview-sidebar">
        <div className="sidebar-brand"><div className="brand-symbol">t<span>i</span></div><div><strong>tender<span>IQ</span></strong><small>Procurement workspace</small></div></div>
        <div className="sidebar-section-label">MAIN MENU</div>
        <button className="preview-nav-item"><LayoutDashboard size={17} />Dashboard</button>
        <button className="preview-nav-item"><Search size={17} />Find tenders</button>
        <div className="preview-nav-label">NEW MODULE</div>
        <AutoBidButton active onClick={() => setModuleOpen(true)} />
        <div className="sidebar-grow" />
        <div className="preview-hint"><strong>Button integration preview</strong><span>This is where the AutoBid &amp; Quotations entry can sit in the existing Tender IQ navigation.</span></div>
        <button className="preview-nav-item"><Settings2 size={17} />Settings</button>
      </aside>
      <main className="preview-main">
        <header className="preview-topbar"><div className="breadcrumbs"><span>Workspace</span><ArrowRight size={14} /><strong>Dashboard</strong></div><div className="topbar-right"><button className="topbar-icon" aria-label="Help"><CircleHelp size={17} /></button><button className="topbar-icon" aria-label="Notifications"><Bell size={17} /></button><div className="topbar-avatar">TW</div></div></header>
        <section className="preview-body">
          <div className="preview-welcome"><div><div className="eyebrow">TENDER IQ WORKSPACE</div><h1>Good morning</h1><p>Find, manage and prepare for procurement opportunities.</p></div></div>
          <div className="preview-demo-card"><div className="preview-demo-icon"><LayoutDashboard size={22} /></div><div><strong>Existing Tender IQ dashboard</strong><p>The AutoBid module opens from the navigation button on the left.</p></div><button className="button button-primary" onClick={() => setModuleOpen(true)}>Open AutoBid &amp; Quotations <ArrowRight size={16} /></button></div>
          <div className="preview-label">Existing product areas</div>
          <div className="preview-grid"><div className="preview-tile"><Search size={18} /><strong>Tender discovery</strong><span>Saved filters and matching opportunities</span></div><div className="preview-tile"><LayoutDashboard size={18} /><strong>Bid pipeline</strong><span>Track your opportunities and progress</span></div><div className="preview-tile preview-tile-highlight"><Settings2 size={18} /><strong>AutoBid &amp; Quotations</strong><span>New module · opens from the nav button</span></div></div>
        </section>
      </main>
    </div>
  );
}
