/**
 * MELLAH POS — Inventory Page
 * Redesigned to macOS + Stripe Dashboard light aesthetic.
 */
import { useState, useEffect } from 'react'
import { formatCurrency } from '../utils/formatters'
import { Warehouse, Package, AlertTriangle, XCircle, Search, ArrowUpDown, History, X } from 'lucide-react'
import type { Product } from '../types'

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([])
  const [movements, setMovements] = useState<any[]>([])
  const [tab, setTab] = useState<'stock'|'alerts'|'history'>('stock')
  const [search, setSearch] = useState('')
  const [showAdjust, setShowAdjust] = useState(false)
  
  // Adjustment state
  const [selectedVariantId, setSelectedVariantId] = useState('')
  const [adjustQty, setAdjustQty] = useState('')
  const [adjustType, setAdjustType] = useState<'adjustment'|'purchase'|'sale'>('adjustment')

  useEffect(() => {
    loadProducts()
    loadMovements()
  }, [])

  const loadProducts = async () => {
    const r = await window.electronAPI?.products.getAll()
    if (r?.success && r.data) setProducts(r.data)
  }

  const loadMovements = async () => {
    const r = await window.electronAPI?.inventory.getMovements()
    if (r?.success && r.data) setMovements(r.data)
  }

  const handleAdjust = async () => {
    if (!selectedVariantId || !adjustQty) return
    const change = Number(adjustQty)
    const r = await window.electronAPI?.inventory.adjustStock(
      selectedVariantId,
      change,
      adjustType,
      'manual-' + Date.now().toString().substring(8)
    )
    if (r?.success) {
      setShowAdjust(false)
      setSelectedVariantId('')
      setAdjustQty('')
      loadProducts()
      loadMovements()
    }
  }

  const allVariants = products.flatMap(p => p.variants?.map(v => ({ ...v, productName: p.name })) || [])
  const totalUnits = allVariants.reduce((s, v) => s + v.stock_quantity, 0)
  const lowStock = allVariants.filter(v => v.stock_quantity > 0 && v.stock_quantity <= v.low_stock_threshold)
  const outOfStock = allVariants.filter(v => v.stock_quantity === 0)

  const filteredVariants = allVariants.filter(v => {
    if (search) {
      const q = search.toLowerCase()
      return v.productName.toLowerCase().includes(q) || v.size?.toLowerCase().includes(q) || v.barcode?.includes(q)
    }
    if (tab === 'alerts') return v.stock_quantity > 0 && v.stock_quantity <= v.low_stock_threshold
    return true
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-black/[0.04] pb-4">
        <div>
          <h1 className="text-[18px] font-semibold tracking-[-0.4px] text-[#1C1C1E]">Inventory & Stock</h1>
          <p className="text-[#8E8E93] text-[13px]">Monitor real-time inventory levels, low warnings, and movements</p>
        </div>
        <button onClick={() => setShowAdjust(true)} className="btn-gold flex items-center gap-2" style={{ backgroundColor: '#0A84FF' }}>
          <ArrowUpDown size={15}/>
          <span>Adjust Stock</span>
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#E8F4FF] text-[#0A84FF] flex items-center justify-center"><Package size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Products</p><p className="text-[15px] font-bold text-[#1C1C1E] mt-0.5">{products.length}</p></div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#E8F8EF] text-[#30D158] flex items-center justify-center"><Warehouse size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Total Units</p><p className="text-[15px] font-bold text-[#1C1C1E] mt-0.5">{totalUnits}</p></div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#FFF4E8] text-[#FF9F0A] flex items-center justify-center"><AlertTriangle size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Low Stock</p><p className="text-[15px] font-bold text-[#FF9F0A] mt-0.5">{lowStock.length}</p></div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#FFF0F0] text-[#FF453A] flex items-center justify-center"><XCircle size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Out of Stock</p><p className="text-[15px] font-bold text-[#FF453A] mt-0.5">{outOfStock.length}</p></div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Navigation tabs */}
        <div className="flex gap-1 bg-[#E5E5EA] p-[3px] rounded-[9px] border border-black/[0.04] w-fit shrink-0">
          {(['stock','alerts','history'] as const).map(t => (
            <button 
              key={t} 
              onClick={()=>setTab(t)} 
              className={`px-4 py-1.5 rounded-[7px] text-[11px] font-semibold capitalize transition-all duration-150 ${tab===t?'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]':'text-[#8E8E93] hover:text-[#1C1C1E]'}`}
            >
              {t} {t==='alerts'?`(${lowStock.length})`:''}
            </button>
          ))}
        </div>
        
        {tab !== 'history' && (
          <div className="flex-1 relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input 
              value={search} 
              onChange={e=>setSearch(e.target.value)} 
              placeholder="Search garments..." 
              className="w-full bg-white border border-black/10 rounded-lg pl-10 pr-4 py-2 text-xs text-[#1C1C1E] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A84FF]/20 focus:border-[#0A84FF] transition-all"
            />
          </div>
        )}
      </div>

      {tab !== 'history' ? (
        <div className="glass-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F2F2F7] border-b border-black/[0.06]">
                <th className="text-left p-3 text-[11px] text-[#8E8E93] font-bold uppercase tracking-wider">Product</th>
                <th className="text-left p-3 text-[11px] text-[#8E8E93] font-bold uppercase tracking-wider">Size</th>
                <th className="text-left p-3 text-[11px] text-[#8E8E93] font-bold uppercase tracking-wider">Color</th>
                <th className="text-center p-3 text-[11px] text-[#8E8E93] font-bold uppercase tracking-wider">Qty</th>
                <th className="text-center p-3 text-[11px] text-[#8E8E93] font-bold uppercase tracking-wider">Threshold</th>
                <th className="text-center p-3 text-[11px] text-[#8E8E93] font-bold uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 bg-white">
              {filteredVariants.length === 0 ? (
                <tr><td colSpan={6} className="p-10 text-center text-[#8E8E93] text-xs font-semibold">No stock items match filters.</td></tr>
              ) : filteredVariants.map(v => (
                <tr key={v.id} className="hover:bg-[#F9F9F9] transition-colors text-xs">
                  <td className="p-3 text-[#1C1C1E] font-bold">{v.productName}</td>
                  <td className="p-3 text-gray-600 font-semibold">{v.size}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 rounded-full border border-black/10 shadow-inner" style={{backgroundColor:v.color}}/>
                      <span className="text-gray-600 font-medium">{v.color_name}</span>
                    </div>
                  </td>
                  <td className="p-3 text-center font-extrabold text-[#1C1C1E]">{v.stock_quantity}</td>
                  <td className="p-3 text-center text-[#8E8E93] font-medium">{v.low_stock_threshold}</td>
                  <td className="p-3 text-center">
                    {v.stock_quantity === 0 ? (
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#FF453A]/10 text-[#FF453A] border border-[#FF453A]/15">Out</span>
                    ) : v.stock_quantity <= v.low_stock_threshold ? (
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#FFF4E8] text-[#FF9F0A] border border-[#FF9F0A]/15">Low</span>
                    ) : (
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#E8F8EF] text-[#30D158] border border-[#30D158]/15">OK</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-2.5">
          {movements.length === 0 ? (
            <div className="text-center py-10 text-[#8E8E93] text-sm">No stock movements history.</div>
          ) : movements.map((m, i) => (
            <div key={i} className="glass-card p-4 flex items-center justify-between hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-all">
              <div className="flex items-center gap-3">
                <div 
                  className={`w-[34px] h-[34px] rounded-lg flex items-center justify-center font-bold ${
                    m.type === 'sale' ? 'bg-[#E8F4FF] text-[#0A84FF]' : m.type === 'purchase' ? 'bg-[#E8F8EF] text-[#30D158]' : 'bg-[#FFF4E8] text-[#FF9F0A]'
                  }`}
                >
                  <History size={15}/>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1C1C1E]">{m.product_name} — {m.size} / {m.color_name}</p>
                  <p className="text-xs text-[#8E8E93] font-medium capitalize mt-0.5">{m.type} • {new Date(m.created_at || '').toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="text-gray-400">{m.before_qty}</span>
                <span className="text-gray-400">→</span>
                <span className="text-[#1C1C1E] font-bold">{m.after_qty}</span>
                <span className={`font-bold ml-2 ${m.change_qty > 0 ? 'text-[#30D158]' : 'text-[#FF453A]'}`}>
                  {m.change_qty > 0 ? `+${m.change_qty}` : m.change_qty}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdjust && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={()=>setShowAdjust(false)}>
          <div className="bg-white border border-black/10 rounded-2xl p-6 w-full max-w-md mx-4 animate-slide-in shadow-stripe" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4 border-b border-black/[0.08] pb-2">
              <h3 className="text-base font-bold text-[#1C1C1E]">Manual Adjust Stock</h3>
              <button onClick={()=>setShowAdjust(false)} className="text-gray-400 hover:text-[#1C1C1E]"><X size={16}/></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1.5">Variant *</label>
                <select value={selectedVariantId} onChange={e=>setSelectedVariantId(e.target.value)} className="input-dark text-xs">
                  <option value="">Select Product Variant</option>
                  {products.flatMap(p => p.variants?.map(v => (
                    <option key={v.id} value={v.id}>{p.name} ({v.size} / {v.color_name}) [Stock: {v.stock_quantity}]</option>
                  )) || [])}
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Stock Change Qty *</label>
                <input type="number" value={adjustQty} onChange={e=>setAdjustQty(e.target.value)} placeholder="e.g. +10 or -5" className="input-dark text-xs"/>
              </div>
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-2">Adjustment Type</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['adjustment', 'purchase', 'sale'] as const).map(t => (
                    <button 
                      key={t} 
                      type="button" 
                      onClick={()=>setAdjustType(t)} 
                      className={`p-2 text-[10px] font-bold rounded-lg border capitalize transition-all ${adjustType===t?'border-[#0A84FF]/25 bg-[#0A84FF]/10 text-[#0A84FF] shadow-inner':'border-black/10 bg-white text-gray-500 hover:text-[#1C1C1E]'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-6 pt-2 border-t border-black/[0.08]">
              <button onClick={()=>setShowAdjust(false)} className="flex-1 btn-ghost">Cancel</button>
              <button onClick={handleAdjust} className="flex-1 btn-gold" style={{ backgroundColor: '#0A84FF' }}>Confirm Adjustment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
