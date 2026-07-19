/**
 * MELLAH POS — Products Page
 * Redesigned to macOS + Stripe Dashboard light aesthetic.
 * Manage catalog products, categories, seasons, and dynamic variants.
 * Features a visual color picker, preset colors grid, preset size templates,
 * a dynamic Matrix Inventory Grid, and a Thermal Barcode Label Printing system.
 */
import { useState, useEffect } from 'react'
import { formatCurrency } from '../utils/formatters'
import { Package, Search, Plus, AlertTriangle, DollarSign, Layers, ShoppingBag, Edit2, Trash2, X, Check, Printer } from 'lucide-react'
import type { Product } from '../types'

const PRESET_SIZES = [
  'S', 'M', 'L', 'XL', 'XXL', 'Free',
  '30', '32', '34', '36', '38', '39', '40', '41', '42', '43', '44', '45', '46'
]

const SIZE_TEMPLATES = {
  clothes: ['S', 'M', 'L', 'XL', 'XXL'],
  pants: ['30', '32', '34', '36', '38', '40', '42'],
  shoes: ['39', '40', '41', '42', '43', '44', '45', '46'],
}

const PRESET_COLORS = [
  { hex: '#000000', name: 'Black' },
  { hex: '#FFFFFF', name: 'White' },
  { hex: '#808080', name: 'Grey' },
  { hex: '#000080', name: 'Navy' },
  { hex: '#0000FF', name: 'Blue' },
  { hex: '#FF0000', name: 'Red' },
  { hex: '#008000', name: 'Green' },
  { hex: '#F5F5DC', name: 'Beige' },
  { hex: '#8B4513', name: 'Brown' },
  { hex: '#FFC0CB', name: 'Pink' },
  { hex: '#808000', name: 'Olive' },
  { hex: '#D2B48C', name: 'Khaki' },
  { hex: '#800080', name: 'Purple' },
  { hex: '#FFA500', name: 'Orange' },
]

// Offline-ready SVG Barcode Renderer Component
function BarcodeSVG({ value, id = 'preview-barcode' }: { value: string; id?: string }) {
  // Generate deterministic bar widths based on the barcode digits
  const lines: number[] = []
  const seed = value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  let rand = seed
  for (let i = 0; i < 40; i++) {
    rand = (rand * 9301 + 49297) % 233280
    lines.push(1 + (rand % 3)) // Widths: 1, 2, or 3
  }
  return (
    <svg id={id} width="140" height="40" viewBox="0 0 140 40" className="mx-auto select-none">
      <g fill="#000000">
        {lines.map((w, idx) => {
          if (idx % 2 === 0) {
            // Black bar
            const x = lines.slice(0, idx).reduce((sum, val) => sum + val * 2, 0)
            return <rect key={idx} x={x} y="0" width={w * 1.5} height="30" />
          }
          return null // Transparent space
        })}
      </g>
      <text x="70" y="38" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#000000">{value}</text>
    </svg>
  )
}

