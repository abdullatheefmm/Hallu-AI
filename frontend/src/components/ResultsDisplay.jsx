// import { motion, AnimatePresence } from 'framer-motion';
// import { CheckCircle2, XCircle, HelpCircle, AlertTriangle, ChevronDown, ExternalLink } from 'lucide-react';
// import { useState } from 'react';

// export default function ResultsDisplay({ results }) {
//   if (!results) return null;

//   const { answer, results: claimsVerdicts, score } = results;
//   const hallucinationScore = (score?.hallucination_score || 0) * 100;
  
//   let scoreClass = "good";
//   if (hallucinationScore > 20 && hallucinationScore <= 60) {
//     scoreClass = "warning";
//   } else if (hallucinationScore > 60) {
//     scoreClass = "bad";
//   }

//   return (
//     <motion.div 
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.6 }}
//       className="results-container"
//     >
//       {/* Generated Answer */}
//       <div className="card">
//         <h2 className="card-title">
//           <span className="ai-badge">AI</span>
//           Generated Answer
//         </h2>
//         <div className="answer-content">
//           {answer || "No answer generated."}
//         </div>
//       </div>

//       <div className="stats-grid">
//         {/* Hallucination Score Card */}
//         <div className={`score-card ${scoreClass}`}>
//           <h3 className="score-title">Hallucination Score</h3>
//           <div className="score-content">
//             <motion.span 
//               initial={{ scale: 0 }}
//               animate={{ scale: 1 }}
//               transition={{ type: "spring", stiffness: 100, delay: 0.2 }}
//               className="score-value"
//             >
//               {hallucinationScore.toFixed(0)}
//             </motion.span>
//             <span className="score-percent">%</span>
//           </div>
//           <p className="score-desc">
//             {hallucinationScore === 0 ? "Factually consistent" : "Potential hallucinations detected"}
//           </p>
//         </div>

//         {/* Breakdown Stats */}
//         <div className="breakdown-grid">
//           <StatCard icon={<CheckCircle2 size={32} color="var(--success-icon)" />} title="Supported" count={score?.supported || 0} />
//           <StatCard icon={<XCircle size={32} color="var(--error-icon)" />} title="Refuted" count={score?.refuted || 0} />
//           <StatCard icon={<HelpCircle size={32} color="var(--unknown-icon)" />} title="Unknown" count={score?.unknown || 0} />
//         </div>
//       </div>

//       {/* Claims Breakdown */}
//       <div className="card">
//         <h3 className="card-title claims-header">
//           <AlertTriangle size={24} className="claims-header-icon" /> Fact Check Breakdown
//         </h3>
        
//         <div className="claims-list">
//           {claimsVerdicts && claimsVerdicts.length > 0 ? (
//             claimsVerdicts.map((claimObj, idx) => (
//               <ClaimRow key={idx} claim={results.claims[idx]} verdict={claimObj} index={idx} />
//             ))
//           ) : (
//             <p>No factual claims extracted.</p>
//           )}
//         </div>
//       </div>
//     </motion.div>
//   );
// }

// function StatCard({ icon, title, count }) {
//   return (
//     <div className="stat-box">
//       {icon}
//       <span className="count">{count}</span>
//       <span className="title">{title}</span>
//     </div>
//   );
// }

// function ClaimRow({ claim, verdict, index }) {
//   const [isOpen, setIsOpen] = useState(false);
  
//   let Icon = HelpCircle;
//   let statusClass = "unknown";
  
//   if (verdict?.verdict === "SUPPORTED") {
//     Icon = CheckCircle2;
//     statusClass = "supported";
//   } else if (verdict?.verdict === "REFUTED") {
//     Icon = XCircle;
//     statusClass = "refuted";
//   }

//   const verdictColorMap = {
//     "SUPPORTED": "var(--success-icon)",
//     "REFUTED": "var(--error-icon)",
//     "NOT_ENOUGH_INFO": "var(--unknown-icon)"
//   };

