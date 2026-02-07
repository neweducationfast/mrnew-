
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Upload, 
  Sparkles, 
  Download, 
  Loader2,
  Trash2,
  Key,
  ChevronRight,
  Zap,
  LayoutGrid,
  ClipboardPaste,
  Cpu,
} from 'lucide-react';
import { enhanceImage } from './services/gemini';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [enhancedImage, setEnhancedImage] = useState<string | null>(null);
  const [history, setHistory] = useState<{original: string, enhanced: string}[]>([]);
  const [prompt, setPrompt] = useState<string>('');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  
  useEffect(() => {
    const checkKey = async () => {
      // @ts-ignore
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setHasApiKey(hasKey);
    };
    checkKey();
  }, []);

  const handlePaste = useCallback((e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const blob = items[i].getAsFile();
        if (blob) {
          const reader = new FileReader();
          reader.onload = (event) => {
            setOriginalImage(event.target?.result as string);
            setEnhancedImage(null);
          };
          reader.readAsDataURL(blob);
          break;
        }
      }
    }
  }, []);

  useEffect(() => {
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handlePaste]);

  const handleOpenKeyPicker = async () => {
    // @ts-ignore
    await window.aistudio.openSelectKey();
    setHasApiKey(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
        setOriginalImage(event.target?.result as string);
        setEnhancedImage(null);
    };
    reader.readAsDataURL(file);
  };

  const handleEnhance = async () => {
    if (!originalImage) return;
    setIsEnhancing(true);
    try {
      const enhanced = await enhanceImage(originalImage, prompt);
      setEnhancedImage(enhanced);
      setHistory(prev => [{original: originalImage, enhanced}, ...prev]);
    } catch (error) {
      console.error(error);
      alert("Neural sync error. Please verify your compute key.");
    } finally {
      setIsEnhancing(false);
    }
  };

  const reset = () => {
    setOriginalImage(null);
    setEnhancedImage(null);
    setPrompt('');
  };

  if (!hasApiKey) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-[#050505] p-6">
            <div className="bg-[#0c0c0c] border border-white/5 p-12 rounded-[3.5rem] max-w-lg w-full text-center shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-600 to-transparent opacity-50" />
                <div className="w-24 h-24 bg-indigo-600/10 rounded-full flex items-center justify-center mx-auto mb-8">
                    <Cpu className="text-indigo-500 w-10 h-10 animate-pulse" />
                </div>
                <h1 className="text-4xl font-black mb-4 tracking-tighter">Unlimited Pro Link</h1>
                <p className="text-gray-500 mb-10 text-lg font-medium">Connect your Studio Key to enable maximum compute power and unlimited 4K processing.</p>
                <button 
                    onClick={handleOpenKeyPicker}
                    className="w-full py-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[1.5rem] font-black text-xl transition-all flex items-center justify-center gap-3 shadow-2xl shadow-indigo-500/20 active:scale-95"
                >
                    Authenticate Engine <ChevronRight className="w-6 h-6" />
                </button>
                <p className="mt-8 text-[10px] text-gray-700 font-bold uppercase tracking-[0.2em]">High Performance Computing Mode</p>
            </div>
        </div>
    );
  }

  const renderSingleMode = () => (
    <>
        {!originalImage ? (
            <div className="w-full max-w-5xl relative mx-auto animate-in fade-in duration-1000">
                <label className="block relative w-full h-[500px] border-2 border-dashed border-white/10 hover:border-indigo-500/50 rounded-[5rem] cursor-pointer transition-all hover:bg-indigo-600/[0.02] group overflow-hidden shadow-[0_0_120px_rgba(0,0,0,0.5)]">
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-10">
                        <div className="w-32 h-32 bg-[#0c0c0c] rounded-[3rem] flex items-center justify-center border border-white/5 shadow-2xl group-hover:scale-110 group-hover:bg-indigo-600 transition-all duration-700">
                            <Upload className="w-12 h-12 text-gray-600 group-hover:text-white" />
                        </div>
                        <div className="text-center flex flex-col items-center gap-5">
                            <p className="text-4xl font-black tracking-tight">Load Single Image</p>
                            <div className="flex items-center gap-5 text-gray-600 text-[11px] font-black uppercase tracking-[0.4em]">
                                <span>Browse Files</span>
                                <span className="opacity-20">•</span>
                                <span className="flex items-center gap-3 text-indigo-500/70 bg-indigo-500/5 px-4 py-2 rounded-full border border-indigo-500/10">
                                    <ClipboardPaste className="w-4 h-4" /> Press Ctrl+V to Paste
                                </span>
                            </div>
                        </div>
                    </div>
                    <input type="file" className="hidden" onChange={handleImageUpload} accept="image/*" />
                </label>
            </div>
        ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
                <div className="lg:col-span-4 space-y-8 animate-in slide-in-from-left duration-700">
                    <div className="bg-[#0c0c0c] border border-white/5 rounded-[3.5rem] p-10 shadow-2xl space-y-10">
                        <textarea 
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Optional: Add specific instructions..."
                            className="w-full h-52 bg-black border border-white/10 rounded-[2.5rem] p-8 text-base focus:outline-none focus:border-indigo-500/40 transition-all resize-none placeholder:text-gray-800 font-medium leading-relaxed"
                        />
                        <button onClick={handleEnhance} disabled={isEnhancing} className="w-full py-7 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[2rem] font-black text-2xl shadow-2xl shadow-indigo-500/30 transition-all flex items-center justify-center gap-4 disabled:opacity-50">
                            {isEnhancing ? <><Loader2 className="w-7 h-7 animate-spin" /> Processing...</> : <><Sparkles className="w-7 h-7 fill-current" /> Remaster</>}
                        </button>
                    </div>
                    {enhancedImage && (
                        <a 
                            href={enhancedImage} 
                            download="remastered-image.png"
                            className="w-full py-5 bg-black border border-white/10 hover:border-indigo-500 text-white rounded-[2rem] font-black text-xl transition-all flex items-center justify-center gap-4">
                            <Download className="w-6 h-6" /> Download HD
                        </a>
                    )}
                </div>
                <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-10 animate-in slide-in-from-right duration-700">
                    <div className="aspect-[3/4] rounded-[4rem] overflow-hidden bg-[#0a0a0a] border border-white/5"><img src={originalImage} className="w-full h-full object-cover" alt="Input" /></div>
                    <div className="aspect-[3/4] rounded-[4rem] overflow-hidden bg-[#080808] border border-indigo-600/10 relative flex items-center justify-center">
                        {isEnhancing ? <Loader2 className="w-32 h-32 text-indigo-500/20 animate-spin" /> : enhancedImage ? <img src={enhancedImage} className="w-full h-full object-cover" alt="Enhanced" /> : <div className="text-center opacity-5"><LayoutGrid className="w-32 h-32 mx-auto" /><p>Engine Standby</p></div>}
                    </div>
                </div>
            </div>
        )}
    </>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-indigo-600/30 selection:text-indigo-200">
        <header className="h-24 border-b border-white/5 bg-[#050505]/80 backdrop-blur-3xl flex items-center justify-between px-10 sticky top-0 z-[100]">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-600/30">
                    <Zap className="w-7 h-7 text-white fill-current" />
                </div>
                <div>
                    <h1 className="text-2xl font-black tracking-tighter leading-none">HD<span className="text-indigo-500">PRO</span></h1>
                    <p className="text-[9px] text-gray-600 font-black tracking-[0.4em] uppercase">Unlimited Architecture</p>
                </div>
            </div>
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-3 px-5 py-2.5 bg-indigo-600/10 border border-indigo-600/20 rounded-full">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                    <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em]">Compute: MAX</span>
                </div>
                {originalImage && (
                    <button onClick={reset} className="group flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-red-500 transition-all bg-white/5 px-6 py-3.5 rounded-full border border-white/10">
                        <Trash2 className="w-4 h-4" /> Reset
                    </button>
                )}
            </div>
        </header>
        <main className="max-w-7xl mx-auto p-6 lg:p-12 flex items-center justify-center" style={{minHeight: 'calc(100vh - 96px)'}}>
            {renderSingleMode()}
        </main>
    </div>
  );
};

export default App;