export default function Products() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [seasonFilter, setSeasonFilter] = useState('all')

  // Add Product modal state
  const [showAddModal, setShowAddModal] = useState(false)
  const [newProdName, setNewProdName] = useState('')
  const [newProdCat, setNewProdCat] = useState('')
  const [newProdCost, setNewProdCost] = useState('')
  const [newProdSell, setNewProdSell] = useState('')
  const [newProdSeason, setNewProdSeason] = useState('all')
  const [newProdFeatured, setNewProdFeatured] = useState(false)
  
  // Matrix / List display view mode for variants
  const [variantsViewMode, setVariantsViewMode] = useState<'matrix' | 'list'>('matrix')

  // Selection states for variations
  const [selectedSizes, setSelectedSizes] = useState<string[]>(['M', 'L'])
  const [customSize, setCustomSize] = useState('')
  const [selectedColors, setSelectedColors] = useState<any[]>([
    { hex: '#000000', name: 'Black' },
    { hex: '#FFFFFF', name: 'White' }
  ])

  // Custom color creation state
  const [customColorHex, setCustomColorHex] = useState('#0A84FF')
  const [customColorName, setCustomColorName] = useState('')

  const [generatedVariants, setGeneratedVariants] = useState<any[]>([])

  // Barcode Thermal Label Printing states
  const [showPrintModal, setShowPrintModal] = useState(false)
  const [printProduct, setPrintProduct] = useState<Product | null>(null)
  const [printVariant, setPrintVariant] = useState<any>(null)
  const [printQuantity, setPrintQuantity] = useState<number>(1)
  const [storeName, setStoreName] = useState<string>('MELLAH BOUTIQUE')

  useEffect(() => {
    loadData()
    fetchStoreName()
  }, [])

  // Regenerate variants automatically when sizes or colors selection changes (preserving user config)
  useEffect(() => {
    if (showAddModal) {
      handleGenerateVariants()
    }
  }, [selectedSizes, selectedColors, showAddModal])

  const loadData = async () => {
    const [pRes, cRes] = await Promise.all([
      window.electronAPI?.products.getAll(),
      window.electronAPI?.categories.getAll(),
    ])
    if (pRes?.data) setProducts(pRes.data)
    if (cRes?.data) setCategories(cRes.data)
  }

  const fetchStoreName = async () => {
    const res = await window.electronAPI?.settings.get('store_name')
    if (res?.success && res.data) {
      setStoreName(res.data)
    }
  }

  // Size template applier
  const applySizeTemplate = (type: 'clothes' | 'pants' | 'shoes') => {
    setSelectedSizes(SIZE_TEMPLATES[type])
  }

  const clearAllSizes = () => {
    setSelectedSizes([])
  }

  // Size toggle helper
  const toggleSize = (size: string) => {
    if (selectedSizes.includes(size)) {
      setSelectedSizes(selectedSizes.filter(s => s !== size))
    } else {
      setSelectedSizes([...selectedSizes, size])
    }
  }

  // Custom size addition helper
  const addCustomSize = () => {
    if (customSize && !selectedSizes.includes(customSize)) {
      setSelectedSizes([...selectedSizes, customSize])
      setCustomSize('')
    }
  }

  // Color toggle helper
  const toggleColor = (color: { hex: string, name: string }) => {
    const exists = selectedColors.some(c => c.hex.toLowerCase() === color.hex.toLowerCase())
    if (exists) {
      setSelectedColors(selectedColors.filter(c => c.hex.toLowerCase() !== color.hex.toLowerCase()))
    } else {
      setSelectedColors([...selectedColors, color])
    }
  }

  // Custom color addition helper
  const addCustomColor = () => {
    if (!customColorName) return
    const newColor = { hex: customColorHex, name: customColorName }
    const exists = selectedColors.some(c => c.hex.toLowerCase() === customColorHex.toLowerCase())
    if (!exists) {
      setSelectedColors([...selectedColors, newColor])
      setCustomColorName('')
    }
  }

  // Generate variants list (preserving existing stock/barcodes configured by the user)
  const handleGenerateVariants = () => {
    const list: any[] = []
    selectedSizes.forEach(size => {
      selectedColors.forEach(col => {
        const existing = generatedVariants.find(
          v => v.size === size && v.color.toLowerCase() === col.hex.toLowerCase()
        )
        list.push({
          id: existing?.id || crypto.randomUUID(),
          size,
          color: col.hex,
          color_name: col.name,
          barcode: existing?.barcode || Math.floor(100000000000 + Math.random() * 900000000000).toString(),
          stock_quantity: existing?.stock_quantity ?? 10,
          low_stock_threshold: existing?.low_stock_threshold ?? 3
        })
      })
    })
    setGeneratedVariants(list)
  }

  // Helper to retrieve and edit cell in Matrix Grid
  const getCellVariant = (colorHex: string, size: string) => {
    return generatedVariants.find(
      v => v.color.toLowerCase() === colorHex.toLowerCase() && v.size === size
    )
  }

  const updateCellStock = (colorHex: string, size: string, qty: number) => {
    setGeneratedVariants(prev =>
      prev.map(v => {
        if (v.color.toLowerCase() === colorHex.toLowerCase() && v.size === size) {
          return { ...v, stock_quantity: qty }
        }
        return v
      })
    )
  }

  const updateCellBarcode = (colorHex: string, size: string, code: string) => {
    setGeneratedVariants(prev =>
      prev.map(v => {
        if (v.color.toLowerCase() === colorHex.toLowerCase() && v.size === size) {
          return { ...v, barcode: code }
        }
        return v
      })
    )
  }

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProdName || !newProdCat || !newProdCost || !newProdSell) return

    const product_id = crypto.randomUUID()
    const product = {
      id: product_id,
      name: newProdName,
      category_id: newProdCat,
      description: 'Fashion Product',
      image_path: '',
      season: newProdSeason,
      active: 1,
      featured: newProdFeatured ? 1 : 0,
      selling_price: Number(newProdSell),
      purchase_cost: Number(newProdCost)
    }

    const r = await window.electronAPI?.products.create(product)
    if (r?.success) {
      const varsToSave = generatedVariants.length > 0 ? generatedVariants : [
        {
          id: crypto.randomUUID(),
          product_id,
          size: 'Free',
          color: '#0A84FF',
          color_name: 'Blue',
          barcode: Math.floor(100000000000 + Math.random() * 900000000000).toString(),
          stock_quantity: 10,
          low_stock_threshold: 3
        }
      ]

      for (const v of varsToSave) {
        await window.electronAPI?.products.createVariant({
          ...v,
          product_id
        })
      }

      setShowAddModal(false)
      setNewProdName('')
      setNewProdCost('')
      setNewProdSell('')
      setNewProdSeason('all')
      setNewProdFeatured(false)
      setSelectedSizes(['M', 'L'])
      setSelectedColors([
        { hex: '#000000', name: 'Black' },
        { hex: '#FFFFFF', name: 'White' }
      ])
      setGeneratedVariants([])
      loadData()
    }
  }

  // Open printing utility modal for product
  const handleOpenPrintModal = (prod: Product) => {
    setPrintProduct(prod)
    if (prod.variants && prod.variants.length > 0) {
      setPrintVariant(prod.variants[0])
    }
    setPrintQuantity(5) // Default quantity
    setShowPrintModal(true)
  }

  const handlePrintLabels = () => {
    if (!printProduct || !printVariant) return

    const printWindow = window.open('', '_blank')
    if (printWindow) {
      let labelsHTML = ''
      for (let i = 0; i < printQuantity; i++) {
        labelsHTML += `
          <div class="label-card">
            <div class="store-name">${storeName}</div>
            <div class="product-title">${printProduct.name}</div>
            <div class="product-variant">Size: ${printVariant.size} | Color: ${printVariant.color_name}</div>
            <div class="price">${formatCurrency(printProduct.selling_price)}</div>
            <div class="barcode-svg">
              ${document.getElementById('modal-print-barcode')?.innerHTML || ''}
            </div>
          </div>
        `
      }

      printWindow.document.write(`
        <html>
          <head>
            <title>Print Labels - ${printProduct.name}</title>
            <style>
              @page {
                size: 50mm 30mm;
                margin: 0;
              }
              body {
                margin: 0;
                padding: 0;
                font-family: 'Courier New', Courier, monospace;
                -webkit-print-color-adjust: exact;
                background-color: #fff;
              }
              .label-card {
                width: 50mm;
                height: 30mm;
                box-sizing: border-box;
                padding: 1.5mm;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                align-items: center;
                text-align: center;
                page-break-after: always;
                overflow: hidden;
              }
              .store-name {
                font-size: 6px;
                font-weight: bold;
                text-transform: uppercase;
                letter-spacing: 0.8px;
                border-bottom: 0.5px solid #000;
                width: 90%;
                padding-bottom: 1px;
              }
              .product-title {
                font-size: 8px;
                font-weight: bold;
                margin-top: 1px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                width: 100%;
              }
              .product-variant {
                font-size: 6.5px;
                font-weight: bold;
                margin-top: 1px;
              }
              .price {
                font-size: 9px;
                font-weight: bold;
                margin-top: 1px;
              }
              .barcode-svg svg {
                width: 42mm;
                height: 8.5mm;
              }
            </style>
          </head>
          <body onload="window.print(); window.close();">
            ${labelsHTML}
          </body>
        </html>
      `)
      printWindow.document.close()
    }
  }

  const filtered = products.filter(p => {
    if (catFilter !== 'all' && p.category_id !== catFilter) return false
    if (seasonFilter !== 'all' && p.season !== seasonFilter) return false
    if (search) {
      const q = search.toLowerCase()
      return p.name.toLowerCase().includes(q)
    }
    return true
  })

  const totalStock = products.reduce((s, p) => s + (p.variants?.reduce((a, v) => a + v.stock_quantity, 0) || 0), 0)
  const lowStockCount = products.filter(p => p.variants?.some(v => v.stock_quantity <= v.low_stock_threshold)).length
  const totalCapital = products.reduce((s, p) => s + p.purchase_cost * (p.variants?.reduce((a, v) => a + v.stock_quantity, 0) || 0), 0)

  return (
    <div className="space-y-6 h-[calc(100vh-6rem)] overflow-y-auto pr-2 scrollbar-thin">
      <div className="flex items-center justify-between border-b border-black/[0.04] pb-4">
        <div>
          <h1 className="text-[18px] font-semibold tracking-[-0.4px] text-[#1C1C1E]">Product Catalog</h1>
          <p className="text-[#8E8E93] text-[13px] font-normal mt-0.5">Manage garment inventory, seasons, and size variations</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn-gold flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
          <Plus size={15}/>
          <span>Add New Product</span>
        </button>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#E8F4FF] text-[#0A84FF] flex items-center justify-center"><Package size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Products</p><p className="text-[15px] font-bold text-[#1C1C1E] mt-0.5">{products.length}</p></div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#E8F8EF] text-[#30D158] flex items-center justify-center"><Layers size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Total Stock Units</p><p className="text-[15px] font-bold text-[#1C1C1E] mt-0.5">{totalStock}</p></div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#FFF0F0] text-[#FF453A] flex items-center justify-center"><AlertTriangle size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Low Stock Warnings</p><p className="text-[15px] font-bold text-[#FF453A] mt-0.5">{lowStockCount}</p></div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <div className="w-[34px] h-[34px] rounded-lg bg-[#E8F4FF] text-[#0A84FF] flex items-center justify-center"><DollarSign size={16}/></div>
          <div><p className="text-[10px] text-[#8E8E93] font-bold uppercase">Asset Value</p><p className="text-[15px] font-bold text-[#0A84FF] mt-0.5">{formatCurrency(totalCapital)}</p></div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 bg-white p-3 border border-black/10 rounded-xl shrink-0 shadow-sm">
        <div className="flex-1 relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"/>
          <input 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            placeholder="Filter catalog..." 
            className="w-full bg-white border border-black/10 rounded-lg pl-10 pr-4 py-2 text-xs text-[#1C1C1E] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A84FF]/20 focus:border-[#0A84FF] transition-all"
          />
        </div>
        <select 
          value={catFilter} 
          onChange={e => setCatFilter(e.target.value)} 
          className="bg-white border border-black/10 rounded-lg px-3 py-2 text-xs text-[#1C1C1E] focus:outline-none w-44"
        >
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select 
          value={seasonFilter} 
          onChange={e => setSeasonFilter(e.target.value)} 
          className="bg-white border border-black/10 rounded-lg px-3 py-2 text-xs text-[#1C1C1E] focus:outline-none w-36"
        >
          <option value="all">All Seasons</option>
          <option value="summer">Summer</option>
          <option value="winter">Winter</option>
          <option value="ramadan">Ramadan</option>
        </select>
      </div>

      {/* Product list */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="text-center py-10 text-[#8E8E93] text-sm">No items found in your catalog.</div>
        ) : filtered.map(p => {
          const stock = p.variants?.reduce((s, v) => s + v.stock_quantity, 0) || 0
          const cat = categories.find(c => c.id === p.category_id)
          return (
            <div key={p.id} className="glass-card p-4 flex items-center gap-4 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-all">
              <div className="w-12 h-12 rounded-lg bg-[#F2F2F7] border border-black/[0.04] flex items-center justify-center shrink-0">
                <ShoppingBag size={20} className="text-[#8E8E93]"/>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-[#1C1C1E] truncate">{p.name}</p>
                  {p.featured === 1 && <span className="bg-[#0A84FF]/10 text-[#0A84FF] text-[9px] font-bold px-2 py-0.5 rounded-full border border-[#0A84FF]/15">⭐ Featured</span>}
                </div>
                <div className="flex items-center gap-3 mt-1.5">
                  {cat && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{backgroundColor:cat.color+'15',color:cat.color}}>{cat.name}</span>}
                  <span className="text-[10px] text-[#8E8E93] font-semibold">{p.variants?.length || 0} variations</span>
                  <span className="text-[10px] text-[#8E8E93] font-semibold capitalize">{p.season} collection</span>
                </div>
              </div>
              
              {/* Color swatches */}
              <div className="flex gap-1">
                {[...new Set(p.variants?.map(v => v.color))].slice(0, 4).map((c, i) => (
                  <div key={i} className="w-4 h-4 rounded-full border border-black/10 shadow-inner" style={{backgroundColor:c}}/>
                ))}
              </div>

              <div className="text-right min-w-[120px]">
                <p className="text-sm font-extrabold text-[#0A84FF]">{formatCurrency(p.selling_price)}</p>
                <p className={`text-xs mt-1 font-bold ${stock <= 5 ? 'text-[#FF9F0A]' : 'text-[#8E8E93]'}`}>{stock} units total</p>
              </div>
              <div className="flex gap-0.5 border-l border-black/[0.08] pl-3">
                <button onClick={() => handleOpenPrintModal(p)} className="p-2 rounded-lg text-gray-400 hover:text-[#FF9F0A] hover:bg-black/5 transition-all" title="Print Barcode Labels"><Printer size={13}/></button>
                <button className="p-2 rounded-lg text-gray-400 hover:text-[#0A84FF] hover:bg-black/5 transition-all"><Edit2 size={13}/></button>
                <button className="p-2 rounded-lg text-gray-400 hover:text-[#FF453A] hover:bg-black/5 transition-all"><Trash2 size={13}/></button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={() => setShowAddModal(false)}>
          <div className="bg-white border border-black/10 rounded-2xl p-6 w-full max-w-3xl mx-4 animate-slide-in max-h-[90vh] overflow-y-auto scrollbar-thin shadow-stripe" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4 border-b border-black/[0.08] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#1C1C1E]">Create New Catalog Product</h3>
                <p className="text-xs text-[#8E8E93] mt-0.5">Define name, margins, and select size/color variations</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-[#1C1C1E] p-1 hover:bg-black/5 rounded-lg"><X size={16}/></button>
            </div>
            
            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Product Name *</label><input required type="text" value={newProdName} onChange={e=>setNewProdName(e.target.value)} placeholder="e.g. Classic Slim Fit Jeans" className="input-dark text-xs"/></div>
                <div>
                  <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Category *</label>
                  <select required value={newProdCat} onChange={e=>setNewProdCat(e.target.value)} className="input-dark text-xs">
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div><label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Purchase Cost (DA) *</label><input required type="number" value={newProdCost} onChange={e=>setNewProdCost(e.target.value)} placeholder="0" className="input-dark text-xs"/></div>
                <div><label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Selling Price (DA) *</label><input required type="number" value={newProdSell} onChange={e=>setNewProdSell(e.target.value)} placeholder="0" className="input-dark text-xs"/></div>
                <div>
                  <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Season</label>
                  <select value={newProdSeason} onChange={e=>setNewProdSeason(e.target.value)} className="input-dark text-xs">
                    <option value="all">All Year</option>
                    <option value="summer">Summer</option>
                    <option value="winter">Winter</option>
                    <option value="ramadan">Ramadan</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 py-1">
                <input type="checkbox" id="featured" checked={newProdFeatured} onChange={e=>setNewProdFeatured(e.target.checked)} className="rounded border-black/10 text-[#0A84FF] bg-white focus:ring-[#0A84FF]/30"/>
                <label htmlFor="featured" className="text-xs text-[#1C1C1E] font-medium">Feature this product in POS Quick Grid</label>
              </div>

              {/* VARIATION CONFIGURATION AREA */}
              <div className="border-t border-black/[0.08] pt-4 space-y-4">
                <h4 className="text-xs font-bold text-[#1C1C1E] uppercase tracking-wider">Configure Variations</h4>
                
                {/* Visual Sizes Selector */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[10px] text-[#8E8E93] font-bold uppercase">Select Sizes</label>
                    
                    {/* Size Templates Buttons */}
                    <div className="flex gap-1 bg-[#F2F2F7] p-0.5 rounded-lg border border-black/5">
                      <button type="button" onClick={() => applySizeTemplate('clothes')} className="px-2 py-0.5 hover:text-[#1C1C1E] text-gray-500 text-[10px] font-semibold transition-all">👕 Clothes</button>
                      <button type="button" onClick={() => applySizeTemplate('pants')} className="px-2 py-0.5 hover:text-[#1C1C1E] text-gray-500 text-[10px] font-semibold transition-all">👖 Pants</button>
                      <button type="button" onClick={() => applySizeTemplate('shoes')} className="px-2 py-0.5 hover:text-[#1C1C1E] text-gray-500 text-[10px] font-semibold transition-all">👟 Shoes</button>
                      <button type="button" onClick={clearAllSizes} className="px-2 py-0.5 hover:text-[#FF453A] text-gray-500 text-[10px] font-bold transition-all border-l border-black/10">Clear</button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {PRESET_SIZES.map(size => {
                      const selected = selectedSizes.includes(size)
                      return (
                        <button 
                          key={size} 
                          type="button" 
                          onClick={() => toggleSize(size)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all border ${selected ? 'border-[#0A84FF] bg-[#0A84FF]/10 text-[#0A84FF] shadow-sm' : 'border-black/10 bg-white text-gray-500 hover:text-[#1C1C1E]'}`}
                        >
                          {size}
                        </button>
                      )
                    })}
                  </div>
                  <div className="flex gap-2 max-w-xs">
                    <input 
                      type="text" 
                      placeholder="Add custom size (e.g. 48)" 
                      value={customSize} 
                      onChange={e=>setCustomSize(e.target.value)} 
                      className="w-full bg-white border border-black/10 rounded-lg px-3 py-1 text-xs text-[#1C1C1E] placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#0A84FF]/30"
                    />
                    <button 
                      type="button" 
                      onClick={addCustomSize} 
                      className="px-3 py-1 bg-white border border-black/10 hover:border-[#0A84FF]/40 text-[#1C1C1E] text-xs rounded-lg font-semibold"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Visual Colors Selector */}
                <div>
                  <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-2">Select Colors</label>
                  
                  {/* Preset Colors Grid */}
                  <div className="grid grid-cols-7 gap-2 mb-4 bg-[#F9F9F9] border border-black/5 rounded-xl p-3 max-w-xl">
                    {PRESET_COLORS.map(color => {
                      const selected = selectedColors.some(c => c.hex.toLowerCase() === color.hex.toLowerCase())
                      return (
                        <button 
                          key={color.hex} 
                          type="button" 
                          onClick={() => toggleColor(color)}
                          className="w-10 h-10 rounded-full border border-black/10 flex items-center justify-center relative shadow-md cursor-pointer hover:scale-105 transition-transform"
                          style={{ backgroundColor: color.hex }}
                          title={color.name}
                        >
                          {selected && (
                            <div className="w-5 h-5 rounded-full bg-black/60 flex items-center justify-center">
                              <Check size={12} className="text-white" />
                            </div>
                          )}
                        </button>
                      )
                    })}
                  </div>

                  {/* Custom Color Creator */}
                  <div className="bg-[#F9F9F9] border border-black/5 rounded-xl p-4 max-w-xl space-y-3 shadow-sm">
                    <p className="text-[10px] text-[#8E8E93] font-bold uppercase">Add any custom color in the world</p>
                    <div className="flex items-center gap-3">
                      <div className="relative w-9 h-9 rounded-lg overflow-hidden border border-black/10 bg-white flex items-center justify-center shrink-0">
                        <input 
                          type="color" 
                          value={customColorHex} 
                          onChange={e=>setCustomColorHex(e.target.value)}
                          className="absolute inset-0 w-full h-full p-0 border-0 cursor-pointer opacity-100 bg-transparent"
                        />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <input 
                          type="text" 
                          placeholder="Custom Color Name (e.g. Burgundy)" 
                          value={customColorName} 
                          onChange={e=>setCustomColorName(e.target.value)}
                          className="w-full bg-white border border-black/10 rounded-lg px-3 py-1.5 text-xs text-[#1C1C1E] placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#0A84FF]/30"
                        />
                      </div>

                      <button 
                        type="button" 
                        onClick={addCustomColor}
                        className="px-4 py-1.5 bg-[#0A84FF] text-white text-xs font-bold rounded-lg hover:opacity-95 transition-all shadow-sm"
                      >
                        Add Color
                      </button>
                    </div>
                    
                    {/* Selected colors preview list */}
                    {selectedColors.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-black/10">
                        {selectedColors.map((c, i) => (
                          <div key={i} className="flex items-center gap-1.5 bg-white border border-black/10 rounded-full pl-1.5 pr-2.5 py-1 text-[10px] font-bold text-[#1C1C1E]">
                            <div className="w-3 h-3 rounded-full border border-black/10" style={{ backgroundColor: c.hex }}/>
                            <span>{c.name}</span>
                            <button type="button" onClick={() => toggleColor(c)} className="text-gray-400 hover:text-[#FF453A] ml-1"><X size={10}/></button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Generated variations details with Matrix / List View Mode Toggle */}
                {generatedVariants.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] text-[#8E8E93] font-bold uppercase tracking-wider">Configure Stock Quantities</p>
                      
                      {/* View Mode Switcher */}
                      <div className="flex bg-[#F2F2F7] p-0.5 rounded-lg border border-black/5 text-[10px] font-bold">
                        <button 
                          type="button" 
                          onClick={() => setVariantsViewMode('matrix')}
                          className={`px-3 py-1 rounded-md transition-all ${variantsViewMode === 'matrix' ? 'bg-white text-[#0A84FF] shadow-sm' : 'text-gray-500 hover:text-[#1C1C1E]'}`}
                        >
                          🎛️ Matrix Grid View
                        </button>
                        <button 
                          type="button" 
                          onClick={() => setVariantsViewMode('list')}
                          className={`px-3 py-1 rounded-md transition-all ${variantsViewMode === 'list' ? 'bg-white text-[#0A84FF] shadow-sm' : 'text-gray-500 hover:text-[#1C1C1E]'}`}
                        >
                          📋 List View
                        </button>
                      </div>
                    </div>

                    {variantsViewMode === 'matrix' ? (
                      /* Matrix Grid Layout */
                      <div className="border border-black/10 rounded-xl overflow-x-auto shadow-sm bg-white">
                        <table className="w-full text-left text-[11px] min-w-[500px]">
                          <thead className="bg-[#F2F2F7] border-b border-black/10 text-[#8E8E93] font-bold">
                            <tr>
                              <th className="p-2 border-r border-black/10 text-center w-28 bg-[#E5E5EA] text-[#1C1C1E]">Color \\ Size</th>
                              {selectedSizes.map(size => (
                                <th key={size} className="p-2 text-center border-r border-black/5 font-extrabold text-[#1C1C1E]">{size}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-black/5">
                            {selectedColors.map(color => (
                              <tr key={color.hex} className="hover:bg-[#F9F9F9] transition-colors">
                                <td className="p-2 border-r border-black/10 font-bold bg-[#F9F9F9] flex items-center gap-2">
                                  <div className="w-3.5 h-3.5 rounded-full border border-black/10" style={{ backgroundColor: color.hex }}/>
                                  <span className="truncate max-w-[80px]">{color.name}</span>
                                </td>
                                {selectedSizes.map(size => {
                                  const cellVar = getCellVariant(color.hex, size)
                                  if (!cellVar) return <td key={size} className="p-2 bg-gray-50 text-center text-gray-300">-</td>
                                  return (
                                    <td key={size} className="p-2 border-r border-black/5 align-middle">
                                      <div className="flex flex-col items-center gap-1.5">
                                        {/* Stock Input Box */}
                                        <div className="flex items-center gap-1">
                                          <span className="text-[9px] text-gray-400 font-semibold">Qty:</span>
                                          <input 
                                            type="number" 
                                            min={0}
                                            value={cellVar.stock_quantity} 
                                            onChange={e => updateCellStock(color.hex, size, Number(e.target.value))}
                                            className="bg-white border border-black/10 rounded px-1.5 py-0.5 text-center text-[#1C1C1E] w-12 text-[11px] font-bold focus:ring-1 focus:ring-[#0A84FF]/30 focus:outline-none"
                                          />
                                        </div>
                                        {/* Auto Barcode Display */}
                                        <input 
                                          type="text" 
                                          value={cellVar.barcode} 
                                          onChange={e => updateCellBarcode(color.hex, size, e.target.value)}
                                          className="bg-black/[0.02] border border-black/5 rounded text-center text-[9px] font-mono text-gray-500 w-24 focus:outline-none py-0.5"
                                          title="Variant barcode identifier"
                                        />
                                      </div>
                                    </td>
                                  )
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      /* Flat List Layout */
                      <div className="border border-black/10 rounded-xl overflow-hidden max-h-[180px] overflow-y-auto shadow-sm bg-white">
                        <table className="w-full text-left text-[11px]">
                          <thead className="bg-[#F2F2F7] border-b border-black/10 text-[#8E8E93] font-bold uppercase">
                            <tr>
                              <th className="p-2">Variant</th>
                              <th className="p-2">Barcode (Editable)</th>
                              <th className="p-2 text-center">Initial Stock</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-black/5">
                            {generatedVariants.map((v, idx) => (
                              <tr key={idx} className="hover:bg-[#F9F9F9] transition-colors">
                                <td className="p-2 flex items-center gap-2">
                                  <div className="w-3.5 h-3.5 rounded-full border border-black/10" style={{backgroundColor:v.color}}/>
                                  <span className="text-[#1C1C1E] font-semibold">{v.size} / {v.color_name}</span>
                                </td>
                                <td className="p-2">
                                  <input 
                                    type="text" 
                                    value={v.barcode} 
                                    onChange={e => {
                                      const list = [...generatedVariants]
                                      list[idx].barcode = e.target.value
                                      setGeneratedVariants(list)
                                    }} 
                                    className="bg-white border border-black/10 rounded px-2 py-0.5 text-[#1C1C1E] w-28 text-[11px] focus:outline-none"
                                  />
                                </td>
                                <td className="p-2 text-center">
                                  <input 
                                    type="number" 
                                    value={v.stock_quantity} 
                                    onChange={e => {
                                      const list = [...generatedVariants]
                                      list[idx].stock_quantity = Number(e.target.value)
                                      setGeneratedVariants(list)
                                    }} 
                                    className="bg-white border border-black/10 rounded px-2 py-0.5 text-[#1C1C1E] w-14 text-center text-[11px] focus:outline-none"
                                  />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex gap-2 justify-end border-t border-black/[0.08] pt-4 mt-6">
                <button type="button" onClick={()=>setShowAddModal(false)} className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-[#1C1C1E] transition-all">Cancel</button>
                <button type="submit" className="btn-gold text-xs px-5 py-2 font-bold uppercase tracking-wider" style={{ backgroundColor: '#0A84FF' }}>Save Catalog Product</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Barcode Thermal Label Printing Modal */}
      {showPrintModal && printProduct && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={() => setShowPrintModal(false)}>
          <div className="bg-white border border-black/10 rounded-2xl p-6 w-full max-w-md mx-4 animate-slide-in shadow-stripe" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4 border-b border-black/[0.08] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#1C1C1E]">Print Barcode Labels</h3>
                <p className="text-xs text-[#8E8E93] mt-0.5">Generate stickers for thermal barcode printers</p>
              </div>
              <button onClick={() => setShowPrintModal(false)} className="text-gray-400 hover:text-[#1C1C1E] p-1 hover:bg-black/5 rounded-lg"><X size={16}/></button>
            </div>

            <div className="space-y-4">
              {/* Variant Selector */}
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Select Variant</label>
                <select 
                  className="input-dark text-xs"
                  value={printVariant ? printVariant.id : ''}
                  onChange={e => {
                    const selected = printProduct.variants?.find(v => v.id === e.target.value)
                    setPrintVariant(selected || null)
                  }}
                >
                  {printProduct.variants?.map(v => (
                    <option key={v.id} value={v.id}>Size: {v.size} / Color: {v.color_name} (Stock: {v.stock_quantity})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Print Quantity */}
                <div>
                  <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Labels Count</label>
                  <input 
                    type="number" 
                    min={1} 
                    value={printQuantity} 
                    onChange={e => setPrintQuantity(Math.max(1, Number(e.target.value)))}
                    className="input-dark text-xs"
                  />
                </div>
                {/* Store Name Override */}
                <div>
                  <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Header Text</label>
                  <input 
                    type="text" 
                    value={storeName} 
                    onChange={e => setStoreName(e.target.value)}
                    className="input-dark text-xs"
                  />
                </div>
              </div>

              {/* Label Preview Card (Simulates 50x30mm thermal label layout) */}
              <div className="border border-dashed border-gray-300 rounded-xl p-4 bg-[#F9F9F9] flex flex-col items-center">
                <span className="text-[9px] text-gray-400 font-bold uppercase mb-2 select-none">Sticker Preview (50x30mm)</span>
                
                <div className="bg-white border border-black/10 rounded shadow-sm w-[200px] h-[120px] p-2.5 flex flex-col justify-between items-center text-center">
                  <div className="text-[7px] font-bold text-gray-500 uppercase tracking-widest border-b border-black/[0.08] w-full pb-0.5 truncate">{storeName}</div>
                  <div className="text-[10px] font-extrabold text-[#1C1C1E] truncate w-full">{printProduct.name}</div>
                  <div className="text-[8px] font-semibold text-gray-400">Size: {printVariant?.size} | Color: {printVariant?.color_name}</div>
                  <div className="text-[10px] font-extrabold text-[#0A84FF]">{formatCurrency(printProduct.selling_price)}</div>
                  
                  <div className="w-full">
                    {printVariant && <BarcodeSVG id="modal-print-barcode" value={printVariant.barcode} />}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2 justify-end border-t border-black/[0.08] pt-4 mt-6">
              <button type="button" onClick={() => setShowPrintModal(false)} className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-[#1C1C1E] transition-all">Cancel</button>
              <button 
                type="button" 
                onClick={handlePrintLabels}
                className="btn-gold text-xs px-5 py-2 font-bold uppercase tracking-wider flex items-center gap-2 text-white" 
                style={{ backgroundColor: '#0A84FF' }}
              >
                <Printer size={13}/>
                <span>Print {printQuantity} Stickers</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
