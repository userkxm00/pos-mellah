/**
 * MELLAH POS — Reports Page
 * Redesigned to macOS + Stripe Dashboard light aesthetic.
 */
import { useState, useEffect } from 'react'
import { formatCurrency } from '../utils/formatters'
import { BarChart3, TrendingUp, DollarSign, Package } from 'lucide-react'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function Reports() {
  const [period, setPeriod] = useState<'today'|'week'|'month'|'3months'>('month')
  const [tab, setTab] = useState('overview')
  const [stats, setStats] = useState<any>(null)
  const [expenses, setExpenses] = useState<any[]>([])

  useEffect(() => {
    loadStats()
    loadExpenses()
  }, [period])

  const loadStats = async () => {
    const r = await window.electronAPI?.sales.getStats(period)
    if (r?.success && r.data) setStats(r.data)
  }

  const loadExpenses = async () => {
    const r = await window.electronAPI?.expenses.getAll()
    if (r?.success && r.data) setExpenses(r.data)
  }

  const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0)
  const netProfit = (stats?.revenue || 0) - totalExpenses

  const salesData = stats?.dailyData || []
  const financeData = [
    { name: 'Revenue', value: stats?.revenue || 0, color: '#0A84FF' },
    { name: 'Expenses', value: totalExpenses, color: '#FF453A' },
    { name: 'Net Profit', value: Math.max(0, netProfit), color: '#30D158' }
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-black/[0.04] pb-4">
        <div>
          <h1 className="text-[18px] font-semibold tracking-[-0.4px] text-[#1C1C1E]">Analytical Reports</h1>
          <p className="text-[#8E8E93] text-[13px]">Business metrics, sales performance, and outlays</p>
        </div>
        <div className="flex gap-1.5">
          {(['today','week','month','3months'] as const).map(p=>(
            <button 
              key={p} 
              onClick={()=>setPeriod(p)} 
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all border ${period === p ? 'bg-[#0A84FF] text-white border-transparent shadow-sm' : 'bg-white text-gray-500 border-black/10 hover:text-[#1C1C1E]'}`}
            >
              {p==='3months'?'3M':p}
            </button>
          ))}
        </div>
      </div>
      
      {/* Navigation tabs */}
      <div className="flex gap-1 bg-[#E5E5EA] p-[3px] rounded-[9px] border border-black/[0.04] w-fit">
        {['overview','finance','products'].map(t=>(
          <button 
            key={t} 
            onClick={()=>setTab(t)} 
            className={`px-4 py-1.5 rounded-[7px] text-[11px] font-semibold capitalize transition-all duration-150 ${tab===t?'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]':'text-[#8E8E93] hover:text-[#1C1C1E]'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-3 gap-4">
            <div className="stat-card">
              <p className="text-[10px] text-[#8E8E93] font-bold uppercase">Revenue</p>
              <p className="text-[18px] font-bold text-[#0A84FF] mt-1 tracking-tight">{formatCurrency(stats?.revenue || 0)}</p>
            </div>
            <div className="stat-card">
              <p className="text-[10px] text-[#8E8E93] font-bold uppercase">Sales Count</p>
              <p className="text-[18px] font-bold text-[#1C1C1E] mt-1 tracking-tight">{stats?.count || 0}</p>
            </div>
            <div className="stat-card">
              <p className="text-[10px] text-[#8E8E93] font-bold uppercase">Avg. Basket</p>
              <p className="text-[18px] font-bold text-[#1C1C1E] mt-1 tracking-tight">{formatCurrency(Math.round(stats?.avgBasket || 0))}</p>
            </div>
          </div>
          
          <div className="glass-card p-5">
            <h3 className="text-xs font-bold text-[#1C1C1E] uppercase tracking-wider mb-4">Sales Trend</h3>
            <div className="h-[280px]">
              {salesData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-[#8E8E93] text-xs">No data for selected period.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E5EA"/>
                    <XAxis dataKey="date" stroke="#8E8E93" tick={{fontSize:10, fontWeight:500}}/>
                    <YAxis stroke="#8E8E93" tick={{fontSize:10, fontWeight:500}} tickFormatter={v=>`${(v/1000).toFixed(0)}K`}/>
                    <Tooltip 
                      contentStyle={{backgroundColor:'#FFFFFF',border:'0.5px solid rgba(0,0,0,0.12)',borderRadius:'8px',boxShadow:'0 2px 8px rgba(0,0,0,0.06)',color:'#1C1C1E',fontSize:11}} 
                      formatter={(v:number)=>[formatCurrency(v),'Revenue']}
                    />
                    <Line type="monotone" dataKey="amount" stroke="#0A84FF" strokeWidth={2} dot={{fill:'#0A84FF',r:3.5}}/>
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </>
      )}

      {tab === 'finance' && (
        <>
          <div className="grid grid-cols-3 gap-4">
            <div className="stat-card">
              <p className="text-[10px] text-[#8E8E93] font-bold uppercase">Revenue</p>
              <p className="text-[18px] font-bold text-[#0A84FF] mt-1 tracking-tight">{formatCurrency(stats?.revenue || 0)}</p>
            </div>
            <div className="stat-card">
              <p className="text-[10px] text-[#8E8E93] font-bold uppercase">Expenses</p>
              <p className="text-[18px] font-bold text-[#FF453A] mt-1 tracking-tight">{formatCurrency(totalExpenses)}</p>
            </div>
            <div className="stat-card">
              <p className="text-[10px] text-[#8E8E93] font-bold uppercase">Net Result</p>
              <p className={`text-[18px] font-bold mt-1 tracking-tight ${netProfit >= 0 ? 'text-[#30D158]' : 'text-[#FF453A]'}`}>{formatCurrency(netProfit)}</p>
            </div>
          </div>
          
          <div className="glass-card p-5">
            <h3 className="text-xs font-bold text-[#1C1C1E] uppercase tracking-wider mb-4">Financial Breakdown</h3>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={financeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E5EA"/>
                  <XAxis dataKey="name" stroke="#8E8E93" tick={{fontSize:10, fontWeight:500}}/>
                  <YAxis stroke="#8E8E93" tick={{fontSize:10, fontWeight:500}} tickFormatter={v=>`${(v/1000).toFixed(0)}K`}/>
                  <Tooltip 
                    contentStyle={{backgroundColor:'#FFFFFF',border:'0.5px solid rgba(0,0,0,0.12)',borderRadius:'8px',boxShadow:'0 2px 8px rgba(0,0,0,0.06)',color:'#1C1C1E',fontSize:11}} 
                    formatter={(v:number)=>[formatCurrency(v)]}
                  />
                  <Bar dataKey="value" radius={[5,5,0,0]} barSize={34}>
                    {financeData.map((f,i)=><Cell key={i} fill={f.color}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {tab === 'products' && (
        <div className="glass-card p-10 text-center">
          <Package size={38} className="text-[#8E8E93] mx-auto mb-3"/>
          <p className="text-[#8E8E93] text-xs font-medium max-w-sm mx-auto">
            Products reports and sales metrics are automatically calculated in low-stock alerts and dashboard top sellers lists.
          </p>
        </div>
      )}
    </div>
  )
}
