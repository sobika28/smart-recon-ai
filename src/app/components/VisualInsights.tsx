import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { LayoutDashboard } from 'lucide-react';

interface Transaction {
    amount?: number;
    type?: string;
    [key: string]: any;
}

interface VisualInsightsProps {
    transactions: Transaction[];
}

export function VisualInsights({ transactions }: VisualInsightsProps) {
    console.log('VisualInsights received transactions:', transactions);

    if (!transactions || !transactions.length) {
        return (
            <div className="bg-white p-10 rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 mb-8">
                <LayoutDashboard className="w-10 h-10 mb-2 opacity-20" />
                <p className="text-sm font-medium">No valid transaction data for charts</p>
                <p className="text-[10px]">Ensure AI output contains clear amounts and types.</p>
            </div>
        );
    }

    // Process data for Income vs Expense
    const totals = transactions.reduce((acc, txn) => {
        const amount = Number(txn.amount) || 0;
        const type = (txn.type || '').toLowerCase();

        if (type.includes('credit') || type.includes('received') || type.includes('income')) {
            acc.income += amount;
        } else if (type.includes('debit') || type.includes('sent') || type.includes('paid') || type.includes('expense')) {
            acc.expense += amount;
        }
        return acc;
    }, { income: 0, expense: 0 });

    const chartData = [
        { name: 'Income', value: totals.income, color: '#10b981' },
        { name: 'Expense', value: totals.expense, color: '#ef4444' }
    ];

    // Process data for category/type breakdown
    const typeMap = transactions.reduce((acc: any, txn) => {
        const type = txn.type || 'Other';
        acc[type] = (acc[type] || 0) + (Number(txn.amount) || 0);
        return acc;
    }, {});

    const pieData = Object.keys(typeMap).map(key => ({
        name: key,
        value: typeMap[key]
    })).filter(d => d.value > 0);

    console.log('Chart Data prepared:', { chartData, pieData });
    const COLORS = ['#3b82f6', '#10b981', '#ef4444', '#f59e0b', '#8b5cf6'];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Cash Flow Chart */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="text-gray-900 font-bold mb-4 flex items-center gap-2">
                    <span className="w-2 h-6 bg-blue-600 rounded-full"></span>
                    Cash Flow Overview (Income vs Expense)
                </h3>
                <div className="h-64 mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} hide />
                            <Tooltip
                                cursor={{ fill: '#f9fafb' }}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                formatter={(value: number) => `₹${value.toLocaleString()}`}
                            />
                            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="flex justify-around mt-4">
                    <div className="text-center">
                        <p className="text-xs text-gray-500 uppercase font-semibold">Total Income</p>
                        <p className="text-xl font-bold text-emerald-600">₹{totals.income.toLocaleString()}</p>
                    </div>
                    <div className="text-center">
                        <p className="text-xs text-gray-500 uppercase font-semibold">Total Expense</p>
                        <p className="text-xl font-bold text-red-600">₹{totals.expense.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            {/* Transaction Distribution */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="text-gray-900 font-bold mb-4 flex items-center gap-2">
                    <span className="w-2 h-6 bg-indigo-600 rounded-full"></span>
                    Transaction Distribution
                </h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                    {pieData.map((entry, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                            <span className="text-gray-600 truncate">{entry.name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