//   return (
//     <motion.div 
//       initial={{ opacity: 0, x: -20 }}
//       animate={{ opacity: 1, x: 0 }}
//       transition={{ delay: index * 0.1 }}
//       className={`claim-row ${statusClass}`}
//     >
//       <button 
//         onClick={() => setIsOpen(!isOpen)}
//         className="claim-button"
//       >
//         <div className="claim-title-wrapper">
//           <Icon size={24} className="claim-icon" />
//           <span className="claim-text">{claim}</span>
//         </div>
//         <ChevronDown size={20} className={`chevron ${isOpen ? 'open' : ''}`} />
//       </button>
      
//       <AnimatePresence>
//         {isOpen && (
//           <motion.div
//             initial={{ height: 0, opacity: 0 }}
//             animate={{ height: 'auto', opacity: 1 }}
//             exit={{ height: 0, opacity: 0 }}
//             style={{ overflow: 'hidden' }}
//           >
//             <div className="claim-details">
//               <div className="claim-detail-item">
//                 <span className="detail-label">Verdict:</span> 
//                 <span className="detail-value">{verdict?.verdict || "UNKNOWN"}</span>
//               </div>
//               {verdict?.confidence !== undefined && (
//                 <div className="claim-detail-item">
//                   <span className="detail-label">Confidence:</span> 
//                   <span className="detail-value">{(verdict.confidence * 100).toFixed(0)}%</span>
//                 </div>
//               )}

//               {/* Multi-Model Breakdown */}
//               {verdict?.model_breakdown && Object.keys(verdict.model_breakdown).length > 0 && (
//                 <div className="model-breakdown">
//                   <span className="detail-label">Model Consensus:</span>
//                   <div className="model-breakdown-grid">
//                     {Object.entries(verdict.model_breakdown).map(([model, v]) => (
//                       <div key={model} className="model-pill-row">
//                         <span className="model-name">{model.split("-").slice(0, 2).join(" ")}</span>
//                         <span 
//                           className="model-verdict-pill"
//                           style={{ color: verdictColorMap[v] || "var(--text-secondary)" }}
//                         >
//                           {v}
//                         </span>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}
              
//               {verdict?.sources && verdict.sources.length > 0 && (
//                 <div className="sources-container">
//                   <span className="source-title">Sources used for verification:</span>
//                   {verdict.sources.map((source, i) => (
//                     <a key={i} href={source.url} target="_blank" rel="noopener noreferrer" className="source-link">
//                       <ExternalLink className="source-link-icon" />
//                       {(() => {
//                         try { return new URL(source.url).hostname; } catch { return source.url; }
//                       })()}
//                     </a>
//                   ))}
//                 </div>
//               )}
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </motion.div>
//   );
// }









import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2, XCircle, HelpCircle, AlertTriangle,
  ChevronDown, ExternalLink, Download, AlertOctagon,
  Shield, ShieldAlert, ShieldCheck,
} from 'lucide-react';
import { useState, useMemo } from 'react';

// ─── Source credibility ──────────────────────────────────────────────────────
const HIGH_TRUST_DOMAINS = [
  'gov', 'edu', 'bbc.com', 'reuters.com', 'apnews.com', 'nature.com',
  'who.int', 'cdc.gov', 'nih.gov', 'nytimes.com', 'theguardian.com',
  'washingtonpost.com', 'economist.com', 'scientificamerican.com',
];
const MED_TRUST_DOMAINS = [
  'wikipedia.org', 'britannica.com', 'forbes.com', 'bloomberg.com',
  'techcrunch.com', 'wired.com', 'cnbc.com', 'bbc.co.uk',
];

