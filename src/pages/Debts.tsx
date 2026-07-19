/**
 * MELLAH POS — Debts Page
 * Redesigned to macOS + Stripe Dashboard light aesthetic.
 */
import { useState, useEffect } from 'react'
import { formatCurrency } from '../utils/formatters'
import { CreditCard, AlertCircle, CheckCircle, Clock, X } from 'lucide-react'

export default function Debts() {
  const [debts, setDebts] = useState<any[]>([])
  const [tab, setTab] = useState('all')
  const [showPay, setShowPay] = useState<string|null>(null)
  const [payAmount, setPayAmount] = useState('')
  const [payMethod, setPayMethod] = useState<'cash'|'card'|'mobile_money'>('cash')

  useEffect(() => { loadDebts() }, [])

  const loadDebts = async () => {
    const r = await window.electronAPI?.debts.getAll()
    if (r?.success && r.data) setDebts(r.data)
  }

  const handlePay = async () => {
    if (!showPay || !payAmount) return
    const id = crypto.randomUUID()
    const payment = {
      id,
      debt_id: showPay,
      amount: Number(payAmount),
      payment_method: payMethod,
      note: 'Debt repayment'
    }
    const r = await window.electronAPI?.debts.createPayment(payment)
    if (r?.success) {
      setShowPay(null)
      setPayAmount('')
      loadDebts()
    }
  }

  const totalUnpaid = debts.reduce((s,d) => s + ((d.total_amount || 0) - (d.paid_amount || 0)), 0)
  const activeCount = debts.filter(d => d.status !== 'paid').length
  const filtered = tab === 'all' ? debts : debts.filter(d => d.status === tab)

  const statusColor = { pending: 'text-[#FF453A]', partial: 'text-[#FF9F0A]', paid: 'text-[#30D158]' }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-black/[0.04] pb-4">
        <div>
          <h1 className="text-[18px] font-semibold tracking-[-0.4px] text-[#1C1C1E]">Debts Ledger</h1>
          <p className="text-[#8E8E93] text-[13px]">Track customer debts and payment accounts</p>
        </div>
      </div>
      
      {/* Alert banner for total unpaid debts */}
      <div className="relative overflow-hidden rounded-[14px] p-5 bg-[#FFF0F0] border border-[#FF453A]/10 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] text-[#FF453A] font-bold uppercase tracking-wider">Total Unpaid Balance</p>
            <p className="text-[28px] font-bold text-[#FF453A] tracking-tight mt-1">{formatCurrency(totalUnpaid)}</p>
            <p className="text-xs text-[#8E8E93] mt-1 font-medium">Total Cumulative Debt: {formatCurrency(debts.reduce((s,d)=>s+d.total_amount,0))}</p>
          </div>
          <div className="text-right">
            <p className="text-[32px] font-bold text-[#FF453A]">{activeCount}</p>
            <p className="text-xs text-[#8E8E93] font-medium">Active Accounts</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#E5E5EA] p-[3px] rounded-[9px] border border-black/[0.04] w-fit">
        {['all','pending','partial','paid'].map(t => (
          <button 
            key={t} 
            onClick={()=>setTab(t)} 
            className={`px-4 py-1.5 rounded-[7px] text-[11px] font-semibold capitalize transition-all duration-150 ${tab===t?'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]':'text-[#8E8E93] hover:text-[#1C1C1E]'}`}
          >
            {t} ({t==='all'?debts.length:debts.filter(d=>d.status===t).length})
          </button>
        ))}
      </div>

      {/* Debts list */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="text-center py-10 text-[#8E8E93] text-sm">No debts recorded.</div>
        ) : filtered.map(d => {
          const remaining = d.total_amount - d.paid_amount
          return (
            <div key={d.id} className="glass-card p-4 flex items-center justify-between hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-all">
              <div className="flex items-center gap-3">
                <div className={`w-[34px] h-[34px] rounded-lg flex items-center justify-center ${d.status==='paid'?'bg-[#E8F8EF]':'bg-[#FFF0F0]'}`}>
                  {d.status === 'paid' ? <CheckCircle className="text-[#30D158]" size={16}/> : <AlertCircle className={statusColor[d.status as keyof typeof statusColor]} size={16}/>}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1C1C1E]">{d.customer_name}</p>
                  <p className="text-xs text-[#8E8E93] font-medium mt-0.5">{new Date(d.created_at || '').toLocaleDateString()}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-bold text-[#1C1C1E]">{formatCurrency(d.total_amount)}</p>
                  {remaining > 0 && <p className="text-xs text-[#FF453A] mt-0.5 font-bold">Remaining: {formatCurrency(remaining)}</p>}
                  {remaining === 0 && <p className="text-xs text-[#30D158] mt-0.5 font-bold">Paid in full</p>}
                </div>
                {d.status !== 'paid' && (
                  <button 
                    onClick={()=>setShowPay(d.id)} 
                    className="px-3.5 py-1.5 rounded-lg bg-[#30D158]/10 text-[#30D158] text-xs font-semibold hover:bg-[#30D158]/15 transition-all"
                  >
                    + Pay
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Pay Debt Modal */}
      {showPay && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={()=>setShowPay(null)}>
          <div className="bg-white border border-black/10 rounded-2xl p-6 w-full max-w-sm mx-4 animate-slide-in shadow-stripe" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4 border-b border-black/[0.08] pb-2">
              <h3 className="text-base font-bold text-[#1C1C1E]">Record Repayment</h3>
              <button onClick={()=>setShowPay(null)} className="text-gray-400 hover:text-[#1C1C1E]"><X size={16}/></button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Repayment Amount (DA) *</label>
                <input type="number" value={payAmount} onChange={e=>setPayAmount(e.target.value)} placeholder="0" className="input-dark"/>
              </div>
              
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-2">Payment Method</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['cash', 'card', 'mobile_money'] as const).map(m => (
                    <button 
                      key={m} 
                      type="button" 
                      onClick={()=>setPayMethod(m)} 
                      className={`p-2 text-[10px] font-bold rounded-lg border capitalize transition-all ${payMethod===m?'border-[#0A84FF]/20 bg-[#0A84FF]/10 text-[#0A84FF] shadow-inner':'border-black/10 bg-white text-gray-500 hover:text-[#1C1C1E]'}`}
                    >
                      {m.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex gap-2 mt-6 pt-2 border-t border-black/[0.08]">
              <button onClick={()=>setShowPay(null)} className="flex-1 btn-ghost">Cancel</button>
              <button onClick={handlePay} className="flex-1 btn-gold" style={{ backgroundColor: '#0A84FF' }}>Record Payment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
