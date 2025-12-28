import { useState } from 'react';
import { Check, X, AlertOctagon, Info, FileSearch } from 'lucide-react';

interface Transaction {
  id?: string;
  date?: string;
  description?: string;
  amount?: number;
  type?: string;
  source?: string;
  [key: string]: any;
}

interface Issue {
  type: string;
  severity: string;
  message: string;
  details?: any;
}

interface AgentResult {
  transactions: Transaction[];
  issues: Issue[];
  summary: string;
}

interface AgentOutputProps {
  result: AgentResult;
}

export function AgentOutput({ result }: AgentOutputProps) {
  const [verifiedTxns, setVerifiedTxns] = useState<Record<string, boolean>>({});

  const toggleVerify = (id: string) => {
    setVerifiedTxns(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'high': return 'bg-red-100 text-red-800 border-red-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getTypeColor = (type?: string) => {
    if (!type) return 'bg-gray-100 text-gray-700';
    const t = type.toLowerCase();
    if (t.includes('credit') || t.includes('received')) return 'bg-emerald-100 text-emerald-700';
    if (t.includes('debit') || t.includes('sent') || t.includes('paid')) return 'bg-rose-100 text-rose-700';
    return 'bg-blue-100 text-blue-700';
  };

  return (
    <div className="space-y-8">
      {/* AI Intelligence Briefing */}
      <div className="bg-white border-l-4 border-blue-600 rounded-r-2xl shadow-sm p-6">
        <div className="flex items-start gap-4">
          <div className="bg-blue-50 p-3 rounded-xl"><FileSearch className="w-6 h-6 text-blue-600" /></div>
          <div>
            <h3 className="font-bold text-slate-800 text-lg mb-2">AI Intelligence Briefing</h3>
            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{result.summary}</p>
          </div>
        </div>
      </div>

      {/* Transactions Control Table */}
      {result.transactions.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <h3 className="font-bold text-slate-800">Extracted Records ({result.transactions.length})</h3>
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Autonomous Extraction v1.0</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">Details</th>
                  <th className="px-6 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">Type</th>
                  <th className="px-6 py-4 text-right text-[10px] font-bold text-slate-500 uppercase tracking-widest">Amount</th>
                  <th className="px-6 py-4 text-center text-[10px] font-bold text-slate-500 uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.transactions.map((txn, idx) => {
                  const id = txn.id || `txn-${idx}`;
                  const isVerified = verifiedTxns[id];
                  return (
                    <tr key={idx} className={`hover:bg-slate-50/80 transition-all ${isVerified ? 'bg-emerald-50/30' : ''}`}>
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800 text-sm">{txn.description}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-1">{txn.date || 'No Date'} • {id}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-[10px] font-black uppercase rounded-full ${getTypeColor(txn.type)}`}>
                          {txn.type || 'Unknown'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="font-black text-slate-900">₹{txn.amount?.toLocaleString('en-IN') || '0.00'}</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => toggleVerify(id)}
                          className={`p-2 rounded-lg transition-all ${isVerified ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400 hover:bg-emerald-100 hover:text-emerald-600'
                            }`}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Discrepancy & Risk Board */}
      {result.issues.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {result.issues.map((issue, idx) => (
            <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all border-l-4 border-l-rose-500">
              <div className="flex items-center justify-between mb-3">
                <span className={`px-2 py-1 text-[10px] font-bold rounded uppercase ${getSeverityColor(issue.severity)}`}>{issue.severity} Risk</span>
                <AlertOctagon className="w-4 h-4 text-rose-500" />
              </div>
              <h4 className="font-bold text-slate-800 mb-1">{issue.type}</h4>
              <p className="text-xs text-slate-500 leading-relaxed">{issue.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