function getCredibility(url) {
  try {
    const hostname = new URL(url).hostname.replace('www.', '');
    const tld = hostname.split('.').pop();
    if (HIGH_TRUST_DOMAINS.some((d) => hostname.endsWith(d) || tld === d))
      return { label: 'High Trust', color: 'var(--success-icon)', Icon: ShieldCheck };
    if (MED_TRUST_DOMAINS.some((d) => hostname.endsWith(d)))
      return { label: 'Medium Trust', color: 'var(--warning-icon)', Icon: Shield };
    return { label: 'Unverified', color: 'var(--unknown-icon)', Icon: ShieldAlert };
  } catch {
    return { label: 'Unverified', color: 'var(--unknown-icon)', Icon: ShieldAlert };
  }
}

// ─── Answer diff highlighting ────────────────────────────────────────────────
function HighlightedAnswer({ answer, claims, verdicts }) {
  if (!answer) return <span>{answer || 'No answer generated.'}</span>;

  // Build segments: find claim phrases in the answer and colour them
  let remaining = answer;
  const segments = [];
  let key = 0;

  // Sort by position in the text so we don't double-match
  const matches = [];
  (claims || []).forEach((claim, idx) => {
    if (!claim) return;
    const pos = remaining.indexOf(claim);
    if (pos !== -1) matches.push({ pos, claim, verdict: verdicts?.[idx] });
  });
  matches.sort((a, b) => a.pos - b.pos);

  let cursor = 0;
  for (const { pos, claim, verdict } of matches) {
    if (pos < cursor) continue; // skip overlaps
    if (pos > cursor) segments.push(<span key={key++}>{answer.slice(cursor, pos)}</span>);
    const cls =
      verdict?.verdict === 'SUPPORTED'
        ? 'highlight-supported'
        : verdict?.verdict === 'REFUTED'
        ? 'highlight-refuted'
        : 'highlight-unknown';
    segments.push(
      <mark key={key++} className={cls} title={verdict?.verdict || 'UNVERIFIED'}>
        {claim}
      </mark>
    );
    cursor = pos + claim.length;
  }
  if (cursor < answer.length) segments.push(<span key={key++}>{answer.slice(cursor)}</span>);

  return <>{segments.length ? segments : answer}</>;
}

