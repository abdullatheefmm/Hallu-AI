// import { motion } from 'framer-motion';
// import { useTheme } from './ThemeContext';
// import { Moon, Sun, ShieldAlert } from 'lucide-react';

// export default function HeroSection() {
//   const { isDark, toggleTheme } = useTheme();

//   return (
//     <motion.div 
//       initial={{ opacity: 0, y: -20 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.8, ease: "easeOut" }}
//       className="hero-section"
//     >
//       <button 
//         onClick={toggleTheme}
//         className={`theme-toggle-btn ${isDark ? 'dark' : 'light'}`}
//         aria-label="Toggle theme"
//       >
//         <span className="icon">
//           {isDark ? <Sun size={24} /> : <Moon size={24} />}
//         </span>
//       </button>

//       <motion.div
//         animate={{ 
//           scale: [1, 1.05, 1],
//           rotate: [0, 5, -5, 0] 
//         }}
//         transition={{ 
//           duration: 4, 
//           repeat: Infinity,
//           ease: "easeInOut" 
//         }}
//         className="hero-icon-wrapper"
//       >
//         <ShieldAlert size={80} />
//       </motion.div>
      
//       <h1 className="hero-title">
//         <span className="hero-title-highlight">
//           HalluAI
//         </span> Detection
//       </h1>
      
//       <p className="hero-subtitle">
//         Our multi-agent system extracts claims, retrieves fact-checking evidence, and assigns a strict hallucination score to LLM generations.
//       </p>
//     </motion.div>
//   );
// }

















































import { motion } from 'framer-motion';
import { useTheme } from './ThemeContext';
import { Moon, Sun, ShieldAlert } from 'lucide-react';

export default function HeroSection() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="hero-section"
    >
      <button 
        onClick={toggleTheme}
        className={`theme-toggle-btn ${isDark ? 'dark' : 'light'}`}
        aria-label="Toggle theme"
      >
        <span className="icon">
          {isDark ? <Sun size={24} /> : <Moon size={24} />}
        </span>
      </button>

      <motion.div
        animate={{ 
          scale: [1, 1.05, 1],
          rotate: [0, 5, -5, 0] 
        }}
        transition={{ 
          duration: 4, 
          repeat: Infinity,
          ease: "easeInOut" 
        }}
        className="hero-icon-wrapper"
      >
        <ShieldAlert size={80} />
      </motion.div>
      
      <h1 className="hero-title">
        <span className="hero-title-highlight">
          HalluAI
        </span> Detection
      </h1>
      
      <p className="hero-subtitle">
        Our multi-agent system extracts claims, retrieves fact-checking evidence, and assigns a strict hallucination score to LLM generations.
      </p>
    </motion.div>
  );
}