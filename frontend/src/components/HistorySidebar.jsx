// import { motion } from 'framer-motion';
// import { Clock, CheckCircle2, XCircle, ChevronRight, DatabaseBackup } from 'lucide-react';

// export default function HistorySidebar({ history, onSelectHistory, isOpen, toggleSidebar }) {
//   if (!isOpen) return null;

//   return (
//     <motion.div 
//       initial={{ x: -300, opacity: 0 }}
//       animate={{ x: 0, opacity: 1 }}
//       exit={{ x: -300, opacity: 0 }}
//       className="history-sidebar"
//     >
//       <div className="history-header">
//         <h2 className="history-title">
//           <DatabaseBackup size={20} className="history-icon" />
//           Recent Analyses
//         </h2>
//         <button onClick={toggleSidebar} className="close-btn">×</button>
//       </div>

//       <div className="history-list">
//         {history.length === 0 ? (
//           <p className="no-history">No previous fact-checks found in the database.</p>
//         ) : (
//           history.map((item) => (
//             <button 
//               key={item._id} 
//               onClick={() => onSelectHistory(item)}
//               className="history-item"
//             >
//               <div className="history-item-header">
//                 <span className="history-query truncate">{item.query}</span>
//                 <ChevronRight size={16} className="history-arrow" />
//               </div>
              
//               <div className="history-item-meta">
//                 <span className="history-time">
//                   <Clock size={12} className="meta-icon" />
//                   {new Date(item.created_at).toLocaleDateString()}
//                 </span>
                
//                 <div className="history-score-pill">
//                   {item.score?.hallucination_score > 0.5 ? (
//                     <span className="pill bad"><XCircle size={12}/> {(item.score.hallucination_score * 100).toFixed(0)}%</span>
//                   ) : (
//                     <span className="pill good"><CheckCircle2 size={12}/> {(item.score.hallucination_score * 100).toFixed(0)}%</span>
//                   )}
//                 </div>
//               </div>
//             </button>
//           ))
//         )}
//       </div>
//     </motion.div>
//   );
// }











































import { motion } from 'framer-motion';
import { Clock, CheckCircle2, XCircle, ChevronRight, DatabaseBackup } from 'lucide-react';

export default function HistorySidebar({ history, onSelectHistory, isOpen, toggleSidebar }) {
  if (!isOpen) return null;

  return (
    <motion.div 
      initial={{ x: -300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -300, opacity: 0 }}
      className="history-sidebar"
    >
      <div className="history-header">
        <h2 className="history-title">
          <DatabaseBackup size={20} className="history-icon" />
          Recent Analyses
        </h2>
        <button onClick={toggleSidebar} className="close-btn">×</button>
      </div>

      <div className="history-list">
        {history.length === 0 ? (
          <p className="no-history">No previous fact-checks found in the database.</p>
        ) : (
          history.map((item) => (
            <button 
              key={item._id} 
              onClick={() => onSelectHistory(item)}
              className="history-item"
            >
              <div className="history-item-header">
                <span className="history-query truncate">{item.query}</span>
                <ChevronRight size={16} className="history-arrow" />
              </div>
              
              <div className="history-item-meta">
                <span className="history-time">
                  <Clock size={12} className="meta-icon" />
                  {new Date(item.created_at).toLocaleDateString()}
                </span>
                
                <div className="history-score-pill">
                  {item.score?.hallucination_score > 0.5 ? (
                    <span className="pill bad"><XCircle size={12}/> {(item.score.hallucination_score * 100).toFixed(0)}%</span>
                  ) : (
                    <span className="pill good"><CheckCircle2 size={12}/> {(item.score.hallucination_score * 100).toFixed(0)}%</span>
                  )}
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </motion.div>
  );
}