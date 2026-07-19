/**
 * MELLAH POS — Expenses Page
 * Redesigned to macOS + Stripe Dashboard light aesthetic.
 */
import { useState, useEffect } from 'react'
import { formatCurrency } from '../utils/formatters'
import { Receipt, Plus, X, DollarSign, TrendingUp, Hash } from 'lucide-react'

const CATEGORIES = ['rent','salaries','utilities','transport','supplies','maintenance','other'] as const
const CAT_COLORS: Record<string,string> = { rent:'#FF453A', salaries:'#0A84FF', utilities:'#FF9F0A', transport:'#BF5AF2', supplies:'#30D158', maintenance:'#5AC8FA', other:'#8E8E93' }

export default function Expenses() {
  const [expenses, setExpenses] = useState<any[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [selectedCat, setSelectedCat] = useState<'rent'|'salaries'|'utilities'|'transport'|'supplies'|'maintenance'|'other'>('rent')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [method, setMethod] = useState<'cash'|'card'|'mobile_money'>('cash')

  useEffect(() => { loadExpenses() }, [])

  const loadExpenses = async () => {
    const r = await window.electronAPI?.expenses.getAll()
    if (r?.success && r.data) setExpenses(r.data)
  }

  const handleAdd = async () => {
    if (!amount) return
    const id = crypto.randomUUID()
    const newExpense = {
      id,
      category: selectedCat,
      amount: Number(amount),
      description,
      payment_method: method,
      created_at: new Date().toISOString()
    }
    const r = await window.electronAPI?.expenses.create(newExpense)
    if (r?.success) {
      setExpenses([newExpense, ...expenses])
      setShowAdd(false)
      setAmount(''); setDescription(''); setMethod('cash')
    }
  }

  const total = expenses.reduce((s,e) => s + (e.amount || 0), 0)
  const avg = expenses.length > 0 ? total / expenses.length : 0
  const max = expenses.length > 0 ? Math.max(...expenses.map(e=>e.amount || 0)) : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-black/[0.04] pb-4">
        <div>
          <h1 className="text-[18px] font-semibold tracking-[-0.4px] text-[#1C1C1E]">Business Expenses</h1>
          <p className="text-[#8E8E93] text-[13px]">Track and manage daily shop expenses</p>
        </div>
        <button onClick={()=>setShowAdd(true)} className="btn-gold flex items-center gap-2" style={{ backgroundColor: '#0A84FF' }}>
          <Plus size={15}/>
          <span>Add Expense</span>
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#F2F2F7] text-[#1C1C1E] flex items-center justify-center"><Hash size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Count</p><p className="text-[15px] font-bold text-[#1C1C1E] mt-0.5">{expenses.length}</p></div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#FFF0F0] text-[#FF453A] flex items-center justify-center"><DollarSign size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Total</p><p className="text-[15px] font-bold text-[#FF453A] mt-0.5">{formatCurrency(total)}</p></div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#FFF4E8] text-[#FF9F0A] flex items-center justify-center"><TrendingUp size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Average</p><p className="text-[15px] font-bold text-[#1C1C1E] mt-0.5">{formatCurrency(Math.round(avg))}</p></div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#E8F4FF] text-[#0A84FF] flex items-center justify-center"><Receipt size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Highest</p><p className="text-[15px] font-bold text-[#0A84FF] mt-0.5">{formatCurrency(max)}</p></div>
        </div>
      </div>

      <div className="space-y-2.5">
        {expenses.length === 0 ? (
          <div className="text-center py-10 text-[#8E8E93] text-sm">No expenses recorded.</div>
        ) : expenses.map(e => (
          <div key={e.id} className="glass-card p-4 flex items-center justify-between hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-all">
            <div className="flex items-center gap-3">
              <div className="w-[34px] h-[34px] rounded-lg flex items-center justify-center font-bold" style={{backgroundColor:(CAT_COLORS[e.category] || '#8E8E93')+'15'}}>
                <Receipt size={15} style={{color:(CAT_COLORS[e.category] || '#8E8E93')}}/>
              </div>
              <div>
                <p className="text-sm font-bold text-[#1C1C1E] capitalize">{e.category}</p>
                <p className="text-xs text-[#8E8E93] font-medium mt-0.5">{e.description || 'No description'} • {new Date(e.created_at || '').toLocaleDateString()}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-[#FF453A]">{formatCurrency(e.amount)}</p>
              <p className="text-xs text-[#8E8E93] font-medium capitalize mt-0.5">{e.payment_method}</p>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={()=>setShowAdd(false)}>
          <div className="bg-white border border-black/10 rounded-2xl p-6 w-full max-w-md mx-4 animate-slide-in shadow-stripe" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4 border-b border-black/[0.08] pb-2">
              <h3 className="text-base font-bold text-[#1C1C1E]">Log Expense Outlay</h3>
              <button onClick={()=>setShowAdd(false)} className="text-gray-400 hover:text-[#1C1C1E]"><X size={16}/></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-2">Category</label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map(c => (
                    <button 
                      key={c} 
                      type="button" 
                      onClick={()=>setSelectedCat(c)} 
                      className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all border ${selectedCat === c ? 'text-white border-transparent' : 'bg-white text-gray-500 border-black/10 hover:text-[#1C1C1E]'}`}
                      style={selectedCat===c?{backgroundColor:CAT_COLORS[c]}:{}}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Expense Amount (DA) *</label>
                <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0" className="input-dark"/>
              </div>
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Description / Notes</label>
                <input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Optional details..." className="input-dark"/>
              </div>
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-2">Payment Method</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['cash', 'card', 'mobile_money'] as const).map(m => (
                    <button 
                      key={m} 
                      type="button" 
                      onClick={()=>setMethod(m)} 
                      className={`p-2 text-[10px] font-bold rounded-lg border capitalize transition-all ${method===m?'border-[#0A84FF]/25 bg-[#0A84FF]/10 text-[#0A84FF] shadow-inner':'border-black/10 bg-white text-gray-500 hover:text-[#1C1C1E]'}`}
                    >
                      {m.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-6 pt-2 border-t border-black/[0.08]">
              <button onClick={()=>setShowAdd(false)} className="flex-1 btn-ghost">Cancel</button>
              <button onClick={handleAdd} className="flex-1 btn-gold" style={{ backgroundColor: '#0A84FF' }}>+ Record Outlay</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
