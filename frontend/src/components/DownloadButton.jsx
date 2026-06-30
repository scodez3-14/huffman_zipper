import React from 'react';
import { Download, RefreshCw, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const DownloadButton = ({ 
  loading, 
  result, 
  onDownload, 
  onReset, 
  isCompressMode 
}) => {
  if (!loading && !result) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className="w-full pt-4"
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center py-6">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="w-14 h-14 rounded-full border-b-2 border-r-2 border-indigo-400 border-t-2 border-t-transparent border-l-2 border-l-transparent animate-spin"
          >
            <div className="w-full h-full rounded-full border-t-2 border-l-2 border-fuchsia-400/50 animate-pulse"></div>
          </motion.div>
          <p className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-400 mt-5 text-sm font-semibold tracking-[0.2em] animate-pulse">
            PROCESSING
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400/20 to-teal-600/20 flex items-center justify-center mb-4 border border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.15)] relative overflow-hidden group">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 relative z-10" />
            <div className="absolute inset-0 bg-emerald-400/20 blur-md transform scale-50 group-hover:scale-150 transition-transform duration-500"></div>
          </div>
          <h3 className="text-white font-bold text-2xl mb-2 tracking-tight">Operation Successful!</h3>
          
          {/* Stats Box perfectly aligned with grid and divide-x */}
          <div className="w-full bg-slate-950/40 rounded-2xl py-5 my-6 grid grid-cols-3 divide-x divide-slate-800/80 border border-slate-800/80 shadow-inner backdrop-blur-md">
            {isCompressMode ? (
              <>
                <div className="flex flex-col text-center px-2">
                  <span className="text-[10px] text-slate-500 font-mono tracking-widest mb-1.5">ORIGINAL</span>
                  <span className="text-white font-semibold text-lg leading-none">{(result.originalSize / 1024).toFixed(1)} <span className="text-xs text-slate-400 font-normal">KB</span></span>
                </div>
                <div className="flex flex-col text-center px-2">
                  <span className="text-[10px] text-indigo-400/80 font-mono tracking-widest mb-1.5">COMPRESSED</span>
                  <span className="text-indigo-400 font-semibold text-lg leading-none">{(result.compressedSize / 1024).toFixed(1)} <span className="text-xs text-indigo-400/60 font-normal">KB</span></span>
                </div>
                <div className="flex flex-col text-center px-2">
                  <span className="text-[10px] text-emerald-400/80 font-mono tracking-widest mb-1.5">SAVED</span>
                  <span className="text-emerald-400 font-bold text-xl leading-none">
                    {Math.round((1 - result.compressedSize / result.originalSize) * 100)}%
                  </span>
                </div>
              </>
            ) : (
              <div className="col-span-3 flex flex-col text-center w-full px-2">
                <span className="text-[10px] text-slate-500 font-mono tracking-widest mb-1.5">RESTORED FILENAME</span>
                <span className="text-emerald-400 font-semibold text-xl leading-none truncate px-4">{result.filename}</span>
              </div>
            )}
          </div>

          <div className="flex flex-row gap-4 w-full">
            <button
              onClick={onDownload}
              className="flex-[2] bg-gradient-to-r from-indigo-600 to-purple-600 hover:shadow-[0_0_25px_rgba(139,92,246,0.5)] text-white py-3.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 border-t border-white/20 relative overflow-hidden group"
            >
              <Download className="w-5 h-5 relative z-10" />
              <span className="relative z-10">DOWNLOAD</span>
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 pointer-events-none"></div>
            </button>
            <button
              onClick={onReset}
              className="flex-1 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all font-bold border border-slate-700 active:scale-95 hover:shadow-lg tracking-wider text-sm"
            >
              START OVER
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};
