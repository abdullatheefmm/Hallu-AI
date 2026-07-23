// import { useState, useEffect, useCallback } from 'react';
// import HeroSection from './components/HeroSection';
// import QueryInput from './components/QueryInput';
// import ResultsDisplay from './components/ResultsDisplay';
// import HistorySidebar from './components/HistorySidebar';
// import { ThemeProvider } from './components/ThemeContext';
// import { History } from 'lucide-react';
// import './App.css';

// function App() {
//   const [isLoading, setIsLoading] = useState(false);
//   const [results, setResults] = useState(null);
//   const [error, setError] = useState(null);
//   const [history, setHistory] = useState([]);
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const [streamStatus, setStreamStatus] = useState(null);

//   // Progressive rendering: claims pushed live as they are verified
//   const [liveClaimsData, setLiveClaimsData] = useState(null);

//   // Update browser tab title based on result
//   useEffect(() => {
//     if (results?.score) {
//       const refuted = results.score.refuted || 0;
//       const unknown = results.score.unknown || 0;
//       if (refuted > 0) {
//         document.title = `(${refuted} refuted) HalluAI`;
//       } else if (unknown > 0) {
//         document.title = `(${unknown} unknown) HalluAI`;
//       } else {
//         document.title = '✓ HalluAI — All claims supported';
//       }
//     } else if (isLoading) {
//       document.title = 'Analyzing... HalluAI';
//     } else {
//       document.title = 'HalluAI Detection';
//     }
//   }, [results, isLoading]);

//   // Keyboard shortcut: Escape clears results
//   useEffect(() => {
//     const handleKeyDown = (e) => {
//       if (e.key === 'Escape' && results && !isLoading) {
//         setResults(null);
//         setLiveClaimsData(null);
//         document.title = 'HalluAI Detection';
//       }
//     };
//     window.addEventListener('keydown', handleKeyDown);
//     return () => window.removeEventListener('keydown', handleKeyDown);
//   }, [results, isLoading]);

//   useEffect(() => {
//     fetchHistory();
//   }, []);

//   const fetchHistory = async () => {
//     try {
//       const response = await fetch('http://localhost:8000/history');
//       if (response.ok) {
//         const data = await response.json();
//         setHistory(data.history || []);
//       }
//     } catch (err) {
//       console.error("Failed to fetch history", err);
//     }
//   };

//   const handleAnalyze = useCallback(async (query) => {
//     setIsLoading(true);
//     setError(null);
//     setResults(null);
//     setLiveClaimsData(null);
//     setStreamStatus({ status: "initializing" });

//     // Mutable refs for accumulation inside SSE closure
//     let accumulatedClaims = [];
//     let accumulatedVerdicts = [];
//     let totalClaims = 0;
//     let generatedAnswer = '';

//     const eventSource = new EventSource(
//       `http://localhost:8000/stream?query=${encodeURIComponent(query)}`
//     );

//     eventSource.onmessage = (event) => {
//       try {
//         const data = JSON.parse(event.data);

//         if (data.status === 'error') {
//           setError(data.detail || 'An error occurred during analysis.');
//           setIsLoading(false);
//           setStreamStatus(null);
//           setLiveClaimsData(null);
//           eventSource.close();
//           return;
//         }

//         if (data.status === 'complete') {
//           setResults(data);
//           setLiveClaimsData(null);
//           setIsLoading(false);
//           setStreamStatus(null);
//           fetchHistory();
//           eventSource.close();
//           return;
//         }

//         // Capture answer text as soon as extraction begins
//         if (data.answer) generatedAnswer = data.answer;

//         // Init skeleton placeholders when total count is known
//         if (
//           (data.status === 'retrieving_evidence' || data.status === 'fact_checking') &&
//           data.total_claims
//         ) {
//           totalClaims = data.total_claims;
//           if (accumulatedClaims.length === 0) {
//             accumulatedClaims = new Array(totalClaims).fill(null);
//             accumulatedVerdicts = new Array(totalClaims).fill(null);
//           }
//           const idx = data.claim_index;
//           if (data.claim) accumulatedClaims[idx] = data.claim;

//           setLiveClaimsData({
//             answer: generatedAnswer,
//             claims: [...accumulatedClaims],
//             verdicts: [...accumulatedVerdicts],
//             totalClaims,
//           });
//         }

//         // Push verdict as each claim finishes
//         if (data.status === 'fact_checked' && data.claim_index !== undefined) {
//           const idx = data.claim_index;
//           accumulatedVerdicts[idx] = data.verdict;
//           if (data.claim) accumulatedClaims[idx] = data.claim;

