// import { useState, useRef, useEffect } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { Search, Loader2, UploadCloud, Sparkles } from 'lucide-react';

// const EXAMPLE_QUERIES = [
//   "What are the health benefits of drinking coffee daily?",
//   "What is the exact GDP of India in 2025 compared to Germany?",
//   "Who is the current CEO of OpenAI and what was their previous role?",
//   "What were the key outcomes of the G20 summit in late 2025?",
// ];

// export default function QueryInput({ onAnalyze, onUpload, isLoading, streamStatus }) {
//   const [query, setQuery] = useState('');
//   const [isDragging, setIsDragging] = useState(false);
//   const fileInputRef = useRef(null);
//   const inputRef = useRef(null);

//   // Cmd+Enter / Ctrl+Enter to submit
//   useEffect(() => {
//     const handleGlobalKey = (e) => {
//       if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
//         if (query.trim() && !isLoading) {
//           onAnalyze(query);
//         }
//       }
//     };
//     window.addEventListener('keydown', handleGlobalKey);
//     return () => window.removeEventListener('keydown', handleGlobalKey);
//   }, [query, isLoading, onAnalyze]);

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (query.trim() && !isLoading) onAnalyze(query);
//   };

//   const handleExampleClick = (example) => {
//     setQuery(example);
//     inputRef.current?.focus();
//   };

//   const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
//   const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };

//   const handleDrop = (e) => {
//     e.preventDefault();
//     setIsDragging(false);
//     if (isLoading) return;
//     const file = e.dataTransfer.files[0];
//     if (
//       file &&
//       (file.type === 'application/pdf' ||
//         file.type === 'text/plain' ||
//         file.name.endsWith('.pdf') ||
//         file.name.endsWith('.txt'))
//     ) {
//       onUpload(file);
//     } else {
//       alert('Please upload a valid PDF or TXT file.');
//     }
//   };

//   const handleFileInput = (e) => {
//     if (isLoading) return;
//     const file = e.target.files[0];
//     if (file) onUpload(file);
//   };

//   return (
//     <motion.div
//       initial={{ opacity: 0, scale: 0.9 }}
//       animate={{ opacity: 1, scale: 1 }}
//       transition={{ delay: 0.2, duration: 0.5 }}
//       className="query-input-wrapper"
//     >
//       <form onSubmit={handleSubmit} className="query-form">
//         <div className="search-icon">
//           <Search size={20} />
//         </div>
//         <input
//           ref={inputRef}
//           type="text"
//           value={query}
//           onChange={(e) => setQuery(e.target.value)}
//           placeholder="Ask a question or enter text to verify..."
//           disabled={isLoading}
//           className="query-input"
//         />
//         <div className="submit-group">
//           {!isLoading && (
//             <span className="kbd-hint">
//               <kbd>⌘</kbd><kbd>↵</kbd>
//             </span>
//           )}
//           <button
//             type="submit"
//             disabled={isLoading || !query.trim()}
//             className="query-submit-btn"
//           >
//             {isLoading ? <Loader2 size={20} className="animate-spin" /> : 'Analyze'}
//           </button>
//         </div>
//       </form>

//       {/* Example query suggestions — shown only when idle */}
//       <AnimatePresence>
//         {!isLoading && !query && (
//           <motion.div
//             initial={{ opacity: 0, y: -8 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: -8 }}
//             transition={{ duration: 0.3 }}
//             className="example-queries"
//           >
//             <span className="example-label">
//               <Sparkles size={13} style={{ marginRight: '4px' }} />
//               Try an example:
//             </span>
//             <div className="example-chips">
//               {EXAMPLE_QUERIES.map((q, i) => (
//                 <button
//                   key={i}
//                   className="example-chip"
//                   onClick={() => handleExampleClick(q)}
//                   type="button"
//                 >
//                   {q}
//                 </button>
//               ))}
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       <div
//         className={`upload-zone ${isDragging ? 'drag-active' : ''}`}
//         onDragOver={handleDragOver}
//         onDragLeave={handleDragLeave}
//         onDrop={handleDrop}
//         onClick={() => fileInputRef.current?.click()}
//       >
//         <input
//           type="file"
//           ref={fileInputRef}
//           onChange={handleFileInput}
//           accept=".txt,.pdf,application/pdf,text/plain"
//           style={{ display: 'none' }}
//         />
//         <div className="upload-content">
//           <UploadCloud size={40} className="upload-icon" />
//           <p>Drag and drop a PDF or TXT file here</p>
//           <span style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
//             or click to browse
//           </span>
//         </div>
//       </div>

