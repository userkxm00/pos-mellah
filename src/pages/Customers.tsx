/**
 * MELLAH POS — Customers Page
 * Redesigned to macOS + Stripe Dashboard light aesthetic.
 */
import { useState, useEffect } from 'react'
import { formatCurrency, getInitials } from '../utils/formatters'
import { Users, Search, Plus, Phone, MapPin, TrendingUp, Eye, X, UserPlus } from 'lucide-react'
import type { Customer } from '../types'

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')

  useEffect(() => { loadCustomers() }, [])
  const loadCustomers = async () => {
    const r = await window.electronAPI?.customers.getAll()
    if (r?.data) setCustomers(r.data)
  }

  const filtered = customers.filter(c => {
    if (!search) return true
    const q = search.toLowerCase()
    return c.name.toLowerCase().includes(q) || c.phone?.includes(q)
  })

  const totalSpent = customers.reduce((s, c) => s + c.total_spent, 0)
  const totalVisits = customers.reduce((s, c) => s + c.visit_count, 0)

  const handleAdd = async () => {
    if (!name) return
    const customer = { id: crypto.randomUUID(), name, phone, email, address, total_spent: 0, visit_count: 0 }
    await window.electronAPI?.customers.create(customer)
    setCustomers([...customers, customer])
    setShowAdd(false); setName(''); setPhone(''); setEmail(''); setAddress('')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-black/[0.04] pb-4">
        <div>
          <h1 className="text-[18px] font-semibold tracking-[-0.4px] text-[#1C1C1E]">Customers Database</h1>
          <p className="text-[#8E8E93] text-[13px]">Manage your customer accounts and visit analytics</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-gold flex items-center gap-2" style={{ backgroundColor: '#0A84FF' }}>
          <Plus size={15}/>
          <span>Add Customer</span>
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#E8F4FF] text-[#0A84FF] flex items-center justify-center"><Users size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Total Clients</p><p className="text-[15px] font-bold text-[#1C1C1E] mt-0.5">{customers.length}</p></div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#E8F8EF] text-[#30D158] flex items-center justify-center"><UserPlus size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Active Clients</p><p className="text-[15px] font-bold text-[#1C1C1E] mt-0.5">{customers.filter(c => c.visit_count > 0).length}</p></div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#E8F4FF] text-[#0A84FF] flex items-center justify-center"><TrendingUp size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Total Spent</p><p className="text-[15px] font-bold text-[#0A84FF] mt-0.5">{formatCurrency(totalSpent)}</p></div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#FFF4E8] text-[#FF9F0A] flex items-center justify-center"><Eye size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Total Visits</p><p className="text-[15px] font-bold text-[#1C1C1E] mt-0.5">{totalVisits}</p></div>
        </div>
      </div>

      <div className="relative">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"/>
        <input 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
          placeholder="Search customers..." 
          className="w-full bg-white border border-black/10 rounded-lg pl-10 pr-4 py-2 text-xs text-[#1C1C1E] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A84FF]/20 focus:border-[#0A84FF] transition-all"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map(c => (
          <div key={c.id} className="glass-card p-4 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-[#0A84FF]/10 text-[#0A84FF] flex items-center justify-center font-bold text-xs">
                <span>{getInitials(c.name)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-[#1C1C1E] truncate">{c.name}</p>
                {c.phone && <p className="text-xs text-[#8E8E93] flex items-center gap-1 font-medium mt-0.5"><Phone size={10}/>{c.phone}</p>}
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-black/[0.04]">
              <div><p className="text-[10px] text-[#8E8E93] uppercase font-bold">Spent</p><p className="text-sm font-extrabold text-[#0A84FF] mt-0.5">{formatCurrency(c.total_spent)}</p></div>
              <div className="text-right">
                <p className="text-[10px] text-[#8E8E93] uppercase font-bold">Visits</p>
                <p className="text-sm font-bold text-[#1C1C1E] mt-0.5">{c.visit_count}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={() => setShowAdd(false)}>
          <div className="bg-white border border-black/10 rounded-2xl p-6 w-full max-w-md mx-4 animate-slide-in shadow-stripe" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4 border-b border-black/[0.08] pb-2">
              <h3 className="text-base font-bold text-[#1C1C1E]">New Customer Profile</h3>
              <button onClick={() => setShowAdd(false)} className="text-gray-400 hover:text-[#1C1C1E]"><X size={16}/></button>
            </div>
            
            <div className="space-y-3.5">
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Full Name *</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Salim Belkacem" className="input-dark text-xs"/>
              </div>
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Phone Number</label>
                <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="e.g. 0550 23 45 67" className="input-dark text-xs"/>
              </div>
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Email Address</label>
                <input value={email} onChange={e => setEmail(e.target.value)} placeholder="e.g. salim@gmail.com" className="input-dark text-xs"/>
              </div>
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Home Address</label>
                <input value={address} onChange={e => setAddress(e.target.value)} placeholder="e.g. Kouba, Algiers" className="input-dark text-xs"/>
              </div>
            </div>
            
            <div className="flex gap-2 mt-6 pt-2 border-t border-black/[0.08]">
              <button onClick={() => setShowAdd(false)} className="flex-1 btn-ghost">Cancel</button>
              <button onClick={handleAdd} className="flex-1 btn-gold" style={{ backgroundColor: '#0A84FF' }}>Add Customer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