// ─── PDF Export ──────────────────────────────────────────────────────────────
function exportToPDF(results) {
  const { answer, claims, results: claimsVerdicts, score, global_sources } = results;
  const halluScore = ((score?.hallucination_score || 0) * 100).toFixed(0);

  const rows = (claimsVerdicts || [])
    .map((v, i) => {
      const claim = claims?.[i] || '—';
      const verdict = v?.verdict || '—';
      const conf = v?.confidence !== undefined ? `${(v.confidence * 100).toFixed(0)}%` : '—';
      const color =
        verdict === 'SUPPORTED' ? '#16a34a' : verdict === 'REFUTED' ? '#dc2626' : '#64748b';
      return `<tr>
        <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px">${claim}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;color:${color};font-weight:700">${verdict}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px">${conf}</td>
      </tr>`;
    })
    .join('');

  const sourcesList = (global_sources || [])
    .map((s) => `<li style="font-size:12px;margin-bottom:4px"><a href="${s.url}">[${s.id}] ${s.url}</a></li>`)
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>HalluAI Report</title>
  <style>
    body{font-family:system-ui,sans-serif;padding:40px;color:#0f172a;max-width:800px;margin:0 auto}
    h1{font-size:28px;font-weight:800;background:linear-gradient(to right,#9333ea,#3b82f6);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
    h2{font-size:18px;font-weight:700;margin-top:32px;margin-bottom:12px;color:#0f172a}
    .score{font-size:48px;font-weight:800;color:${
      Number(halluScore) === 0 ? '#22c55e' : Number(halluScore) > 60 ? '#ef4444' : '#eab308'
    }}
    table{width:100%;border-collapse:collapse;margin-top:8px}
    th{text-align:left;padding:10px 12px;background:#f8fafc;font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:#64748b}
    p{line-height:1.7;color:#475569;font-size:14px}
    footer{margin-top:40px;font-size:11px;color:#94a3b8;border-top:1px solid #e2e8f0;padding-top:12px}
  </style>
</head>
<body>
  <h1>HalluAI Fact-Check Report</h1>
  <p style="color:#64748b;font-size:13px">Generated ${new Date().toLocaleString()}</p>

  <h2>Hallucination Score</h2>
  <div class="score">${halluScore}%</div>
  <p>${
    Number(halluScore) === 0
      ? '✅ All extracted claims were verified and supported by evidence.'
      : `⚠️ ${score?.refuted || 0} claim(s) refuted · ${score?.unknown || 0} unverifiable · ${score?.supported || 0} supported`
  }</p>

  <h2>Generated Answer</h2>
  <p>${answer || '—'}</p>

  <h2>Claim-by-Claim Breakdown</h2>
  <table>
    <thead><tr><th>Claim</th><th>Verdict</th><th>Confidence</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>

  ${
    sourcesList
      ? `<h2>Sources</h2><ol style="padding-left:20px">${sourcesList}</ol>`
      : ''
  }

  <footer>Report generated by HalluAI · Multi-agent hallucination detection system</footer>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `halluai-report-${Date.now()}.html`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Skeleton placeholder ────────────────────────────────────────────────────
function ClaimSkeleton({ index }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06 }}
      className="claim-skeleton"
    >
      <div className="skeleton-icon" />
      <div className="skeleton-lines">
        <div className="skeleton-line long" />
        <div className="skeleton-line short" />
      </div>
    </motion.div>
  );
}

// ─── Main export ─────────────────────────────────────────────────────────────
export default function ResultsDisplay({ results, liveClaimsData, isLive }) {
  // Live progressive view
  if (isLive && liveClaimsData) {
    return <LiveClaimsView liveClaimsData={liveClaimsData} />;
  }

  if (!results) return null;

  const { answer, results: claimsVerdicts, score, claims, global_sources } = results;
  const hallucinationScore = (score?.hallucination_score || 0) * 100;

  let scoreClass = 'good';
  if (hallucinationScore > 20 && hallucinationScore <= 60) scoreClass = 'warning';
  else if (hallucinationScore > 60) scoreClass = 'bad';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="results-container"
    >
      {/* Generated Answer with diff highlighting */}
      <div className="card">
        <h2 className="card-title">
          <span className="ai-badge">AI</span>
          Generated Answer
          <span className="answer-legend">
            <span className="legend-dot supported" /> Supported
            <span className="legend-dot refuted" /> Refuted
            <span className="legend-dot unknown" /> Unknown
          </span>
        </h2>
        <div className="answer-content">
          <HighlightedAnswer answer={answer} claims={claims} verdicts={claimsVerdicts} />
        </div>
      </div>

      <div className="stats-grid">
        {/* Score card */}
        <div className={`score-card ${scoreClass}`}>
          <h3 className="score-title">Hallucination Score</h3>
          <div className="score-content">
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 100, delay: 0.2 }}
              className="score-value"
            >
              {hallucinationScore.toFixed(0)}
            </motion.span>
            <span className="score-percent">%</span>
          </div>
          <p className="score-desc">
            {hallucinationScore === 0
              ? 'Factually consistent'
              : 'Potential hallucinations detected'}
          </p>
        </div>

        {/* Breakdown */}
        <div className="breakdown-grid">
          <StatCard
            icon={<CheckCircle2 size={32} color="var(--success-icon)" />}
            title="Supported"
            count={score?.supported || 0}
          />
          <StatCard
            icon={<XCircle size={32} color="var(--error-icon)" />}
            title="Refuted"
            count={score?.refuted || 0}
          />
          <StatCard
            icon={<HelpCircle size={32} color="var(--unknown-icon)" />}
            title="Unknown"
            count={score?.unknown || 0}
          />
        </div>
      </div>

      {/* Claims breakdown */}
      <div className="card">
        <div className="claims-toolbar">
          <h3 className="card-title claims-header">
            <AlertTriangle size={24} className="claims-header-icon" />
            Fact Check Breakdown
          </h3>
          <button className="export-btn" onClick={() => exportToPDF(results)}>
            <Download size={16} />
            Export Report
          </button>
        </div>

        <div className="claims-list">
          {claimsVerdicts && claimsVerdicts.length > 0 ? (
            claimsVerdicts.map((claimObj, idx) => (
              <ClaimRow
                key={idx}
                claim={claims?.[idx]}
                verdict={claimObj}
                index={idx}
              />
            ))
          ) : (
            <p>No factual claims extracted.</p>
          )}
        </div>
      </div>

      {/* Sources */}
      {global_sources && global_sources.length > 0 && (
        <div className="card">
          <h3 className="card-title">
            <ExternalLink size={20} style={{ marginRight: '0.75rem' }} />
            Citation Index
          </h3>
          <div className="citation-list">
            {global_sources.map((src) => {
              const cred = getCredibility(src.url);
              const CIcon = cred.Icon;
              return (
                <a
                  key={src.id}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="citation-item"
                >
                  <span className="citation-id">[{src.id}]</span>
                  <span className="citation-url">
                    {(() => {
                      try {
                        return new URL(src.url).hostname;
                      } catch {
                        return src.url;
                      }
                    })()}
                  </span>
                  <span className="credibility-badge" style={{ color: cred.color }}>
                    <CIcon size={12} style={{ marginRight: '3px' }} />
                    {cred.label}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}

// ─── Live progressive view ────────────────────────────────────────────────────
function LiveClaimsView({ liveClaimsData }) {
  const { answer, claims, verdicts, totalClaims } = liveClaimsData;
  const verified = verdicts.filter(Boolean).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="results-container"
    >
      {answer && (
        <div className="card">
          <h2 className="card-title">
            <span className="ai-badge">AI</span>Generated Answer
          </h2>
          <div className="answer-content">{answer}</div>
        </div>
      )}

      <div className="card">
        <div className="live-header">
          <h3 className="card-title" style={{ margin: 0 }}>
            <AlertTriangle size={20} className="claims-header-icon" />
            Verifying Claims
          </h3>
          <span className="live-counter">
            {verified} / {totalClaims} checked
          </span>
        </div>

        {/* Progress bar */}
        <div className="live-progress-bar">
          <motion.div
            className="live-progress-fill"
            animate={{ width: `${totalClaims > 0 ? (verified / totalClaims) * 100 : 0}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        <div className="claims-list" style={{ marginTop: '1rem' }}>
          {Array.from({ length: totalClaims }).map((_, idx) => {
            const claim = claims[idx];
            const verdict = verdicts[idx];
            if (verdict) {
              return <ClaimRow key={idx} claim={claim} verdict={verdict} index={idx} />;
            }
            if (claim) {
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="claim-skeleton"
                >
                  <div className="skeleton-spinner" />
                  <span className="skeleton-claim-text">{claim}</span>
                </motion.div>
              );
            }
            return <ClaimSkeleton key={idx} index={idx} />;
          })}
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ icon, title, count }) {
  return (
    <div className="stat-box">
      {icon}
      <span className="count">{count}</span>
      <span className="title">{title}</span>
    </div>
  );
}

function ClaimRow({ claim, verdict, index }) {
  const [isOpen, setIsOpen] = useState(false);

  let Icon = HelpCircle;
  let statusClass = 'unknown';

  if (verdict?.verdict === 'SUPPORTED') {
    Icon = CheckCircle2;
    statusClass = 'supported';
  } else if (verdict?.verdict === 'REFUTED') {
    Icon = XCircle;
    statusClass = 'refuted';
  }

  // Model disagreement detection
  const modelBreakdown = verdict?.model_breakdown || {};
  const modelVerdicts = Object.values(modelBreakdown);
  const uniqueVerdicts = new Set(modelVerdicts);
  const isContested = modelVerdicts.length > 1 && uniqueVerdicts.size > 1;

  const verdictColorMap = {
    SUPPORTED: 'var(--success-icon)',
    REFUTED: 'var(--error-icon)',
    NOT_ENOUGH_INFO: 'var(--unknown-icon)',
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08 }}
      className={`claim-row ${statusClass}`}
    >
      <button onClick={() => setIsOpen(!isOpen)} className="claim-button">
        <div className="claim-title-wrapper">
          <Icon size={24} className="claim-icon" />
          <span className="claim-text">{claim}</span>
          {isContested && (
            <span className="contested-badge" title="Models disagreed on this claim">
              <AlertOctagon size={14} />
              Contested
            </span>
          )}
        </div>
        <ChevronDown size={20} className={`chevron ${isOpen ? 'open' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden' }}
          >
            <div className="claim-details">
              <div className="claim-detail-item">
                <span className="detail-label">Verdict:</span>
                <span className="detail-value">{verdict?.verdict || 'UNKNOWN'}</span>
              </div>
              {verdict?.confidence !== undefined && (
                <div className="claim-detail-item">
                  <span className="detail-label">Confidence:</span>
                  <span className="detail-value">
                    {(verdict.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              )}

              {/* Confidence arc */}
              {verdict?.confidence !== undefined && (
                <ConfidenceArc value={verdict.confidence} verdict={verdict.verdict} />
              )}

              {/* Model breakdown */}
              {Object.keys(modelBreakdown).length > 0 && (
                <div className="model-breakdown">
                  <span className="detail-label">
                    Model Consensus{isContested ? ' ⚠️ Disputed' : ''}:
                  </span>
                  <div className="model-breakdown-grid">
                    {Object.entries(modelBreakdown).map(([model, v]) => (
                      <div key={model} className="model-pill-row">
                        <span className="model-name">
                          {model.split('-').slice(0, 2).join(' ')}
                        </span>
                        <span
                          className="model-verdict-pill"
                          style={{ color: verdictColorMap[v] || 'var(--text-secondary)' }}
                        >
                          {v}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sources with credibility */}
              {verdict?.sources && verdict.sources.length > 0 && (
                <div className="sources-container">
                  <span className="source-title">Sources used for verification:</span>
                  {verdict.sources.map((source, i) => {
                    const cred = getCredibility(source.url);
                    const CIcon = cred.Icon;
                    return (
                      <a
                        key={i}
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="source-link"
                      >
                        <ExternalLink className="source-link-icon" />
                        <span>
                          {(() => {
                            try {
                              return new URL(source.url).hostname;
                            } catch {
                              return source.url;
                            }
                          })()}
                        </span>
                        <span
                          className="source-credibility"
                          style={{ color: cred.color }}
                        >
                          <CIcon size={11} style={{ marginRight: '2px' }} />
                          {cred.label}
                        </span>
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Confidence arc (SVG radial) ─────────────────────────────────────────────
function ConfidenceArc({ value, verdict }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value));
  const dash = pct * circ;
  const color =
    verdict === 'SUPPORTED'
      ? 'var(--success-icon)'
      : verdict === 'REFUTED'
      ? 'var(--error-icon)'
      : 'var(--unknown-icon)';

  return (
    <div className="confidence-arc-wrapper">
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle
          cx="36" cy="36" r={r}
          fill="none"
          stroke="var(--border-color)"
          strokeWidth="6"
        />
        <motion.circle
          cx="36" cy="36" r={r}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${circ}`}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          transform="rotate(-90 36 36)"
        />
        <text
          x="36" y="40"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill={color}
        >
          {(pct * 100).toFixed(0)}%
        </text>
      </svg>
      <span className="arc-label">Confidence</span>
    </div>
  );
}