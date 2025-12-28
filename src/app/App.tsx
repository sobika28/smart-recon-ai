import { useState } from 'react';
import { Brain, Play, Loader, Download, FileText, LayoutDashboard } from 'lucide-react';
import { AgentOutput } from './components/AgentOutput';
import { VisualInsights } from './components/VisualInsights';
import { FileUpload } from './components/FileUpload';
import { AIChatAssistant } from './components/AIChatAssistant';
import { runAIAgent, runVisionAgent, AgentResult } from './lib/aiAgent';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const SAMPLE_TEXT = `--- BANK STATEMENT SUMMARY (DEC 2024) ---
12/01/2024: RECEIVED ₹50,000 - SALARY FROM TECHCORP
12/05/2024: PAID ₹1,200 - NETFLIX SUBSCRIPTION
12/10/2024: SENT ₹15,000 - MONTHLY RENT TO LANDLORD
12/12/2024: RECEIVED ₹2,500 - CASHBACK FROM AMAZON
12/15/2024: PAID ₹4,500 - GROCERIES AT RELIANCE FRESH
12/18/2024: SENT ₹500 - ZOMATO ORDER
12/18/2024: SENT ₹500 - ZOMATO ORDER (POSSIBLE DUPLICATE)
12/20/2024: RECEIVED ₹10,000 - FREELANCE PAYMENT FROM UPWORK
12/22/2024: PAID ₹2,800 - ELECTRICITY BILL
12/25/2024: SENT ₹1,000 - PETROL AT SHELL BUNK`;

export default function App() {
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<AgentResult | null>(null);
  const [activeTab, setActiveTab] = useState<'text' | 'file'>('text');

  const handleRunAgent = async () => {
    setIsProcessing(true);
    setResult(null);

    try {
      let agentResult;
      if (activeTab === 'file' && selectedFile) {
        agentResult = await runVisionAgent(selectedFile);
      } else {
        if (!inputText.trim()) return;
        agentResult = await runAIAgent(inputText);
      }
      setResult(agentResult);
    } catch (error) {
      console.error('AI Agent error:', error);
      setResult({
        transactions: [],
        issues: [{ type: 'Error', severity: 'High', message: 'Failed to process input.' }],
        summary: 'An error occurred while processing your request.'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExportPDF = () => {
    if (!result) return;
    const doc = new jsPDF() as any;
    doc.setFontSize(22);
    doc.setTextColor(37, 99, 235);
    doc.text('Reconciliation Intelligence Report', 14, 25);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 32);

    autoTable(doc, {
      startY: 45,
      head: [['Date', 'Description', 'Amount', 'Type']],
      body: result.transactions.map(t => [t.date || '-', t.description || '-', `Rs. ${t.amount || 0}`, t.type || '-']),
      headStyles: { fillColor: [37, 99, 235] },
      alternateRowStyles: { fillColor: [248, 250, 252] }
    });

    doc.save('recon-report.pdf');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-20">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 rounded-xl p-2 shadow-lg shadow-blue-200">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-tight">Smart Recon <span className="text-blue-600 font-black">AI</span></h1>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest text-left">Financial Intelligence Layer</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {result && <button onClick={handleExportPDF} className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-semibold hover:bg-slate-50 transition shadow-sm"><Download className="w-4 h-4" /> Download PDF</button>}
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button
                onClick={() => setActiveTab('text')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${activeTab === 'text' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
              >
                <FileText className="w-3 h-3 inline mr-1" /> Text Data
              </button>
              <button
                onClick={() => setActiveTab('file')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${activeTab === 'file' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
              >
                <Download className="w-3 h-3 inline mr-1 rotate-180" /> Upload Scan
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-slate-800 flex items-center gap-2 text-lg"><LayoutDashboard className="w-5 h-5 text-blue-600" /> Control Center</h2>
                {activeTab === 'text' && <button onClick={() => setInputText(SAMPLE_TEXT)} className="text-[10px] font-bold text-blue-600 border border-blue-100 px-2 py-1 rounded bg-blue-50 uppercase hover:bg-blue-100 transition">Sample Data</button>}
              </div>

              {activeTab === 'text' ? (
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Paste your financial data here..."
                  className="w-full h-72 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono text-sm shadow-inner"
                />
              ) : (
                <FileUpload onFileSelect={setSelectedFile} isProcessing={isProcessing} />
              )}

              <button
                onClick={handleRunAgent}
                disabled={isProcessing || (activeTab === 'text' ? !inputText.trim() : !selectedFile)}
                className="w-full mt-6 py-4 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 disabled:opacity-50 transition-all flex items-center justify-center gap-3 shadow-lg shadow-blue-200"
              >
                {isProcessing ? <><Loader className="w-6 h-6 animate-spin" /> Analyzing Records...</> : <><Play className="w-5 h-5 fill-current" /> Initialize AI Recon</>}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            {isProcessing ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-20 flex flex-col items-center justify-center text-center shadow-sm">
                <Loader className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                <h3 className="text-xl font-bold text-slate-800">Smart Recon Engine Active</h3>
                <p className="text-slate-500 mt-2">Correlating entries and mapping dependencies...</p>
              </div>
            ) : result ? (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"><AgentOutput result={result} /></div>
                <VisualInsights transactions={result.transactions} />
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-20 flex flex-col items-center justify-center text-center shadow-sm opacity-60">
                <Brain className="w-20 h-20 text-slate-300 mb-6" />
                <h3 className="text-xl font-bold text-slate-400">Intelligence Waiting</h3>
                <p className="text-slate-400 mt-2">Provide financial text or upload a scan to begin autonomous reconciliation.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <AIChatAssistant />
    </div>
  );
}