//           setLiveClaimsData({
//             answer: generatedAnswer,
//             claims: [...accumulatedClaims],
//             verdicts: [...accumulatedVerdicts],
//             totalClaims,
//           });
//         }

//         setStreamStatus(data);
//       } catch (err) {
//         console.error('Error parsing SSE data', err);
//       }
//     };

//     eventSource.onerror = (err) => {
//       console.error('EventSource failed:', err);
//       setError('Connection to the server stream failed.');
//       setIsLoading(false);
//       setStreamStatus(null);
//       setLiveClaimsData(null);
//       eventSource.close();
//     };
//   }, []);

//   const handleUpload = async (file) => {
//     setIsLoading(true);
//     setError(null);
//     setResults(null);
//     setLiveClaimsData(null);

//     const formData = new FormData();
//     formData.append('file', file);

//     try {
//       const response = await fetch('http://localhost:8000/upload', {
//         method: 'POST',
//         body: formData,
//       });

//       if (!response.ok) {
//         let msg = 'Failed to upload document.';
//         try {
//           const errData = await response.json();
//           msg = errData.detail || msg;
//         } catch (e) {}
//         throw new Error(msg);
//       }

//       const data = await response.json();
//       setResults(data);
//       fetchHistory();
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleSelectHistory = (historyItem) => {
//     setResults({
//       answer: historyItem.answer || 'Displaying results from history log.',
//       claims: historyItem.results.map((r) => r.claim || 'Fact-checked claim'),
//       results: historyItem.results,
//       score: historyItem.score,
//       global_sources: historyItem.global_sources || [],
//     });
//     setLiveClaimsData(null);
//     if (window.innerWidth < 768) setIsSidebarOpen(false);
//   };

//   return (
//     <ThemeProvider>
//       <div className="app-layout">
//         {!isSidebarOpen && (
//           <button
//             className="history-toggle-open"
//             onClick={() => setIsSidebarOpen(true)}
//             aria-label="Open History"
//           >
//             <History size={20} />
//           </button>
//         )}

//         <HistorySidebar
//           isOpen={isSidebarOpen}
//           toggleSidebar={() => setIsSidebarOpen(false)}
//           history={history}
//           onSelectHistory={handleSelectHistory}
//         />

//         <div className={`main-content ${isSidebarOpen ? 'sidebar-open' : ''}`}>
//           <div className="app-container">
//             <HeroSection />

//             <QueryInput
//               onAnalyze={handleAnalyze}
//               onUpload={handleUpload}
//               isLoading={isLoading}
//               streamStatus={streamStatus}
//             />

//             {error && (
//               <div className="error-message">
//                 <p>{error}</p>
//               </div>
//             )}

//             {/* Live progressive results while streaming */}
//             {isLoading && liveClaimsData && (
//               <ResultsDisplay liveClaimsData={liveClaimsData} isLive={true} />
//             )}

//             {/* Final complete results */}
//             {results && !isLoading && (
//               <ResultsDisplay results={results} isLive={false} />
//             )}

//             {results && !isLoading && (
//               <p className="keyboard-hint">
//                 Press <kbd>Esc</kbd> to clear results
//               </p>
//             )}
//           </div>
//         </div>
//       </div>
//     </ThemeProvider>
//   );
// }

// export default App;
































import { useState, useEffect, useCallback } from 'react';
import HeroSection from './components/HeroSection';
import QueryInput from './components/QueryInput';
import ResultsDisplay from './components/ResultsDisplay';
import HistorySidebar from './components/HistorySidebar';
import { ThemeProvider } from './components/ThemeContext';
import { History } from 'lucide-react';
import './App.css';

function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [streamStatus, setStreamStatus] = useState(null);

  // Progressive rendering: claims pushed live as they are verified
  const [liveClaimsData, setLiveClaimsData] = useState(null);

  // Update browser tab title based on result
  useEffect(() => {
    if (results?.score) {
      const refuted = results.score.refuted || 0;
      const unknown = results.score.unknown || 0;
      if (refuted > 0) {
        document.title = `(${refuted} refuted) HalluAI`;
      } else if (unknown > 0) {
        document.title = `(${unknown} unknown) HalluAI`;
      } else {
        document.title = '✓ HalluAI — All claims supported';
      }
    } else if (isLoading) {
      document.title = 'Analyzing... HalluAI';
    } else {
      document.title = 'HalluAI Detection';
    }
  }, [results, isLoading]);

  // Keyboard shortcut: Escape clears results
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && results && !isLoading) {
        setResults(null);
        setLiveClaimsData(null);
        document.title = 'HalluAI Detection';
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [results, isLoading]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch('http://localhost:8000/history');
      if (response.ok) {
        const data = await response.json();
        setHistory(data.history || []);
      }
    } catch (err) {
      console.error("Failed to fetch history", err);
    }
  };

  const handleAnalyze = useCallback(async (query) => {
    setIsLoading(true);
    setError(null);
    setResults(null);
    setLiveClaimsData(null);
    setStreamStatus({ status: "initializing" });

    // Mutable refs for accumulation inside SSE closure
    let accumulatedClaims = [];
    let accumulatedVerdicts = [];
    let totalClaims = 0;
    let generatedAnswer = '';

    const eventSource = new EventSource(
      `http://localhost:8000/stream?query=${encodeURIComponent(query)}`
    );

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.status === 'error') {
          setError(data.detail || 'An error occurred during analysis.');
          setIsLoading(false);
          setStreamStatus(null);
          setLiveClaimsData(null);
          eventSource.close();
          return;
        }

        if (data.status === 'complete') {
          setResults(data);
          setLiveClaimsData(null);
          setIsLoading(false);
          setStreamStatus(null);
          fetchHistory();
          eventSource.close();
          return;
        }

        // Capture answer text as soon as extraction begins
        if (data.answer) generatedAnswer = data.answer;

        // Init skeleton placeholders when total count is known
        if (
          (data.status === 'retrieving_evidence' || data.status === 'fact_checking') &&
          data.total_claims
        ) {
          totalClaims = data.total_claims;
          if (accumulatedClaims.length === 0) {
            accumulatedClaims = new Array(totalClaims).fill(null);
            accumulatedVerdicts = new Array(totalClaims).fill(null);
          }
          const idx = data.claim_index;
          if (data.claim) accumulatedClaims[idx] = data.claim;

          setLiveClaimsData({
            answer: generatedAnswer,
            claims: [...accumulatedClaims],
            verdicts: [...accumulatedVerdicts],
            totalClaims,
          });
        }

        // Push verdict as each claim finishes
        if (data.status === 'fact_checked' && data.claim_index !== undefined) {
          const idx = data.claim_index;
          accumulatedVerdicts[idx] = data.verdict;
          if (data.claim) accumulatedClaims[idx] = data.claim;

          setLiveClaimsData({
            answer: generatedAnswer,
            claims: [...accumulatedClaims],
            verdicts: [...accumulatedVerdicts],
            totalClaims,
          });
        }

        setStreamStatus(data);
      } catch (err) {
        console.error('Error parsing SSE data', err);
      }
    };

    eventSource.onerror = (err) => {
      console.error('EventSource failed:', err);
      setError('Connection to the server stream failed.');
      setIsLoading(false);
      setStreamStatus(null);
      setLiveClaimsData(null);
      eventSource.close();
    };
  }, []);

  const handleUpload = async (file) => {
    setIsLoading(true);
    setError(null);
    setResults(null);
    setLiveClaimsData(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:8000/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        let msg = 'Failed to upload document.';
        try {
          const errData = await response.json();
          msg = errData.detail || msg;
        } catch (e) {}
        throw new Error(msg);
      }

      const data = await response.json();
      setResults(data);
      fetchHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectHistory = (historyItem) => {
    setResults({
      answer: historyItem.answer || 'Displaying results from history log.',
      claims: historyItem.results.map((r) => r.claim || 'Fact-checked claim'),
      results: historyItem.results,
      score: historyItem.score,
      global_sources: historyItem.global_sources || [],
    });
    setLiveClaimsData(null);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  return (
    <ThemeProvider>
      <div className="app-layout">
        {!isSidebarOpen && (
          <button
            className="history-toggle-open"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open History"
          >
            <History size={20} />
          </button>
        )}

        <HistorySidebar
          isOpen={isSidebarOpen}
          toggleSidebar={() => setIsSidebarOpen(false)}
          history={history}
          onSelectHistory={handleSelectHistory}
        />

        <div className={`main-content ${isSidebarOpen ? 'sidebar-open' : ''}`}>
          <div className="app-container">
            <HeroSection />

            <QueryInput
              onAnalyze={handleAnalyze}
              
              isLoading={isLoading}
              streamStatus={streamStatus}
            />

            {error && (
              <div className="error-message">
                <p>{error}</p>
              </div>
            )}

            {/* Live progressive results while streaming */}
            {isLoading && liveClaimsData && (
              <ResultsDisplay liveClaimsData={liveClaimsData} isLive={true} />
            )}

            {/* Final complete results */}
            {results && !isLoading && (
              <ResultsDisplay results={results} isLive={false} />
            )}

            {results && !isLoading && (
              <p className="keyboard-hint">
                Press <kbd>Esc</kbd> to clear results
              </p>
            )}
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
}

export default App;