//       {isLoading && (
//         <motion.div
//           initial={{ opacity: 0, y: -10 }}
//           animate={{ opacity: 1, y: 0 }}
//           className="stream-status-container"
//         >
//           <Loader2 size={24} className="animate-spin stream-status-icon" />
//           <div className="stream-status-text">
//             {streamStatus?.status === 'initializing' && 'Waking up agents...'}
//             {streamStatus?.status === 'generating_answer' &&
//               'Generator Agent is writing the initial response...'}
//             {streamStatus?.status === 'extracting_claims' &&
//               'Claim Agent is extracting verifiable facts...'}
//             {streamStatus?.status === 'retrieving_evidence' &&
//               `Retrieving evidence for claim ${streamStatus.claim_index + 1} of ${streamStatus.total_claims}...`}
//             {streamStatus?.status === 'fact_checking' &&
//               `Fact-checking claim ${streamStatus.claim_index + 1} of ${streamStatus.total_claims}...`}
//             {streamStatus?.status === 'calculating_score' &&
//               'Judge Agent is reviewing verdicts...'}
//             {!streamStatus && 'Agents are working... This might take a few seconds.'}
//           </div>
//         </motion.div>
//       )}
//     </motion.div>
//   );
// }


















import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Loader2, Sparkles } from 'lucide-react';

const EXAMPLE_QUERIES = [
  "What are the health benefits of drinking coffee daily?",
  "What is the exact GDP of India in 2025 compared to Germany?",
  "Who is the current CEO of OpenAI and what was their previous role?",
  "What were the key outcomes of the G20 summit in late 2025?",
];

export default function QueryInput({ onAnalyze, isLoading, streamStatus }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    const handleGlobalKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        if (query.trim() && !isLoading) onAnalyze(query);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [query, isLoading, onAnalyze]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim() && !isLoading) onAnalyze(query);
  };

  const handleExampleClick = (example) => {
    setQuery(example);
    inputRef.current?.focus();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      className="query-input-wrapper"
    >
      <form onSubmit={handleSubmit} className="query-form">
        <div className="search-icon">
          <Search size={20} />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask a question or enter text to verify..."
          disabled={isLoading}
          className="query-input"
        />
        <div className="submit-group">
          {!isLoading && (
            <span className="kbd-hint">
              <kbd>⌘</kbd><kbd>↵</kbd>
            </span>
          )}
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="query-submit-btn"
          >
            {isLoading ? <Loader2 size={20} className="animate-spin" /> : 'Analyze'}
          </button>
        </div>
      </form>

      <AnimatePresence>
        {!isLoading && !query && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="example-queries"
          >
            <span className="example-label">
              <Sparkles size={13} style={{ marginRight: '4px' }} />
              Try an example:
            </span>
            <div className="example-chips">
              {EXAMPLE_QUERIES.map((q, i) => (
                <button
                  key={i}
                  className="example-chip"
                  onClick={() => handleExampleClick(q)}
                  type="button"
                >
                  {q}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="stream-status-container"
        >
          <Loader2 size={24} className="animate-spin stream-status-icon" />
          <div className="stream-status-text">
            {streamStatus?.status === 'initializing' && 'Waking up agents...'}
            {streamStatus?.status === 'generating_answer' && 'Generator Agent is writing the initial response...'}
            {streamStatus?.status === 'extracting_claims' && 'Claim Agent is extracting verifiable facts...'}
            {streamStatus?.status === 'retrieving_evidence' && `Retrieving evidence for claim ${streamStatus.claim_index + 1} of ${streamStatus.total_claims}...`}
            {streamStatus?.status === 'fact_checking' && `Fact-checking claim ${streamStatus.claim_index + 1} of ${streamStatus.total_claims}...`}
            {streamStatus?.status === 'calculating_score' && 'Judge Agent is reviewing verdicts...'}
            {!streamStatus && 'Agents are working... This might take a few seconds.'}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}