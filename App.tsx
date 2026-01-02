
import React, { useState, useCallback } from 'react';
import { FileData, ExtractionStatus } from './types';
import { extractSarfaesiData } from './geminiService';
import { 
  FileUp, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  X,
  ClipboardCheck,
  Download
} from 'lucide-react';

const App: React.FC = () => {
  const [files, setFiles] = useState<FileData[]>([]);
  const [status, setStatus] = useState<ExtractionStatus>(ExtractionStatus.IDLE);
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      // Fix: Explicitly cast to File[] to ensure the 'file' variable in forEach has the correct type and avoids 'unknown' errors
      const newFiles = Array.from(e.target.files) as File[];
      
      newFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = (event.target?.result as string).split(',')[1];
          setFiles(prev => [...prev, {
            file,
            preview: URL.createObjectURL(file),
            type: file.type,
            base64
          }]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const processDocuments = async () => {
    if (files.length === 0) return;
    
    setStatus(ExtractionStatus.PROCESSING);
    setError('');
    
    try {
      const data = await extractSarfaesiData(files);
      setResult(data);
      setStatus(ExtractionStatus.COMPLETED);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during extraction.');
      setStatus(ExtractionStatus.ERROR);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    alert('Copied to clipboard!');
  };

  const downloadText = () => {
    const blob = new Blob([result], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SARFAESI_Extraction_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-slate-900 text-white p-4 shadow-lg sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <FileText size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight">SARFAESI Data Engine</h1>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium uppercase tracking-wider text-slate-400">
            <span>Zero-Inference Mode</span>
            <span className="w-1 h-1 rounded-full bg-green-500"></span>
            <span>Strict Compliance</span>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Upload & Controls */}
        <div className="space-y-6">
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <h2 className="font-semibold flex items-center gap-2">
                <FileUp size={18} className="text-blue-600" />
                Upload Documents
              </h2>
              <span className="text-xs text-slate-500">{files.length} documents added</span>
            </div>
            
            <div className="p-6">
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors group">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <FileUp className="w-10 h-10 mb-3 text-slate-400 group-hover:text-blue-500" />
                  <p className="mb-2 text-sm text-slate-500">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-slate-400 uppercase tracking-widest">PDF, PNG, JPG (Multiple Allowed)</p>
                </div>
                <input 
                  type="file" 
                  className="hidden" 
                  multiple 
                  onChange={handleFileChange}
                  accept=".pdf,image/*"
                />
              </label>

              {files.length > 0 && (
                <div className="mt-6 space-y-3">
                  {files.map((f, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg group hover:border-blue-300 transition-colors shadow-sm">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-10 h-10 bg-slate-100 rounded flex items-center justify-center flex-shrink-0">
                          {f.type.includes('pdf') ? <FileText size={20} className="text-red-500" /> : <img src={f.preview} className="w-full h-full object-cover rounded" alt="Document Preview" />}
                        </div>
                        <div className="overflow-hidden">
                          <p className="text-sm font-medium truncate text-slate-700">{f.file.name}</p>
                          <p className="text-xs text-slate-400 capitalize">{f.type.split('/')[1]} • {(f.file.size / 1024).toFixed(0)} KB</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => removeFile(i)}
                        className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-8">
                <button
                  onClick={processDocuments}
                  disabled={files.length === 0 || status === ExtractionStatus.PROCESSING}
                  className={`w-full py-4 px-6 rounded-lg font-bold flex items-center justify-center gap-3 transition-all ${
                    status === ExtractionStatus.PROCESSING 
                      ? 'bg-blue-100 text-blue-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg active:transform active:scale-[0.98]'
                  } disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none`}
                >
                  {status === ExtractionStatus.PROCESSING ? (
                    <>
                      <Loader2 size={24} className="animate-spin" />
                      EXTRACTING DATA...
                    </>
                  ) : (
                    <>
                      RUN EXTRACTION ENGINE
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          <section className="bg-slate-50 rounded-xl p-6 border border-slate-200">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Strict Extraction Logic</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span><b>Zero Inference:</b> Only explicit text is captured.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span><b>Priority Order:</b> Sanction &gt; MOD &gt; Possession &gt; Demand.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span><b>Tamil Translation:</b> Stamp papers are automatically translated.</span>
              </li>
            </ul>
          </section>
        </div>

        {/* Right Column: Results */}
        <div className="space-y-6 flex flex-col h-full">
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm flex-1 flex flex-col overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <h2 className="font-semibold flex items-center gap-2">
                <CheckCircle2 size={18} className="text-green-600" />
                Structured Output
              </h2>
              <div className="flex gap-2">
                {status === ExtractionStatus.COMPLETED && (
                  <>
                    <button 
                      onClick={copyToClipboard}
                      className="p-2 bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50 transition-colors"
                      title="Copy to Clipboard"
                    >
                      <ClipboardCheck size={16} />
                    </button>
                    <button 
                      onClick={downloadText}
                      className="p-2 bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50 transition-colors"
                      title="Download as Text"
                    >
                      <Download size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="flex-1 p-0 bg-slate-900 overflow-auto">
              {status === ExtractionStatus.IDLE && (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8 text-center space-y-4">
                  <div className="p-4 bg-slate-800 rounded-full">
                    <Loader2 size={40} className="text-slate-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-400">Ready for Extraction</p>
                    <p className="text-sm max-w-xs mx-auto mt-2">Upload multiple loan documents and hit extract to see the structured results here.</p>
                  </div>
                </div>
              )}

              {status === ExtractionStatus.PROCESSING && (
                <div className="h-full flex flex-col items-center justify-center p-8 space-y-4">
                  <Loader2 size={40} className="text-blue-500 animate-spin" />
                  <div className="text-center">
                    <p className="text-blue-400 font-medium">Analyzing Documents...</p>
                    <p className="text-xs text-slate-500 mt-2">Correlating Modalities and SARFAESI timelines</p>
                  </div>
                </div>
              )}

              {status === ExtractionStatus.ERROR && (
                <div className="h-full flex flex-col items-center justify-center p-8 space-y-4">
                  <AlertCircle size={40} className="text-red-500" />
                  <div className="text-center">
                    <p className="text-red-400 font-medium">Extraction Failed</p>
                    <p className="text-sm text-slate-500 mt-2">{error}</p>
                    <button 
                      onClick={processDocuments}
                      className="mt-6 px-4 py-2 bg-slate-800 text-white rounded hover:bg-slate-700 transition-colors"
                    >
                      Retry Extraction
                    </button>
                  </div>
                </div>
              )}

              {status === ExtractionStatus.COMPLETED && (
                <pre className="p-6 font-mono text-sm leading-relaxed text-blue-100 whitespace-pre-wrap selection:bg-blue-500/30">
                  {result}
                </pre>
              )}
            </div>
            
            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-[10px] uppercase font-bold text-slate-400 tracking-widest">
              <span>Engine Status: Online</span>
              <span>Model: Gemini 3 Pro</span>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 p-4 text-center">
        <p className="text-xs text-slate-400">
          STRICT COMPLIANCE MODE • LEGAL DOCUMENT EXTRACTION ENGINE v2.5
        </p>
      </footer>
    </div>
  );
};

export default App;
