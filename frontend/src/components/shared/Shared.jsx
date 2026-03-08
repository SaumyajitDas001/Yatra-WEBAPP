import { motion } from "framer-motion";

export function PageTransition({ children, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }}
      exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}
      className={`min-h-screen ${className}`}
    >{children}</motion.div>
  );
}

export function Header({ title, subtitle, showBack = true, right = null, navigate }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="sticky top-0 z-50 glass-dark px-8 lg:px-16 py-5 flex items-center gap-4"
    >
      {showBack && (
        <button onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-xl glass-strong flex items-center justify-center hover:bg-white/10 transition-all active:scale-90">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        </button>
      )}
      <div className="flex-1 min-w-0">
        {title && <h1 className="font-display text-xl lg:text-2xl font-semibold truncate">{title}</h1>}
        {subtitle && <p className="text-xs lg:text-sm text-white/40 truncate">{subtitle}</p>}
      </div>
      {right}
    </motion.header>
  );
}

export function BottomButton({ label, onClick, disabled = false, icon = null, count = null }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none"
    >
      <div className="max-w-4xl mx-auto px-8 lg:px-16 pb-8 pt-4 pointer-events-auto"
        style={{ background: "linear-gradient(to top, rgba(8,11,20,0.95) 60%, transparent)" }}>
        <button onClick={onClick} disabled={disabled}
          className={`w-full py-4 lg:py-5 rounded-2xl font-body font-semibold text-base lg:text-lg
            flex items-center justify-center gap-3 transition-all duration-300 active:scale-[0.97]
            ${disabled ? "bg-white/5 text-white/20 cursor-not-allowed" : "bg-yatra-coral text-white hover:bg-yatra-coral/90 shadow-lg shadow-yatra-coral/20 glow-coral"}`}>
          {icon && <span className="text-lg">{icon}</span>}
          {label}
          {count !== null && count > 0 && <span className="ml-1 bg-white/20 px-2.5 py-0.5 rounded-full text-xs">{count}</span>}
        </button>
      </div>
    </motion.div>
  );
}

export function Loader({ text = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-5">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-2 border-white/5 border-t-yatra-coral rounded-full" />
      <p className="text-sm text-white/30">{text}</p>
    </div>
  );
}
