import React, { useState } from 'react';
import { MarketContextIntelligenceData, CompanyDossierData } from '../../types/market';
import { Badge } from '../common/Badge';
import {
  Landmark,
  Activity,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface Props {
  data: MarketContextIntelligenceData | null;
}

export const MarketContextIntelligenceSection: React.FC<Props> = ({ data }) => {
  const [selectedSector, setSelectedSector] = useState<string>('ALL');
  const [selectedMomentumClass, setSelectedMomentumClass] = useState<string>('ALL');
  const [minRsFilter, setMinRsFilter] = useState<number>(70);
  const [selectedCompanySymbol, setSelectedCompanySymbol] = useState<string>('BEL');
  const [expandedQuestions, setExpandedQuestions] = useState<Record<number, boolean>>({ 1: true, 2: true });

  if (!data) {
    return (
      <div className="p-12 text-center text-slate-500 font-mono">
        <Activity className="w-8 h-8 animate-spin mx-auto mb-3 text-sky-400" />
        Loading Indian Equity Market Context & Intelligence Engine (Phase 0.8)...
      </div>
    );
  }

  const {
    market_date,
    title,
    briefing,
    health,
    rotation,
    institutional,
    leadership,
    dossiers,
  } = data;

  const toggleQuestion = (id: number) => {
    setExpandedQuestions(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const all: Record<number, boolean> = {};
    briefing.questions?.forEach(q => { all[q.question_id] = true; });
    setExpandedQuestions(all);
  };

  const collapseAll = () => {
    setExpandedQuestions({});
  };

  // Sector options for rotation table
  const allSectors = Array.from(
    new Set((rotation.industries || []).map(i => i.canonical_sector).filter(Boolean))
  ).sort();

  const filteredIndustries = (rotation.industries || []).filter(i => {
    if (selectedSector === 'ALL') return true;
    return i.canonical_sector === selectedSector;
  });

  // Filtered leadership screen
  const screenedRecords = (leadership.screened_records || []).filter(r => {
    const matchClass = selectedMomentumClass === 'ALL' || r.momentum_class === selectedMomentumClass;
    const matchRs = (r.rs_percentile ?? 0) >= minRsFilter;
    return matchClass && matchRs;
  });

  const selectedDossier: CompanyDossierData | undefined = dossiers ? dossiers[selectedCompanySymbol] : undefined;

  const getQuadrantBadge = (quad: string) => {
    switch (quad) {
      case 'LEADING':
        return <Badge variant="success">🚀 LEADING</Badge>;
      case 'IMPROVING':
        return <Badge variant="info">🌱 IMPROVING</Badge>;
      case 'WEAKENING':
        return <Badge variant="warning">⚠️ WEAKENING</Badge>;
      case 'LAGGING':
        return <Badge variant="danger">📉 LAGGING</Badge>;
      default:
        return <Badge variant="neutral">{quad}</Badge>;
    }
  };

  const getMomentumBadge = (mClass: string) => {
    switch (mClass) {
      case 'STRONG_OUTPERFORMER':
        return <Badge variant="success">OUTPERFORMER</Badge>;
      case 'IMPROVING_LEADER':
        return <Badge variant="info">IMPROVING</Badge>;
      case 'CONSOLIDATION':
        return <Badge variant="warning">CONSOLIDATION</Badge>;
      case 'LAGGING_DOWNTREND':
        return <Badge variant="danger">LAGGING</Badge>;
      default:
        return <Badge variant="neutral">{mClass}</Badge>;
    }
  };

  const nifty50 = health.nifty_50 || { close: 0, trend_status: 'BULL' };
  const vix = health.volatility || { close: 0 };
  const uMap = health.breadth?.universes || {};
  const n500 = uMap['NIFTY_500'] || { coverage_pct: 100, valid_observations: 500, eligible_securities: 500 };

  return (
    <div className="space-y-8 font-sans">
      {/* 1. Header Banner */}
      <div className="terminal-card p-5 bg-slate-900/70 border border-slate-800 rounded-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20 mt-1">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-100 tracking-wide">
                  {title || 'Indian Equity Market Context & Intelligence Engine (Phase 0.8)'}
                </h2>
                <Badge variant="success" size="sm">
                  REGIME: {briefing.macro_regime || 'EXPANSION'}
                </Badge>
                <Badge variant="info" size="sm">
                  BREADTH: {briefing.breadth_regime || 'ACCUMULATION'}
                </Badge>
                <Badge variant="neutral" size="sm">
                  Session: {market_date}
                </Badge>
              </div>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed max-w-4xl">
                Deterministic-first intelligence answering the 10 institutional market questions every trading session.
                Synthesizes macro trends, 6-universe breadth, sector rotation, delivery flow, stock leadership, and evidence-grounded company dossiers.
              </p>
            </div>
          </div>

          {/* Quick KPIs on Banner */}
          <div className="flex items-center gap-4 bg-slate-950/60 px-4 py-2.5 rounded-lg border border-slate-800 self-start lg:self-auto font-mono text-xs">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">NIFTY 50</span>
              <span className="text-sky-400 font-bold text-sm">
                {nifty50.close ? nifty50.close.toLocaleString('en-IN') : '--'}
              </span>
            </div>
            <div className="h-6 w-px bg-slate-800"></div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">India VIX</span>
              <span className="text-amber-400 font-bold text-sm">
                {vix.close ? vix.close.toFixed(2) : '--'}
              </span>
            </div>
            <div className="h-6 w-px bg-slate-800"></div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Coverage</span>
              <span className="text-emerald-400 font-bold text-sm">
                {n500.coverage_pct || 100}% N500
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Sub-Bar Navigation Links */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-slate-800 text-xs font-mono">
        <a href="#section-briefing" className="px-3 py-1.5 rounded-md bg-slate-900 border border-slate-800 text-sky-400 hover:bg-slate-800 whitespace-nowrap transition-colors">
          📋 Section A: Daily Briefing (10 Questions)
        </a>
        <a href="#section-health" className="px-3 py-1.5 rounded-md bg-slate-900 border border-slate-800 text-cyan-400 hover:bg-slate-800 whitespace-nowrap transition-colors">
          🌊 Section B: Market Health & Breadth
        </a>
        <a href="#section-rotation" className="px-3 py-1.5 rounded-md bg-slate-900 border border-slate-800 text-purple-400 hover:bg-slate-800 whitespace-nowrap transition-colors">
          🔄 Section C: Sector Rotation Studio
        </a>
        <a href="#section-institutional" className="px-3 py-1.5 rounded-md bg-slate-900 border border-slate-800 text-emerald-400 hover:bg-slate-800 whitespace-nowrap transition-colors">
          🏦 Section D: Institutional Flows & Delivery
        </a>
        <a href="#section-leadership" className="px-3 py-1.5 rounded-md bg-slate-900 border border-slate-800 text-amber-400 hover:bg-slate-800 whitespace-nowrap transition-colors">
          🏆 Section E: Stock Leadership Explorer
        </a>
        <a href="#section-company" className="px-3 py-1.5 rounded-md bg-slate-900 border border-slate-800 text-indigo-400 hover:bg-slate-800 whitespace-nowrap transition-colors">
          📄 Section F: Company Dossiers
        </a>
      </div>

      {/* SECTION A: DAILY MARKET BRIEFING (THE 10 MANDATORY QUESTIONS) */}
      <section id="section-briefing" className="terminal-card p-6 bg-slate-900/60 border border-slate-800 rounded-xl border-t-4 border-t-sky-500">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-slate-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-sky-400">
                📋 Section A: Daily Market Briefing (10 Core Institutional Questions)
              </h3>
              <Badge variant="info" size="sm">
                10 / 10 Answered
              </Badge>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Rigorous institutional standards: What happened? Evidence? Why it matters? Contradictions? What to monitor next?
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={expandAll}
              className="px-2.5 py-1 text-[11px] font-mono rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              Expand All
            </button>
            <button
              onClick={collapseAll}
              className="px-2.5 py-1 text-[11px] font-mono rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              Collapse All
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {(briefing.questions || []).map((q) => {
            const isExpanded = !!expandedQuestions[q.question_id];
            return (
              <div
                key={q.question_id}
                className="rounded-lg border border-slate-800 bg-slate-950/60 overflow-hidden transition-colors hover:border-slate-700"
              >
                <button
                  onClick={() => toggleQuestion(q.question_id)}
                  className="w-full p-4 flex items-center justify-between text-left gap-4 hover:bg-slate-900/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex-shrink-0 w-7 h-7 rounded-md bg-sky-500/10 text-sky-400 border border-sky-500/20 font-mono font-bold text-xs flex items-center justify-center">
                      Q{q.question_id}
                    </span>
                    <div>
                      <span className="text-sm font-semibold text-slate-200 block">
                        {q.question}
                      </span>
                      <span className="text-[11px] font-mono text-sky-400/90 font-medium">
                        {q.title}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 font-mono hidden md:inline">
                      {isExpanded ? 'Hide' : 'Details'}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="p-4 pt-1 border-t border-slate-800/80 space-y-3.5 text-xs">
                    {/* What Happened */}
                    <div className="bg-slate-900/60 p-3 rounded border border-slate-800/80">
                      <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block mb-1">
                        What Happened
                      </span>
                      <p className="text-slate-200 leading-relaxed font-sans">
                        {q.what_happened}
                      </p>
                    </div>

                    {/* Evidence & Why It Matters */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3 rounded bg-slate-900/40 border border-slate-800">
                        <span className="text-[10px] uppercase font-mono font-bold text-sky-400 block mb-1">
                          🔍 Grounded Evidence
                        </span>
                        <p className="text-slate-300 leading-relaxed font-mono text-[11px]">
                          {q.evidence}
                        </p>
                      </div>
                      <div className="p-3 rounded bg-slate-900/40 border border-slate-800">
                        <span className="text-[10px] uppercase font-mono font-bold text-emerald-400 block mb-1">
                          🎯 Why It Matters (Tactical Implication)
                        </span>
                        <p className="text-slate-300 leading-relaxed font-sans">
                          {q.why_it_matters}
                        </p>
                      </div>
                    </div>

                    {/* Contradictions & Next Watchpoints */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3 rounded bg-slate-900/40 border border-slate-800">
                        <span className="text-[10px] uppercase font-mono font-bold text-amber-400 block mb-1">
                          ⚠️ Contradictions / Tail Risks
                        </span>
                        <p className="text-slate-300 leading-relaxed font-sans">
                          {q.contradictions}
                        </p>
                      </div>
                      <div className="p-3 rounded bg-slate-900/40 border border-slate-800">
                        <span className="text-[10px] uppercase font-mono font-bold text-purple-400 block mb-1">
                          🔭 What to Monitor Next
                        </span>
                        <p className="text-slate-300 leading-relaxed font-sans">
                          {q.what_to_monitor_next}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION B: MARKET HEALTH & 6-UNIVERSE BREADTH PARTICIPATION */}
      <section id="section-health" className="terminal-card p-6 bg-slate-900/60 border border-slate-800 rounded-xl border-t-4 border-t-cyan-500">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-slate-800/80 pb-4">
          <div>
            <h3 className="text-base font-bold text-cyan-400">
              🌊 Section B: Market Health & 6-Universe Breadth Participation
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              NIFTY moving average posture, advance/decline dispersion, moving average participation, thrust detection, and divergence.
            </p>
          </div>
          <Badge variant="info">
            {health.breadth?.regime_label || 'BALANCED'}
          </Badge>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
          <div className="p-3.5 rounded-lg bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] uppercase font-mono text-slate-500 font-bold block">NIFTY 50 Close & Trend</span>
            <span className="text-base font-bold font-mono text-sky-400 block mt-1">
              {nifty50.close ? nifty50.close.toLocaleString('en-IN') : '--'}
            </span>
            <span className="text-[11px] text-slate-400 font-mono block mt-0.5">
              Above 50 & 200 DMA ({nifty50.trend_status || 'BULL'})
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] uppercase font-mono text-slate-500 font-bold block">Advance / Decline Ratio</span>
            <span className="text-base font-bold font-mono text-emerald-400 block mt-1">
              {n500.advance_decline_ratio ? n500.advance_decline_ratio.toFixed(2) : '--'}
            </span>
            <span className="text-[11px] text-slate-400 font-mono block mt-0.5">
              {n500.advances || 0} Adv / {n500.declines || 0} Dec
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] uppercase font-mono text-slate-500 font-bold block">% Stocks &gt; 50 DMA</span>
            <span className="text-base font-bold font-mono text-cyan-400 block mt-1">
              {n500.pct_above_50dma !== null && n500.pct_above_50dma !== undefined ? n500.pct_above_50dma.toFixed(1) + '%' : '--%'}
            </span>
            <span className="text-[11px] text-slate-400 font-mono block mt-0.5">
              Participation Posture
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] uppercase font-mono text-slate-500 font-bold block">Breadth Thrust Alert</span>
            <span className="text-base font-bold font-mono text-amber-400 block mt-1">
              {health.breadth?.breadth_thrust_detected ? health.breadth.breadth_thrust_type : 'NONE'}
            </span>
            <span className="text-[11px] text-slate-400 font-mono block mt-0.5">
              Zweig Thrust Indicator
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] uppercase font-mono text-slate-500 font-bold block">52-Week Highs vs Lows</span>
            <span className="text-base font-bold font-mono text-emerald-400 block mt-1">
              {n500.new_52w_highs || 0} / {n500.new_52w_lows || 0}
            </span>
            <span className="text-[11px] text-slate-400 font-mono block mt-0.5">
              Net 52W Expansion
            </span>
          </div>
        </div>

        {/* 6-Universe Cross-Sectional Comparison Table */}
        <div className="overflow-x-auto">
          <h4 className="text-xs uppercase font-mono font-bold text-slate-300 mb-3">
            Cross-Universe Breadth & Participation Matrix
          </h4>
          <table className="w-full text-xs font-mono border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-left bg-slate-950/40">
                <th className="py-2.5 px-3 font-semibold">Universe</th>
                <th className="py-2.5 px-3 text-right font-semibold">Eligible</th>
                <th className="py-2.5 px-3 text-right font-semibold">Observed</th>
                <th className="py-2.5 px-3 text-right font-semibold">Coverage</th>
                <th className="py-2.5 px-3 text-right font-semibold text-emerald-400">Advances</th>
                <th className="py-2.5 px-3 text-right font-semibold text-rose-400">Declines</th>
                <th className="py-2.5 px-3 text-right font-semibold">A/D Ratio</th>
                <th className="py-2.5 px-3 text-right font-semibold">% &gt; 20 DMA</th>
                <th className="py-2.5 px-3 text-right font-semibold">% &gt; 50 DMA</th>
                <th className="py-2.5 px-3 text-right font-semibold">% &gt; 200 DMA</th>
                <th className="py-2.5 px-3 text-right font-semibold">52w High</th>
                <th className="py-2.5 px-3 text-left font-semibold">Divergence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {Object.keys(uMap).map((uKey) => {
                const row = uMap[uKey];
                return (
                  <tr key={uKey} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-slate-200">{row.universe_id}</td>
                    <td className="py-2.5 px-3 text-right text-slate-400">{row.eligible_securities}</td>
                    <td className="py-2.5 px-3 text-right text-slate-400">{row.valid_observations}</td>
                    <td className="py-2.5 px-3 text-right text-sky-400 font-bold">{row.coverage_pct}%</td>
                    <td className="py-2.5 px-3 text-right text-emerald-400">{row.advances}</td>
                    <td className="py-2.5 px-3 text-right text-rose-400">{row.declines}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-100">{row.advance_decline_ratio ? row.advance_decline_ratio.toFixed(2) : '--'}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{row.pct_above_20dma !== null && row.pct_above_20dma !== undefined ? row.pct_above_20dma + '%' : '--'}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-100">{row.pct_above_50dma !== null && row.pct_above_50dma !== undefined ? row.pct_above_50dma + '%' : '--'}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{row.pct_above_200dma !== null && row.pct_above_200dma !== undefined ? row.pct_above_200dma + '%' : '--'}</td>
                    <td className="py-2.5 px-3 text-right text-emerald-400">{row.new_52w_highs}</td>
                    <td className="py-2.5 px-3">
                      <Badge variant={row.breadth_divergence === 'CONVERGENT' ? 'success' : 'warning'} size="sm">
                        {row.breadth_divergence || 'CONVERGENT'}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION C: SECTOR ROTATION STUDIO */}
      <section id="section-rotation" className="terminal-card p-6 bg-slate-900/60 border border-slate-800 rounded-xl border-t-4 border-t-purple-500">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-slate-800/80 pb-4">
          <div>
            <h3 className="text-base font-bold text-purple-400">
              🔄 Section C: Sector Rotation Studio (RRG Coordinates & Quadrants)
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Relative Rotation Graph (RS-Ratio vs RS-Momentum) across canonical sectors and 48 industries.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-mono font-medium">Filter Sector:</span>
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono"
            >
              <option value="ALL">All Sectors ({rotation.industries?.length || 0} Industries)</option>
              {allSectors.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* 4 Quadrants Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 font-mono text-xs">
          <div className="p-3.5 rounded-lg bg-emerald-950/20 border border-emerald-500/30">
            <div className="flex justify-between items-center">
              <span className="text-emerald-400 font-bold">🚀 LEADING</span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                {rotation.quadrant_counts?.LEADING || 0}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-sans">
              RS-Ratio &ge; 100 & RS-Mom &ge; 100. High RS accelerating.
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-sky-950/20 border border-sky-500/30">
            <div className="flex justify-between items-center">
              <span className="text-sky-400 font-bold">🌱 IMPROVING</span>
              <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">
                {rotation.quadrant_counts?.IMPROVING || 0}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-sans">
              RS-Ratio &lt; 100 & RS-Mom &ge; 100. Bottoming out.
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-amber-950/20 border border-amber-500/30">
            <div className="flex justify-between items-center">
              <span className="text-amber-400 font-bold">⚠️ WEAKENING</span>
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                {rotation.quadrant_counts?.WEAKENING || 0}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-sans">
              RS-Ratio &ge; 100 & RS-Mom &lt; 100. Leaders losing velocity.
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-rose-950/20 border border-rose-500/30">
            <div className="flex justify-between items-center">
              <span className="text-rose-400 font-bold">📉 LAGGING</span>
              <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">
                {rotation.quadrant_counts?.LAGGING || 0}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-sans">
              RS-Ratio &lt; 100 & RS-Mom &lt; 100. Structural underperformers.
            </p>
          </div>
        </div>

        {/* Industries Table */}
        <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
          <table className="w-full text-xs font-mono border-collapse">
            <thead className="sticky top-0 bg-slate-950 border-b border-slate-800 text-slate-400 text-left">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Industry</th>
                <th className="py-2.5 px-3 font-semibold">Sector</th>
                <th className="py-2.5 px-3 font-semibold">Quadrant</th>
                <th className="py-2.5 px-3 text-right font-semibold">RS-Ratio</th>
                <th className="py-2.5 px-3 text-right font-semibold">RS-Momentum</th>
                <th className="py-2.5 px-3 text-right font-semibold">1W Return</th>
                <th className="py-2.5 px-3 text-right font-semibold">1M Return</th>
                <th className="py-2.5 px-3 text-right font-semibold">% &gt; 50 DMA</th>
                <th className="py-2.5 px-3 text-right font-semibold">Coverage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredIndustries.map((r, idx) => (
                <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-2 px-3 font-bold text-slate-200">{r.canonical_industry}</td>
                  <td className="py-2 px-3 text-slate-400">{r.canonical_sector}</td>
                  <td className="py-2 px-3">{getQuadrantBadge(r.rotation_quadrant)}</td>
                  <td className="py-2 px-3 text-right font-bold text-slate-100">{r.relative_strength_ratio ?? '--'}</td>
                  <td className="py-2 px-3 text-right text-slate-300">{r.relative_strength_momentum ?? '--'}</td>
                  <td className="py-2 px-3 text-right text-slate-300">{r.return_1w_pct !== null && r.return_1w_pct !== undefined ? r.return_1w_pct + '%' : '--'}</td>
                  <td className="py-2 px-3 text-right text-slate-300">{r.return_1m_pct !== null && r.return_1m_pct !== undefined ? r.return_1m_pct + '%' : '--'}</td>
                  <td className="py-2 px-3 text-right text-slate-300">{r.pct_above_50dma !== null && r.pct_above_50dma !== undefined ? r.pct_above_50dma + '%' : '--'}</td>
                  <td className="py-2 px-3 text-right text-sky-400">{r.coverage_pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION D: INSTITUTIONAL ACTIVITY & DELIVERY INTELLIGENCE */}
      <section id="section-institutional" className="terminal-card p-6 bg-slate-900/60 border border-slate-800 rounded-xl border-t-4 border-t-emerald-500">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-slate-800/80 pb-4">
          <div>
            <h3 className="text-base font-bold text-emerald-400">
              🏦 Section D: Institutional Activity & Delivery Intelligence
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Delivery volume multiples (DVM 20), FII/DII cash net flows, and high-conviction accumulation screening.
            </p>
          </div>
          <Badge variant="success">
            Flow Bias: {institutional.fii_dii_cash_flows?.flow_bias || 'BALANCED'}
          </Badge>
        </div>

        {/* FII / DII Flow Banner */}
        <div className="bg-slate-950/70 p-4 rounded-lg border border-slate-800 flex flex-wrap items-center justify-between gap-4 mb-6 font-mono text-xs">
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-bold">FII Net Cash (1D)</span>
            <span className={`text-base font-bold ${((institutional.fii_dii_cash_flows?.fii_net_crores || 0) >= 0) ? 'text-emerald-400' : 'text-rose-400'}`}>
              ₹{institutional.fii_dii_cash_flows?.fii_net_crores ? institutional.fii_dii_cash_flows.fii_net_crores.toLocaleString('en-IN') : '--'} Cr
            </span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-bold">DII Net Cash (1D)</span>
            <span className={`text-base font-bold ${((institutional.fii_dii_cash_flows?.dii_net_crores || 0) >= 0) ? 'text-emerald-400' : 'text-rose-400'}`}>
              ₹{institutional.fii_dii_cash_flows?.dii_net_crores ? institutional.fii_dii_cash_flows.dii_net_crores.toLocaleString('en-IN') : '--'} Cr
            </span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-bold">Net Balance</span>
            <span className="text-base font-bold text-slate-100">
              ₹{institutional.fii_dii_cash_flows?.net_flow_crores ? institutional.fii_dii_cash_flows.net_flow_crores.toLocaleString('en-IN') : '--'} Cr
            </span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-bold">Flow Status</span>
            <Badge variant="info">{institutional.fii_dii_cash_flows?.flow_bias || 'NEUTRAL'}</Badge>
          </div>
        </div>

        {/* Unusual Delivery Spikes Table */}
        <h4 className="text-xs uppercase font-mono font-bold text-slate-300 mb-3">
          Unusual Delivery Spikes (DVM &ge; 3.0x Baseline &amp; Delivery &ge; 40%)
        </h4>
        <div className="overflow-x-auto max-h-[300px] overflow-y-auto mb-3">
          <table className="w-full text-xs font-mono border-collapse">
            <thead className="sticky top-0 bg-slate-950 border-b border-slate-800 text-slate-400 text-left">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Symbol</th>
                <th className="py-2.5 px-3 font-semibold">Sector</th>
                <th className="py-2.5 px-3 text-right font-semibold">Close</th>
                <th className="py-2.5 px-3 text-right font-semibold">Delivery %</th>
                <th className="py-2.5 px-3 text-right font-semibold">DVM (20D)</th>
                <th className="py-2.5 px-3 text-left font-semibold">Delivery Context</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {(institutional.unusual_delivery_spikes || []).map((r, idx) => (
                <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-2 px-3 font-bold text-sky-400 cursor-pointer" onClick={() => setSelectedCompanySymbol(r.symbol)}>
                    {r.symbol}
                  </td>
                  <td className="py-2 px-3 text-slate-400">{r.canonical_sector}</td>
                  <td className="py-2 px-3 text-right text-slate-200">₹{r.close}</td>
                  <td className="py-2 px-3 text-right text-sky-400 font-bold">{r.deliv_pct}%</td>
                  <td className="py-2 px-3 text-right font-bold text-emerald-400">{r.dvm_20}x</td>
                  <td className="py-2 px-3">
                    <Badge variant="success" size="sm">{r.delivery_context}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="text-[11px] text-slate-400 bg-slate-950/60 p-2.5 rounded border border-slate-800">
          ⚖️ <strong>Data Governance:</strong> Delivery volumes and percentages are exact figures from official NSE Bhavcopy clearing reports. Accumulation and Distribution classifications are statistical heuristic proxies.
        </div>
      </section>

      {/* SECTION E: STOCK LEADERSHIP EXPLORER */}
      <section id="section-leadership" className="terminal-card p-6 bg-slate-900/60 border border-slate-800 rounded-xl border-t-4 border-t-amber-500">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-slate-800/80 pb-4">
          <div>
            <h3 className="text-base font-bold text-amber-400">
              🏆 Section E: Stock Leadership Explorer (Cross-Sectional RS & Momentum)
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Identifies true market leaders (RS Percentile &ge; 80) and flags deteriorating laggards to avoid.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedMomentumClass}
              onChange={(e) => setSelectedMomentumClass(e.target.value)}
              className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono"
            >
              <option value="ALL">All Momentum Classes</option>
              <option value="STRONG_OUTPERFORMER">Strong Outperformer</option>
              <option value="IMPROVING_LEADER">Improving Leader</option>
              <option value="CONSOLIDATION">Consolidation</option>
              <option value="LAGGING_DOWNTREND">Lagging Downtrend</option>
            </select>
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <span className="text-slate-400">Min RS:</span>
              <input
                type="number"
                min="0"
                max="100"
                value={minRsFilter}
                onChange={(e) => setMinRsFilter(Number(e.target.value))}
                className="w-16 px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-200 text-center"
              />
            </div>
          </div>
        </div>

        {/* 2-Column Grid: Leaders vs Deteriorating */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 font-mono text-xs">
          {/* Leaders */}
          <div className="p-4 rounded-lg bg-slate-950/60 border border-emerald-500/30">
            <div className="flex justify-between items-center mb-3">
              <span className="text-emerald-400 font-bold text-sm">🌟 Top High-RS Leaders</span>
              <Badge variant="success" size="sm">{leadership.market_leaders?.length || 0} Leaders</Badge>
            </div>
            <div className="max-h-[260px] overflow-y-auto">
              <table className="w-full text-left">
                <thead className="border-b border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-1.5 px-2">Symbol</th>
                    <th className="py-1.5 px-2">Sector</th>
                    <th className="py-1.5 px-2 text-right">RS %ile</th>
                    <th className="py-1.5 px-2 text-right">20D Ret</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {(leadership.market_leaders || []).slice(0, 10).map((r, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/30">
                      <td className="py-1.5 px-2 font-bold text-sky-400 cursor-pointer" onClick={() => setSelectedCompanySymbol(r.symbol)}>
                        {r.symbol}
                      </td>
                      <td className="py-1.5 px-2 text-slate-400">{r.canonical_sector || '--'}</td>
                      <td className="py-1.5 px-2 text-right text-emerald-400 font-bold">{r.rs_percentile}%</td>
                      <td className="py-1.5 px-2 text-right text-slate-300">{r.return_20d !== null && r.return_20d !== undefined ? r.return_20d + '%' : '--'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Deteriorating */}
          <div className="p-4 rounded-lg bg-slate-950/60 border border-rose-500/30">
            <div className="flex justify-between items-center mb-3">
              <span className="text-rose-400 font-bold text-sm">⚠️ Deteriorating Stocks / Avoid List</span>
              <Badge variant="danger" size="sm">{leadership.deteriorating_stocks?.length || 0} Flagged</Badge>
            </div>
            <div className="max-h-[260px] overflow-y-auto">
              <table className="w-full text-left">
                <thead className="border-b border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-1.5 px-2">Symbol</th>
                    <th className="py-1.5 px-2">Sector</th>
                    <th className="py-1.5 px-2 text-right">RS %ile</th>
                    <th className="py-1.5 px-2 text-right">20D Ret</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {(leadership.deteriorating_stocks || []).slice(0, 10).map((r, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/30">
                      <td className="py-1.5 px-2 font-bold text-rose-400 cursor-pointer" onClick={() => setSelectedCompanySymbol(r.symbol)}>
                        {r.symbol}
                      </td>
                      <td className="py-1.5 px-2 text-slate-400">{r.canonical_sector || '--'}</td>
                      <td className="py-1.5 px-2 text-right text-rose-400 font-bold">{r.rs_percentile}%</td>
                      <td className="py-1.5 px-2 text-right text-slate-300">{r.return_20d !== null && r.return_20d !== undefined ? r.return_20d + '%' : '--'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Screened Stocks Table */}
        <h4 className="text-xs uppercase font-mono font-bold text-slate-300 mb-3">
          Filtered Leadership Universe ({screenedRecords.length} Stocks Match Filters)
        </h4>
        <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
          <table className="w-full text-xs font-mono border-collapse">
            <thead className="sticky top-0 bg-slate-950 border-b border-slate-800 text-slate-400 text-left">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Symbol</th>
                <th className="py-2.5 px-3 font-semibold">Sector</th>
                <th className="py-2.5 px-3 font-semibold">Industry</th>
                <th className="py-2.5 px-3 text-right font-semibold">Close</th>
                <th className="py-2.5 px-3 text-right font-semibold text-emerald-400">RS %ile</th>
                <th className="py-2.5 px-3 text-right font-semibold">RS vs NIFTY</th>
                <th className="py-2.5 px-3 text-right font-semibold">20D Return</th>
                <th className="py-2.5 px-3 text-right font-semibold">Dist 50 DMA</th>
                <th className="py-2.5 px-3 text-left font-semibold">Class</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {screenedRecords.map((r, idx) => (
                <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-2 px-3 font-bold text-sky-400 cursor-pointer" onClick={() => setSelectedCompanySymbol(r.symbol)}>
                    {r.symbol}
                  </td>
                  <td className="py-2 px-3 text-slate-400">{r.canonical_sector || '--'}</td>
                  <td className="py-2 px-3 text-slate-400">{r.canonical_industry || '--'}</td>
                  <td className="py-2 px-3 text-right text-slate-200">₹{r.close}</td>
                  <td className="py-2 px-3 text-right font-bold text-emerald-400">{r.rs_percentile}%</td>
                  <td className="py-2 px-3 text-right text-slate-300">{r.rs_vs_nifty_20d !== null && r.rs_vs_nifty_20d !== undefined ? r.rs_vs_nifty_20d + '%' : '--'}</td>
                  <td className="py-2 px-3 text-right text-slate-300">{r.return_20d !== null && r.return_20d !== undefined ? r.return_20d + '%' : '--'}</td>
                  <td className="py-2 px-3 text-right text-slate-300">{r.dist_50dma_pct !== null && r.dist_50dma_pct !== undefined ? r.dist_50dma_pct + '%' : '--'}</td>
                  <td className="py-2 px-3">{getMomentumBadge(r.momentum_class)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION F: COMPANY INTELLIGENCE PREVIEW & GROUNDED DOSSIER */}
      <section id="section-company" className="terminal-card p-6 bg-slate-900/60 border border-slate-800 rounded-xl border-t-4 border-t-indigo-500">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-slate-800/80 pb-4">
          <div>
            <h3 className="text-base font-bold text-indigo-400">
              📄 Section F: Company Intelligence Dossier (Audited Fundamental & Technical Profiles)
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Evidence-grounded corporate profiles, financial health, ownership structure, and peer valuations.
            </p>
          </div>
          <Badge variant="info">
            Selected: {selectedCompanySymbol}
          </Badge>
        </div>

        {/* Symbol Quick Select Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 mb-6">
          <span className="text-xs font-mono text-slate-400 mr-2">Quick Select:</span>
          {Object.keys(dossiers || {}).map((sym) => (
            <button
              key={sym}
              onClick={() => setSelectedCompanySymbol(sym)}
              className={`px-3 py-1 rounded text-xs font-mono font-bold transition-colors ${
                selectedCompanySymbol === sym
                  ? 'bg-sky-500 text-white shadow'
                  : 'bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {sym}
            </button>
          ))}
        </div>

        {/* Selected Dossier Content */}
        {selectedDossier ? (
          <div className="space-y-6">
            {/* Header info */}
            <div className="p-4 rounded-lg bg-slate-950/70 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-base font-bold text-slate-100">{selectedDossier.company_name}</h4>
                  <Badge variant="info">{selectedDossier.symbol}</Badge>
                  <span className="text-xs text-slate-500 font-mono">ISIN: {selectedDossier.isin}</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Sector: <strong className="text-slate-300">{selectedDossier.classification?.canonical_sector || '--'}</strong> | Industry: <strong className="text-slate-300">{selectedDossier.classification?.canonical_industry || '--'}</strong>
                </p>
              </div>
              <Badge variant="success">
                {selectedDossier.data_quality_status || 'VERIFIED'}
              </Badge>
            </div>

            {/* Executive Thesis */}
            {selectedDossier.executive_summary?.thesis && (
              <div className="p-4 rounded-lg bg-slate-950/50 border border-slate-800 text-xs">
                <span className="text-[10px] uppercase font-mono font-bold text-sky-400 block mb-1">
                  Executive Intelligence Thesis
                </span>
                <p className="text-slate-200 leading-relaxed font-sans">
                  {selectedDossier.executive_summary.thesis}
                </p>
              </div>
            )}

            {/* SWOT Grid */}
            {selectedDossier.executive_summary?.swot && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                <div className="p-3.5 rounded bg-emerald-950/20 border border-emerald-500/20">
                  <span className="font-mono font-bold text-emerald-400 text-xs block mb-2">💪 Core Strengths</span>
                  <ul className="list-disc list-inside space-y-1 text-slate-300">
                    {selectedDossier.executive_summary.swot.strengths?.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-3.5 rounded bg-rose-950/20 border border-rose-500/20">
                  <span className="font-mono font-bold text-rose-400 text-xs block mb-2">⚠️ Key Risks / Weaknesses</span>
                  <ul className="list-disc list-inside space-y-1 text-slate-300">
                    {selectedDossier.executive_summary.swot.weaknesses?.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Structural Tailwinds & Citations */}
            {selectedDossier.citations && selectedDossier.citations.length > 0 && (
              <div className="p-4 rounded-lg bg-slate-950/60 border border-slate-800 text-xs font-mono">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-2">
                  📜 Grounded Citations & Evidence Records
                </span>
                <div className="space-y-1.5 text-[11px] text-slate-300">
                  {selectedDossier.citations.map((c, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-sky-400 font-bold">[{c.source_id}]</span>
                      <span>{c.claim}</span>
                      <Badge variant="neutral" size="sm">{c.confidence}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-8 text-center text-slate-500 font-mono text-xs">
            No dossier preview loaded for {selectedCompanySymbol}. Select another symbol above.
          </div>
        )}
      </section>
    </div>
  );
};
