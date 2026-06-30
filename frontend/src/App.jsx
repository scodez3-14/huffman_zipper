import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileUpload } from './components/FileUpload';
import { DownloadButton } from './components/DownloadButton';
import { compressFile, decompressFile } from './api';

function App() {
  const [isCompressMode, setIsCompressMode] = useState(true);
  const [file, setFile] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleProcess = async () => {
    if (!file) return;
    
    setLoading(true);
    setError('');
    setResult(null);

    try {
      let res;
      if (isCompressMode) {
        res = await compressFile(file);
      } else {
        res = await decompressFile(file);
      }
      setResult(res);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'An unexpected error occurred during processing.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!result || !result.blob) return;

    // Create a temporary link to trigger browser download
    const url = window.URL.createObjectURL(result.blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', result.filename);
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    link.parentNode.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const resetState = () => {
    setFile(null);
    setResult(null);
    setError('');
  };

  return (
    <div className="w-full max-w-lg px-4 md:px-0 z-10 relative">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="w-full relative"
      >
        <div className="absolute -inset-1 blur-2xl bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-emerald-500/20 z-0"></div>

        <div className="text-center mb-10 relative z-10">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="inline-block px-4 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/50 mb-6 backdrop-blur-md"
          >
            <span className="text-xs font-semibold uppercase tracking-widest bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-indigo-400">
              Lossless Compression
            </span>
          </motion.div>
          
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-4 drop-shadow-lg">
            Huffman <span className="gradient-text">Zipper</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl font-light">
            Squeeze your files instantly powered by C++ Engine
          </p>
        </div>

        <div className="glass-panel p-6 md:p-10 relative overflow-hidden z-10 bg-slate-900/60">
          {/* Mode Toggle */}
          <div className="flex bg-slate-950/80 p-1.5 rounded-2xl mb-8 relative z-20 border border-slate-800 shadow-inner">
            <button
              onClick={() => { setIsCompressMode(true); resetState(); }}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300 ${
                isCompressMode 
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-[0_0_20px_rgba(99,102,241,0.4)]' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              COMPRESS
            </button>
            <button
              onClick={() => { setIsCompressMode(false); resetState(); }}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300 ${
                !isCompressMode 
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              DECOMPRESS
            </button>
          </div>

          <AnimatePresence mode="wait">
            {!result && !loading ? (
              <motion.div
                key="upload"
                initial={{ opacity: 0, x: isCompressMode ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: isCompressMode ? 20 : -20 }}
                transition={{ duration: 0.3 }}
              >
                <FileUpload 
                  file={file} 
                  setFile={setFile} 
                  isCompressMode={isCompressMode} 
                />

                {error && (
                  <div className="mt-4 p-3 bg-red-500/20 border border-red-500/30 rounded-xl text-red-200 text-sm text-center">
                    {error}
                  </div>
                )}

                <button
                  onClick={handleProcess}
                  disabled={!file || loading}
                  className={`relative w-full mt-8 py-4.5 rounded-2xl font-bold text-white transition-all transform active:scale-95 group overflow-hidden ${
                    file 
                      ? (isCompressMode 
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:shadow-[0_0_30px_rgba(139,92,246,0.6)] border-t border-white/20' 
                          : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:shadow-[0_0_30px_rgba(16,185,129,0.6)] border-t border-white/20')
                      : 'bg-slate-800 cursor-not-allowed text-slate-500 border border-slate-700/50'
                  }`}
                >
                  <span className="relative z-10 flex items-center justify-center gap-2 text-[15px] tracking-wide">
                    {isCompressMode ? 'INITIATE COMPRESSION' : 'RESTORE FILE'}
                  </span>
                  {file && (
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-20 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.8)_50%,transparent_75%)] bg-[length:250%_250%,_100%_100%] transition-opacity duration-300"></div>
                  )}
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <DownloadButton 
            loading={loading}
            result={result}
            onDownload={handleDownload}
            onReset={resetState}
            isCompressMode={isCompressMode}
          />
        </div>
      </motion.div>
      
      <p className="text-center text-slate-500 font-mono text-xs mt-10 tracking-widest opacity-60">
        POWERED BY C++ ENGINE
      </p>
    </div>
  );
}

export default App;
