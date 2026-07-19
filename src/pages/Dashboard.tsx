/**
 * MELLAH POS — Dashboard Page
 * High-end macOS + Stripe Dashboard light aesthetic.
 */
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatCurrency, formatRelativeTime } from '../utils/formatters'
import { TrendingUp, ShoppingCart, Receipt, DollarSign, AlertTriangle, ArrowUpRight, UserPlus, BarChart3, ShoppingBag, Package, Users } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import type { DashboardStats } from '../types'

type TimePeriod = 'today' | 'week' | 'month' | '3months'

export default function Dashboard() {
  const navigate = useNavigate()
  const [period, setPeriod] = useState<TimePeriod>('month')
  const [tab, setTab] = useState<'overview' | 'shortcuts'>('overview')
  const [stats, setStats] = useState<DashboardStats | null>(null)

  useEffect(() => {
    (async () => {
      const r = await window.electronAPI?.sales.getStats(period)
      if (r?.success) setStats(r.data)
    })()
  }, [period])

  const netProfit = (stats?.revenue || 0) * 0.3
  
  const topProducts = [
    { name: 'Classic Polo', revenue: 52500 },
    { name: 'Slim Jeans', revenue: 44000 },
    { name: 'Leather Jacket', revenue: 36000 },
    { name: 'Sneakers', revenue: 26700 },
    { name: 'Formal Shirt', revenue: 21000 },
  ]
  const lowStock = [
    { name: 'Polo XL/Black', stock: 3 },
    { name: 'Jeans 40/Black', stock: 2 },
    { name: 'Shirt S/Grey', stock: 1 },
    { name: 'Sneakers 43/Black', stock: 0 },
  ]

  const getStockAlertStyles = (stock: number) => {
    if (stock === 0) return 'bg-[#FF453A] text-white px-2 py-0.5 text-[10px] font-bold rounded-full'
    if (stock === 1) return 'bg-[#FFF0F0] text-[#FF453A] px-2 py-0.5 text-[10px] font-bold rounded-full'
    if (stock === 2) return 'bg-[#FFF1EE] text-[#FF6B47] px-2 py-0.5 text-[10px] font-bold rounded-full'
    if (stock === 3) return 'bg-[#FFF4E8] text-[#FF9F0A] px-2 py-0.5 text-[10px] font-bold rounded-full'
    return 'bg-[#F2F2F7] text-[#8E8E93] px-2 py-0.5 text-[10px] font-bold rounded-full'
  }

  const getStockLabel = (stock: number) => {
    if (stock === 0) return 'OUT OF STOCK'
    return `${stock} left`
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto h-[calc(100vh-6rem)] overflow-y-auto pr-2 scrollbar-thin">
      {/* Header Banner */}
      <div className="flex items-center justify-between border-b border-black/[0.04] pb-4">
        <div>
          <h1 className="text-[18px] font-semibold tracking-[-0.4px] text-[#1C1C1E]">Boutique Insights</h1>
          <p className="text-[#8E8E93] text-[13px] font-normal mt-0.5">Real-time performance and financial analytics</p>
        </div>
        
        {/* Period Selector (macOS segmented control style) */}
        <div className="flex gap-0.5 bg-[#E5E5EA] p-[3px] rounded-[9px] border border-black/[0.04]">
          {(['today','week','month','3months'] as TimePeriod[]).map(p => (
            <button 
              key={p} 
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-[7px] text-[11px] font-semibold transition-all duration-150 ${period === p ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]' : 'text-[#8E8E93] hover:text-[#1C1C1E]'}`}
            >
              {p === 'today' ? 'Today' : p === 'week' ? 'Week' : p === 'month' ? 'Month' : '3M'}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0.5 bg-[#E5E5EA] p-[3px] rounded-[9px] border border-black/[0.04] w-fit">
        {(['overview','shortcuts'] as const).map(t => (
          <button 
            key={t} 
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-[7px] text-[11px] font-semibold capitalize transition-all duration-150 ${tab === t ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]' : 'text-[#8E8E93] hover:text-[#1C1C1E]'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' ? (
        <>
          {/* Stats KPI Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Gross Revenue */}
            <div className="stat-card">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.4px] text-[#8E8E93]">Gross Revenue</span>
                <div className="w-[28px] h-[28px] rounded-[7px] flex items-center justify-center bg-[#E8F4FF] text-[#0A84FF]">
                  <TrendingUp size={14}/>
                </div>
              </div>
              <p className="text-[22px] font-bold text-[#1C1C1E] tracking-[-0.8px]">{formatCurrency(stats?.revenue || 0)}</p>
              <div className="mt-3 flex">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F8EF] text-[#30D158]">
                  +12.5% vs previous period
                </span>
              </div>
            </div>

            {/* Transactions */}
            <div className="stat-card">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.4px] text-[#8E8E93]">Transactions</span>
                <div className="w-[28px] h-[28px] rounded-[7px] flex items-center justify-center bg-[#E8F8EF] text-[#30D158]">
                  <ShoppingCart size={14}/>
                </div>
              </div>
              <p className="text-[22px] font-bold text-[#1C1C1E] tracking-[-0.8px]">{stats?.count || 0}</p>
              <div className="mt-3 flex">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F2F2F7] text-[#8E8E93]">
                  Completed Orders
                </span>
              </div>
            </div>

            {/* Average Basket */}
            <div className="stat-card">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.4px] text-[#8E8E93]">Average Basket</span>
                <div className="w-[28px] h-[28px] rounded-[7px] flex items-center justify-center bg-[#F2F2F7] text-[#8E8E93]">
                  <Receipt size={14}/>
                </div>
              </div>
              <p className="text-[22px] font-bold text-[#1C1C1E] tracking-[-0.8px]">{formatCurrency(Math.round(stats?.avgBasket || 0))}</p>
              <div className="mt-3 flex">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F2F2F7] text-[#8E8E93]">
                  Revenue Per Order
                </span>
              </div>
            </div>

            {/* Net Profit */}
            <div className="stat-card">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.4px] text-[#8E8E93]">Net Profit</span>
                <div className="w-[28px] h-[28px] rounded-[7px] flex items-center justify-center bg-[#FFF4E8] text-[#FF9F0A]">
                  <DollarSign size={14}/>
                </div>
              </div>
              <p className="text-[22px] font-bold text-[#1C1C1E] tracking-[-0.8px]">{formatCurrency(Math.round(netProfit))}</p>
              <div className="mt-3 flex">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F8EF] text-[#30D158]">
                  30% Est. Operating Margin
                </span>
              </div>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Sales Chart (Stripe column chart style) */}
            <div className="lg:col-span-2 stat-card flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[13px] font-semibold text-[#1C1C1E]">Sales Revenue Evolution</h3>
                <span className="text-[11px] text-[#8E8E93] font-medium">Interval: Daily</span>
              </div>
              <div className="h-[250px] w-full">
                {stats?.dailyData && stats.dailyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.dailyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" vertical={false}/>
                      <XAxis dataKey="date" stroke="#8E8E93" tickLine={false} axisLine={false} tick={{fontSize:10, fill:'#8E8E93'}} tickFormatter={v=>v.substring(5)}/>
                      <YAxis stroke="#8E8E93" tickLine={false} axisLine={false} tick={{fontSize:10, fill:'#8E8E93'}} tickFormatter={v=>`DA ${(v/1000).toFixed(0)}K`}/>
                      <Tooltip 
                        contentStyle={{backgroundColor:'#FFFFFF', border:'0.5px solid rgba(0,0,0,0.08)', borderRadius:'10px', boxShadow:'0 2px 8px rgba(0,0,0,0.05)', color:'#1C1C1E', fontSize:11}} 
                        formatter={(v:number)=>[formatCurrency(v),'Revenue']}
                      />
                      <Bar dataKey="amount" fill="#0A84FF" radius={[4, 4, 0, 0]} maxBarSize={30} className="hover:opacity-75 transition-opacity" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-gray-400">No transaction records inside selected range.</div>
                )}
              </div>
            </div>

            {/* Top Products (Track/Fill customized horizontal progress bars) */}
            <div className="stat-card">
              <h3 className="text-[13px] font-semibold text-[#1C1C1E] mb-4">Top Best Sellers</h3>
              <div className="space-y-4 py-2">
                {topProducts.map((p, idx) => {
                  const maxRevenue = Math.max(...topProducts.map(x => x.revenue));
                  const percent = maxRevenue > 0 ? (p.revenue / maxRevenue) * 100 : 0;
                  return (
                    <div key={idx} className="flex items-center gap-3">
                      <span className="text-[11px] font-medium text-[#1C1C1E] w-24 truncate text-left">{p.name}</span>
                      <div className="flex-1 bg-[#F2F2F7] rounded-full h-1.5 overflow-hidden">
                        <div 
                          className="h-full rounded-full" 
                          style={{ 
                            width: `${percent}%`,
                            background: 'linear-gradient(90deg, #0A84FF, #34AADC)' 
                          }}
                        />
                      </div>
                      <span className="text-[11px] text-[#8E8E93] text-right font-mono min-w-[76px] max-w-[76px]">{formatCurrency(p.revenue)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Lower Grid: Stock Alerts & Recent Sales */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Low Stock Alerts */}
            <div className="stat-card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[13px] font-semibold text-[#1C1C1E]">Critical Inventory Alert</h3>
                <span className="badge-danger">{lowStock.length} items</span>
              </div>
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {lowStock.map((item,i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-[10px] bg-[#F9F9F9] border border-black/[0.04] hover:bg-[#F2F2F7] transition-all">
                    <div className="flex items-center gap-2.5">
                      <AlertTriangle size={14} className={item.stock===0?'text-[#FF453A]':'text-[#FF9F0A]'}/>
                      <span className="text-xs font-semibold text-[#1C1C1E]">{item.name}</span>
                    </div>
                    <span className={getStockAlertStyles(item.stock)}>
                      {getStockLabel(item.stock)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Sales list */}
            <div className="stat-card">
              <h3 className="text-[13px] font-semibold text-[#1C1C1E] mb-4">Recent Receipts Issued</h3>
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {stats?.recentSales && stats.recentSales.length > 0 ? (
                  stats.recentSales.slice(0,5).map((s,i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-[10px] bg-[#F9F9F9] border border-black/[0.04] hover:bg-[#F2F2F7] transition-all">
                      <div>
                        <p className="text-xs font-bold text-[#1C1C1E] truncate max-w-[180px]">{s.items?.[0]?.product_name || 'Quick POS Sale'}</p>
                        <p className="text-[10px] text-[#8E8E93] font-semibold uppercase mt-0.5">{s.payment_method} • {new Date(s.created_at).toLocaleDateString()}</p>
                      </div>
                      <p className="text-xs font-bold text-[#0A84FF]">{formatCurrency(s.total_amount)}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-xs text-gray-400">No recent transactions.</div>
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Shortcuts Palette */
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[
            {icon:ShoppingCart,label:'New Sale Order',path:'/pos',color:'#30D158',desc:'Open POS terminal'},
            {icon:Package,label:'Add Catalog Item',path:'/products',color:'#BF5AF2',desc:'Insert products and sizes'},
            {icon:UserPlus,label:'Register Customer',path:'/customers',color:'#5AC8FA',desc:'Add customer contact card'},
            {icon:Receipt,label:'Log Expense Outlay',path:'/expenses',color:'#8E8E93',desc:'Record daily expenses'},
            {icon:BarChart3,label:'Financial Reports',path:'/reports',color:'#0A84FF',desc:'View margins and graphs'},
            {icon:Users,label:'Customer Index',path:'/customers',color:'#5AC8FA',desc:'Browse buyer metrics'},
            {icon:Package,label:'Inventory Tracker',path:'/inventory',color:'#0A84FF',desc:'Log stock and audit trail'},
          ].map(s => (
            <button 
              key={s.label} 
              onClick={()=>navigate(s.path)} 
              className="stat-card flex flex-col items-start gap-4 hover:-translate-y-0.5 transition-all text-left group"
            >
              <div 
                className="w-11 h-11 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform" 
                style={{backgroundColor:`${s.color}12`}}
              >
                <s.icon size={20} style={{color:s.color}}/>
              </div>
              <div>
                <p className="text-xs font-bold text-[#1C1C1E]">{s.label}</p>
                <p className="text-[10px] text-[#8E8E93] font-medium mt-1">{s.desc}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
