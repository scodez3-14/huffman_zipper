import React, { useCallback, useState } from 'react';
import { UploadCloud, File, X, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const FileUpload = ({ file, setFile, isCompressMode }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState('');

  const onDragEnter = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  }, []);

  const onDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    setError('');

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  }, [isCompressMode]);

  const onFileInput = (e) => {
    setError('');
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  };

  const handleFileSelected = (selectedFile) => {
    // Validate
    if (!isCompressMode && !selectedFile.name.endsWith('.huf')) {
      setError('Decompression requires a .huf file format.');
      return;
    }
    setError('');
    setFile(selectedFile);
  };

  const clearFile = (e) => {
    e.stopPropagation();
    setFile(null);
    setError('');
  };

  return (
    <div className="w-full">
      <div 
        className={`relative w-full h-56 rounded-3xl border-2 border-dashed transition-all duration-300 ease-out flex flex-col items-center justify-center cursor-pointer overflow-hidden group
          ${isDragActive 
            ? 'border-indigo-400 bg-indigo-500/10 shadow-[inset_0_0_50px_rgba(99,102,241,0.15)] scale-[1.02]' 
            : 'border-slate-700/80 bg-slate-900/40 hover:border-indigo-500/60 hover:bg-slate-800/60'}`}
        onDragEnter={onDragEnter}
        onDragOver={onDragEnter}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => document.getElementById('file-upload').click()}
      >
        <input 
          id="file-upload" 
          type="file" 
          className="hidden" 
          onChange={onFileInput}
          accept={isCompressMode ? undefined : ".huf"}
        />

        <AnimatePresence mode="wait">
          {!file ? (
            <motion.div 
              key="empty"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15, filter: "blur(4px)" }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center pointer-events-none"
            >
              <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 transition-all duration-300 ${isDragActive ? 'bg-indigo-500/30 scale-110 shadow-[0_0_30px_rgba(99,102,241,0.4)]' : 'bg-slate-800/80 group-hover:bg-indigo-500/10 shadow-inner'}`}>
                <UploadCloud className={`w-10 h-10 transition-colors ${isDragActive ? 'text-indigo-300' : 'text-slate-400 group-hover:text-indigo-400'}`} />
              </div>
              <p className="text-slate-200 font-medium text-xl">
                Drag & Drop or <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Browse</span>
              </p>
              <p className="text-slate-500 text-sm mt-2 font-mono">
                {isCompressMode ? "Max upload size: 50MB" : "Must be a .huf file"}
              </p>
            </motion.div>
          ) : (
            <motion.div 
              key="filled"
              initial={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", bounce: 0.4 }}
              className="flex flex-col items-center pointer-events-none w-full px-6"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/40 z-0"></div>
              
              <div className="w-20 h-20 rounded-2xl bg-emerald-500/20 flex items-center justify-center mb-4 relative z-10 border border-emerald-500/30 shadow-[0_0_40px_rgba(16,185,129,0.2)]">
                <File className="w-10 h-10 text-emerald-400" />
              </div>
              <p className="text-white font-semibold text-xl max-w-full truncate relative z-10 px-4 text-center">
                {file.name}
              </p>
              <p className="text-emerald-400/80 font-mono text-sm mt-1 relative z-10">
                {(file.size / 1024).toFixed(1)} KB
              </p>
              
              <button 
                onClick={clearFile}
                className="absolute top-4 right-4 p-2.5 rounded-full bg-slate-800/90 text-slate-400 hover:text-white hover:bg-slate-700 hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] transition-all pointer-events-auto z-20 border border-slate-700/50"
              >
                <X className="w-5 h-5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            className="text-red-400 text-sm flex flex-row items-center gap-2 overflow-hidden"
          >
            <AlertCircle className="w-4 h-4" />
            <p>{error}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
