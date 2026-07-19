/**
 * MELLAH POS — POS Screen (Point of Sale)
 * Redesigned to macOS + Stripe Dashboard light aesthetic.
 * Features auto barcode scanning, customer search/add, 80mm thermal receipt printing,
 * cashier Training Mode, customer Loyalty Points, and Digital QR Code invoice generation.
 */
import { useState, useEffect, useMemo } from 'react'
import { useCartStore } from '../store/cart.store'
import { formatCurrency, generateId } from '../utils/formatters'
import { Search, Barcode, X, Plus, Minus, Trash2, Percent, CreditCard, Banknote, Smartphone, ShoppingBag, Pause, CheckCircle2, Printer, FileText, MessageCircle, RotateCcw, UserPlus } from 'lucide-react'
import { useTranslation } from '../utils/i18n'
import type { Product, ProductVariant, Customer } from '../types'
import QRCode from 'qrcode'

export default function POS() {
  const { t, language } = useTranslation()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  
  // Cashier Training Mode State
  const [trainingMode, setTrainingMode] = useState<boolean>(false)

  // Customer Loyalty points redemption state
  const [pointsRedeemed, setPointsRedeemed] = useState<boolean>(false)

  // Modals
  const [showPayment, setShowPayment] = useState(false)
  const [showReceipt, setShowReceipt] = useState(false)
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false)
  
  // Completed transaction caching
  const [completedSaleId, setCompletedSaleId] = useState('')
  const [lastSaleDetails, setLastSaleDetails] = useState<any>(null)
  const [qrDataUrl, setQrDataUrl] = useState<string>('')

  // Quick Customer inputs
  const [newCustName, setNewCustName] = useState('')
  const [newCustPhone, setNewCustPhone] = useState('')

  const cart = useCartStore()

  // Load backend catalog data
  useEffect(() => {
    loadPOSData()
  }, [])

  const loadPOSData = async () => {
    const [pRes, cRes, cuRes] = await Promise.all([
      window.electronAPI?.products.getAll(),
      window.electronAPI?.categories.getAll(),
      window.electronAPI?.customers.getAll(),
    ])
    if (pRes?.data) setProducts(pRes.data)
    if (cRes?.data) setCategories(cRes.data)
    if (cuRes?.data) setCustomers(cuRes.data)
  }

  // Handle Loyalty Points automatic calculation & cart discount binding
  useEffect(() => {
    if (pointsRedeemed && cart.customer) {
      const points = cart.customer.loyalty_points || 0
      // 1 point = 1 DZD discount
      cart.setDiscount('amount', points)
    } else {
      cart.setDiscount('amount', 0)
    }
  }, [pointsRedeemed, cart.customer])

  // Reset points redemption when customer changes
  useEffect(() => {
    setPointsRedeemed(false)
  }, [cart.customer])

  // ============================================
  // 1. BARCODE AUTO-SCANNER SYSTEM
  // ============================================
  useEffect(() => {
    let barcodeBuffer = ''
    let lastKeyTime = Date.now()

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' || 
        document.activeElement?.tagName === 'TEXTAREA' || 
        document.activeElement?.tagName === 'SELECT'
      ) {
        return
      }

      if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt') return

      const now = Date.now()
      if (now - lastKeyTime > 60) {
        barcodeBuffer = ''
      }
      lastKeyTime = now

      if (e.key === 'Enter') {
        if (barcodeBuffer.length >= 8) {
          e.preventDefault()
          handleBarcodeScanned(barcodeBuffer)
          barcodeBuffer = ''
        }
      } else if (e.key.length === 1) {
        barcodeBuffer += e.key
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [products])

  const handleBarcodeScanned = (barcode: string) => {
    for (const p of products) {
      const variant = p.variants?.find(v => v.barcode === barcode)
      if (variant) {
        if (variant.stock_quantity > 0) {
          addToCart(p, variant)
          playScanSound()
        } else {
          alert(`Product ${p.name} size ${variant.size} is out of stock!`)
        }
        return
      }
    }
  }

  const playScanSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.type = 'sine'
      osc.frequency.setValueAtTime(1200, audioCtx.currentTime)
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12)
      osc.start()
      osc.stop(audioCtx.currentTime + 0.12)
    } catch (_) {}
  }

  // ============================================
  // CUSTOMER QUICK-ADD SYSTEM
  // ============================================
  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCustName) return

    const newCust = {
      id: crypto.randomUUID(),
      name: newCustName,
      phone: newCustPhone,
      email: '',
      address: '',
      total_spent: 0,
      visit_count: 0,
      loyalty_points: 0
    }

    const r = await window.electronAPI?.customers.create(newCust)
    if (r?.success) {
      const updatedList = await window.electronAPI?.customers.getAll()
      if (updatedList?.data) setCustomers(updatedList.data)
      cart.setCustomer(newCust)
      setNewCustName('')
      setNewCustPhone('')
      setShowAddCustomerModal(false)
    }
  }

  // ============================================
  // PRINT THERMAL RECEIPT FUNCTION (80mm)
  // ============================================
  const handlePrintReceipt = (saleId: string, customSaleData: any) => {
    const sale = customSaleData || lastSaleDetails
    if (!sale) return

    const printWindow = window.open('', '_blank', 'width=350,height=600')
    if (!printWindow) return

    const itemsHtml = sale.items.map((i: any) => `
      <tr>
        <td style="padding: 5px 0; font-family: monospace; font-size: 11px;">
          ${i.product_name}<br/>
          <small style="color: #555;">${i.variant_info}</small>
        </td>
        <td style="text-align: center; font-family: monospace; font-size: 11px;">${i.quantity}</td>
        <td style="text-align: right; font-family: monospace; font-size: 11px;">${formatCurrency(i.unit_price)}</td>
      </tr>
    `).join('')

    const clientHtml = sale.customer_name ? `
      <strong>Client:</strong> ${sale.customer_name}<br/>
      ${sale.customer_phone ? `<strong>Tél:</strong> ${sale.customer_phone}<br/>` : ''}
    ` : '<strong>Client:</strong> Passage (زبون عابر)<br/>'

    const html = `
      <html>
        <head>
          <title>Receipt ${saleId.substring(0,8)}</title>
          <style>
            @page { margin: 0; }
            body {
              font-family: 'Courier New', Courier, monospace;
              font-size: 12px;
              color: #000;
              padding: 8px;
              width: 270px;
              margin: 0 auto;
            }
            .text-center { text-align: center; }
            .header { margin-bottom: 12px; }
            .title { font-size: 15px; font-weight: bold; margin: 4px 0; letter-spacing: 1px; }
            .divider { border-top: 1px dashed #000; margin: 8px 0; }
            table { width: 100%; border-collapse: collapse; }
            th { border-bottom: 1px dashed #000; padding-bottom: 4px; font-size: 11px; }
            .totals { font-weight: bold; margin-top: 8px; }
            .footer { font-size: 9px; margin-top: 15px; line-height: 1.3; }
          </style>
        </head>
        <body>
          <div class="text-center header">
            <div class="title">MELLAH POS</div>
            <div style="font-size: 10px; font-weight: bold;">BOUTIQUE FASHION LUXE</div>
            <div style="font-size: 10px;">Alger, Algérie</div>
            <div style="font-size: 10px;">Tél: 0550 00 00 00</div>
          </div>

          <div class="divider"></div>

          <div style="font-size: 10px;">
            <strong>Ticket N°:</strong> ${saleId.substring(0, 8)}<br/>
            <strong>Date:</strong> ${new Date(sale.created_at).toLocaleString()}<br/>
            <strong>Caissier:</strong> Admin<br/>
            ${clientHtml}
          </div>

          <div class="divider"></div>

          <table>
            <thead>
              <tr>
                <th style="text-align: left;">Article</th>
                <th style="text-align: center; width: 40px;">Qté</th>
                <th style="text-align: right; width: 80px;">Prix</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <div class="divider"></div>

          <table class="totals">
            <tr>
              <td style="font-size: 11px;">Sous-total:</td>
              <td style="text-align: right; font-size: 11px;">${formatCurrency(sale.subtotal)}</td>
            </tr>
            ${sale.discount_amount > 0 ? `
              <tr>
                <td style="font-size: 11px; color: red;">Remise:</td>
                <td style="text-align: right; font-size: 11px; color: red;">-${formatCurrency(sale.discount_amount)}</td>
              </tr>
            ` : ''}
            <tr style="font-size: 13px;">
              <td>TOTAL A PAYER:</td>
              <td style="text-align: right;">${formatCurrency(sale.total_amount)}</td>
            </tr>
          </table>

          <div class="divider"></div>

          <div style="font-size: 10px;">
            <strong>Paiement:</strong> ${sale.payment_method.toUpperCase()}<br/>
            ${sale.is_training ? '<strong style="color:red;">TICKET SIMULATION / MODALITE ENTRAINEMENT</strong><br/>' : ''}
          </div>

          <div class="text-center footer">
            <p>شكراً لزيارتكم • Merci de votre visite</p>
            <p>Les articles achetés sont échangeables sous 3 jours sur présentation de ce ticket.</p>
          </div>

          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            }
          </script>
        </body>
      </html>
    `

    printWindow.document.write(html)
    printWindow.document.close()
  }

  // Filter Catalog
  const filtered = useMemo(() => {
    let list = products
    if (activeCategory !== 'all') list = list.filter(p => p.category_id === activeCategory)
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.variants?.some(v => v.barcode?.includes(q)))
    }
    return list
  }, [products, activeCategory, search])

  const totalStock = (p: Product) => p.variants?.reduce((s, v) => s + v.stock_quantity, 0) || 0

  const addToCart = (product: Product, variant: ProductVariant) => {
    cart.addItem({
      product_id: product.id, variant_id: variant.id,
      product_name: product.name,
      variant_info: `${variant.size} / ${variant.color_name}`,
      size: variant.size, color: variant.color, color_name: variant.color_name,
      quantity: 1, unit_price: product.selling_price, max_stock: variant.stock_quantity,
    })
    setSelectedProduct(null)
  }

  const completeSale = async () => {
    const saleId = generateId()
    const saleItems = cart.items.map(i => ({
      id: generateId(), product_id: i.product_id, variant_id: i.variant_id,
      product_name: i.product_name, variant_info: i.variant_info,
      quantity: i.quantity, unit_price: i.unit_price, total_price: i.total_price,
    }))

    const sale = {
      id: saleId, 
      customer_id: cart.customer?.id || '',
      customer_name: cart.customer?.name || '',
      user_id: 'admin', 
      total_amount: cart.total,
      discount_amount: cart.discountAmount,
      payment_method: cart.paymentMethod, 
      status: 'completed',
      note: cart.note,
      items: saleItems,
      created_at: new Date().toISOString(),
      is_training: trainingMode
    }

    // Generate QR Code data URL offline (representing the digital invoice link)
    const qrText = `https://mellah-pos.com/receipt/${saleId}?total=${cart.total}&items=${saleItems.length}`
    try {
      const url = await QRCode.toDataURL(qrText, { margin: 2, width: 120 })
      setQrDataUrl(url)
    } catch (_) {}

    // In Training Mode, skip database writing entirely
    if (trainingMode) {
      const saleDetails = {
        ...sale,
        subtotal: cart.subtotal,
        customer_phone: cart.customer?.phone || ''
      }
      setLastSaleDetails(saleDetails)
      setCompletedSaleId(saleId)
      setShowPayment(false)
      setShowReceipt(true)
      playScanSound() // Simulated checkout success sound
      return
    }

    const r = await window.electronAPI?.sales.create(sale)
    if (r?.success) {
      const saleDetails = {
        ...sale,
        subtotal: cart.subtotal,
        customer_phone: cart.customer?.phone || ''
      }

      // Update customer loyalty points in DB if a customer is selected
      if (cart.customer) {
        const currentPoints = cart.customer.loyalty_points || 0
        const spentDeduction = pointsRedeemed ? currentPoints : 0
        // Earning: 1 point for every 100 DA spent
        const earnedPoints = Math.floor(cart.total / 100)
        const nextPointsBalance = Math.max(0, currentPoints - spentDeduction + earnedPoints)

        await window.electronAPI?.customers.updatePoints(cart.customer.id, nextPointsBalance)
      }

      setLastSaleDetails(saleDetails)
      setCompletedSaleId(saleId)
      setShowPayment(false)
      setShowReceipt(true)
      setPointsRedeemed(false)
      loadPOSData()
    } else {
      alert(`Sale completion failed: ${r?.error || 'Unknown error'}`)
    }
  }

  const newSale = () => {
    cart.clearCart()
    setShowReceipt(false)
    setCompletedSaleId('')
    setLastSaleDetails(null)
    setQrDataUrl('')
    setPointsRedeemed(false)
  }

  const getStockBadgeStyles = (stock: number) => {
    if (stock === 0) return 'bg-[#FF453A] text-white font-bold'
    if (stock === 1) return 'bg-[#FFF0F0] text-[#FF453A] font-bold'
    if (stock === 2) return 'bg-[#FFF1EE] text-[#FF6B47] font-bold'
    return 'bg-black/[0.04] text-[#8E8E93] font-semibold'
  }

  return (
    <div className="space-y-4 h-[calc(100vh-6rem)] overflow-y-auto pr-2 scrollbar-thin">
      
      {/* Top Banner for Training Mode */}
      {trainingMode && (
        <div className="bg-[#FF9F0A] text-white text-[11px] font-bold py-2 px-4 rounded-xl flex items-center justify-between shadow-sm animate-pulse">
          <span>⚠️ TRAINING MODE ACTIVE — Simulated checkout will NOT deduct stock or save logs to database.</span>
          <button onClick={() => setTrainingMode(false)} className="underline uppercase text-[9px] font-black tracking-wider">Turn Off</button>
        </div>
      )}

      <div className="flex items-center justify-between border-b border-black/[0.04] pb-3 shrink-0">
        <div>
          <h1 className="text-[18px] font-semibold tracking-[-0.4px] text-[#1C1C1E]">
            {language === 'ar' ? 'نقطة البيع' : (language === 'fr' ? 'Point de Vente' : 'Point of Sale')}
          </h1>
          <p className="text-[#8E8E93] text-[13px] font-normal mt-0.5">Quickly complete boutique retail checkouts</p>
        </div>

        {/* Training Mode Toggle */}
        <div className={`flex items-center gap-2 border px-3 py-1.5 rounded-xl transition-all ${trainingMode ? 'bg-[#FF9F0A]/10 border-[#FF9F0A]/20' : 'bg-white border-black/10'}`}>
          <input 
            type="checkbox" 
            id="training-mode" 
            checked={trainingMode} 
            onChange={e => setTrainingMode(e.target.checked)} 
            className="rounded border-black/10 text-[#FF9F0A] focus:ring-[#FF9F0A]/30 bg-white"
          />
          <label htmlFor="training-mode" className={`text-[10px] font-bold uppercase select-none cursor-pointer tracking-wider ${trainingMode ? 'text-[#FF9F0A]' : 'text-gray-500'}`}>
            Training Mode
          </label>
        </div>
      </div>

      {/* Grid of Products & Categories */}
      <div className="flex gap-4 items-start h-[calc(100vh-12rem)] min-h-[400px]">
        
        {/* LEFT: Products Grid */}
        <div className="flex-[3] flex flex-col h-full bg-white border border-black/[0.08] rounded-[14px] p-4 shadow-stripe overflow-hidden">
          
          {/* Categories Horizontal scroller */}
          <div className="flex gap-1.5 overflow-x-auto pb-3 shrink-0 scrollbar-none">
            <button 
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider ${activeCategory === 'all' ? 'bg-[#1C1C1E] text-white' : 'bg-[#F2F2F7] text-gray-500 hover:text-[#1C1C1E]'}`}
            >
              All Items
            </button>
            {categories.map(c => (
              <button 
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider ${activeCategory === c.id ? 'text-white' : 'text-gray-500 hover:text-[#1C1C1E]'}`}
                style={{ backgroundColor: activeCategory === c.id ? c.color : '#F2F2F7' }}
              >
                {c.name}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative mb-3 shrink-0">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              placeholder="Search garments or scan barcode directly..." 
              className="w-full bg-[#F2F2F7]/50 border border-black/5 rounded-lg pl-9 pr-4 py-2 text-xs text-[#1C1C1E] placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#0A84FF]/20 transition-all"
            />
            <Barcode size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300"/>
          </div>

          {/* Catalog grid */}
          <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 pr-1 scrollbar-thin">
            {filtered.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-400">
                <ShoppingBag size={28} className="mb-2 text-[#8E8E93] opacity-35"/>
                <p className="text-xs font-bold text-[#1C1C1E]">No garments found</p>
              </div>
            ) : filtered.map(product => {
              const stock = totalStock(product)
              return (
                <button 
                  key={product.id} 
                  onClick={() => setSelectedProduct(product)}
                  className="glass-card p-3 text-left hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-all group relative overflow-hidden flex flex-col justify-between h-[155px]"
                >
                  <div className="absolute top-2.5 right-2.5">
                    <span className={`text-[9px] px-2 py-0.5 rounded-full ${getStockBadgeStyles(stock)}`}>
                      {stock > 0 ? `${stock} units` : 'OUT'}
                    </span>
                  </div>
                  
                  <div className="w-10 h-10 rounded-lg bg-[#F2F2F7] border border-black/[0.04] flex items-center justify-center mb-2">
                    <ShoppingBag size={18} className="text-[#8E8E93] group-hover:text-[#0A84FF] transition-colors"/>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-[#1C1C1E] truncate pr-14">{product.name}</p>
                    <p className="text-[10px] text-[#8E8E93] font-semibold capitalize mt-0.5">{product.season} collection</p>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-black/[0.04]">
                    <span className="text-xs font-bold text-[#0A84FF]">{formatCurrency(product.selling_price)}</span>
                    <div className="flex gap-0.5">
                      {[...new Set(product.variants?.map(v => v.color))].slice(0, 3).map((color, i) => (
                        <div key={i} className="w-2.5 h-2.5 rounded-full border border-black/10 shadow-inner" style={{ backgroundColor: color }}/>
                      ))}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* RIGHT: Cart */}
        <div className="flex-[2] flex flex-col bg-white border border-black/[0.08] rounded-[14px] max-w-[380px] h-full shadow-stripe">
          <div className={`p-4 border-b border-black/[0.08] flex items-center justify-between shrink-0 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
            <div className={language === 'ar' ? 'text-right' : 'text-left'}>
              <h2 className="text-xs font-bold text-[#1C1C1E] uppercase tracking-wider">{t('currentOrder')}</h2>
              <p className="text-[10px] text-[#8E8E93] mt-0.5 font-medium">{cart.items.length} {t('itemsSelected')}</p>
            </div>
            {cart.items.length > 0 && (
              <button onClick={cart.clearCart} className="text-[10px] text-[#8E8E93] hover:text-[#FF453A] transition-colors font-bold uppercase">{t('clearOrder')}</button>
            )}
          </div>

          {/* Customer Association Section */}
          <div className="border-b border-black/[0.04] bg-[#F9F9F9] shrink-0">
            <div className={`px-4 py-2 flex items-center gap-2 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
              <div className="flex-1 min-w-0">
                <select 
                  value={cart.customer?.id || ''} 
                  onChange={e => {
                    const matched = customers.find(c => c.id === e.target.value)
                    cart.setCustomer(matched || null)
                  }} 
                  className={`w-full bg-white border border-black/10 rounded-lg px-3 py-1.5 text-xs text-[#1C1C1E] focus:outline-none focus:ring-1 focus:ring-[#0A84FF]/30 ${language === 'ar' ? 'text-right' : ''}`}
                >
                  <option value="">{t('walkInCustomer')}</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name} {c.phone ? `(${c.phone})` : ''}</option>)}
                </select>
              </div>
              <button 
                onClick={() => setShowAddCustomerModal(true)} 
                className="p-2 bg-[#0A84FF]/10 hover:bg-[#0A84FF]/15 text-[#0A84FF] border border-[#0A84FF]/10 rounded-lg transition-all" 
                title={t('addCustomer')}
              >
                <UserPlus size={14}/>
              </button>
            </div>

            {/* Loyalty Points Earning/Redemption area */}
            {cart.customer && (
              <div className="px-4 pb-2 pt-0.5 flex items-center justify-between border-t border-black/[0.02]">
                <div className="flex flex-col">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">Loyalty System</span>
                  <span className="text-xs font-extrabold text-[#0A84FF]">{cart.customer.loyalty_points || 0} Points available</span>
                </div>
                {(cart.customer.loyalty_points || 0) > 0 ? (
                  <button 
                    type="button" 
                    onClick={() => setPointsRedeemed(!pointsRedeemed)}
                    className={`px-2.5 py-1 rounded-lg text-[9px] font-extrabold uppercase transition-all border ${pointsRedeemed ? 'bg-[#30D158]/10 text-[#30D158] border-[#30D158]/20' : 'bg-white text-gray-500 border-black/10 hover:text-[#0A84FF]'}`}
                  >
                    {pointsRedeemed ? 'Redeemed ✓' : 'Use Points (Discount)'}
                  </button>
                ) : (
                  <span className="text-[9px] text-[#8E8E93] font-semibold">Earns 1pt per 100 DA</span>
                )}
              </div>
            )}
          </div>

          {/* Cart items */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 scrollbar-thin">
            {cart.items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <div className="w-14 h-14 rounded-full bg-[#F2F2F7] flex items-center justify-center mb-3 border border-black/[0.02]">
                  <ShoppingBag size={24} className="text-[#8E8E93] opacity-40"/>
                </div>
                <p className="text-xs font-bold text-[#1C1C1E]">{language === 'ar' ? 'السلة فارغة' : (language === 'fr' ? 'Le panier est vide' : 'Cart is empty')}</p>
                <p className="text-[10px] text-[#8E8E93] mt-1 font-medium">{language === 'ar' ? 'اختر منتجاً أو امسح الباركود' : (language === 'fr' ? 'Sélectionnez un produit' : 'Select a garment or scan barcode')}</p>
              </div>
            ) : cart.items.map(item => (
              <div key={item.id} className="bg-[#F9F9F9] border border-black/[0.04] rounded-[10px] p-3 hover:border-black/[0.08] transition-all">
                <div className={`flex items-start justify-between gap-2 mb-2 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                  <div className={`flex-1 min-w-0 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                    <p className="text-xs font-bold text-[#1C1C1E] truncate">{item.product_name}</p>
                    <div className={`flex items-center gap-1.5 mt-1 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                      <div className="w-2.5 h-2.5 rounded-full border border-black/10" style={{ backgroundColor: item.color }}/>
                      <span className="text-[10px] text-[#8E8E93] font-semibold">Size {item.size} / {item.color_name}</span>
                    </div>
                  </div>
                  <button onClick={() => cart.removeItem(item.id)} className="p-1 text-[#8E8E93] hover:text-[#FF453A] transition-colors">
                    <Trash2 size={13}/>
                  </button>
                </div>
                <div className={`flex items-center justify-between ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                  <div className="flex items-center gap-1 bg-white border border-black/10 rounded-lg p-0.5">
                    <button 
                      onClick={() => cart.updateQuantity(item.id, item.quantity - 1)}
                      className="w-6 h-6 rounded flex items-center justify-center text-gray-400 hover:text-[#1C1C1E] hover:bg-[#F2F2F7] transition-all"
                    >
                      <Minus size={11}/>
                    </button>
                    <span className="w-7 text-center text-xs font-bold text-[#1C1C1E]">{item.quantity}</span>
                    <button 
                      onClick={() => cart.updateQuantity(item.id, item.quantity + 1)}
                      className="w-6 h-6 rounded flex items-center justify-center text-gray-400 hover:text-[#1C1C1E] hover:bg-[#F2F2F7] transition-all"
                    >
                      <Plus size={11}/>
                    </button>
                  </div>
                  <span className="text-xs font-bold text-[#0A84FF]">{formatCurrency(item.total_price)}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Cart footer */}
          {cart.items.length > 0 && (
            <div className="border-t border-black/[0.08] p-4 space-y-4 shrink-0 bg-[#F9F9F9]">
              {/* Discount Input (disabled if points are redeemed) */}
              <div className={`flex items-center gap-2 bg-white border border-black/10 rounded-lg px-3 py-1.5 ${language === 'ar' ? 'flex-row-reverse' : ''} ${pointsRedeemed ? 'opacity-50 cursor-not-allowed bg-gray-50' : ''}`}>
                <Percent size={13} className="text-gray-400"/>
                <input 
                  type="number" 
                  disabled={pointsRedeemed}
                  placeholder={pointsRedeemed ? 'Redeeming points' : t('discount')} 
                  value={cart.discountValue || ''} 
                  onChange={e => cart.setDiscount(cart.discountType, Number(e.target.value))}
                  className={`flex-1 bg-transparent border-none text-xs text-[#1C1C1E] focus:outline-none placeholder-gray-400 ${language === 'ar' ? 'text-right' : ''}`}
                />
                <button 
                  disabled={pointsRedeemed}
                  onClick={() => cart.setDiscount(cart.discountType === 'amount' ? 'percent' : 'amount', cart.discountValue)}
                  className={`px-2 py-1 rounded text-[10px] font-bold uppercase transition-all ${cart.discountType === 'percent' ? 'bg-[#0A84FF]/10 text-[#0A84FF]' : 'bg-[#E5E5EA] text-[#8E8E93]'}`}
                >
                  {cart.discountType === 'percent' ? '%' : 'DA'}
                </button>
              </div>

              {/* Totals */}
              <div className="space-y-1.5 text-[11px] font-medium">
                <div className={`flex justify-between text-[#8E8E93] ${language === 'ar' ? 'flex-row-reverse' : ''}`}><span>{t('subtotal')}</span><span className="font-semibold text-[#1C1C1E]">{formatCurrency(cart.subtotal)}</span></div>
                {cart.discountAmount > 0 && <div className={`flex justify-between text-[#FF453A] ${language === 'ar' ? 'flex-row-reverse' : ''}`}><span>{t('discount')}</span><span className="font-semibold">-{formatCurrency(cart.discountAmount)}</span></div>}
                <div className={`flex justify-between text-[#1C1C1E] font-bold text-sm pt-2 border-t border-black/[0.08] ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                  <span>{t('totalAmount')}</span><span className="text-[#0A84FF] text-base">{formatCurrency(cart.total)}</span>
                </div>
              </div>

              {/* Payment methods */}
              <div className="grid grid-cols-4 gap-1">
                {[
                  { method: 'cash' as const, icon: Banknote, label: language === 'ar' ? 'نقداً' : 'Espèces' },
                  { method: 'card' as const, icon: CreditCard, label: language === 'ar' ? 'ذهبية/CIB' : 'Dahabia/CIB' },
                  { method: 'mobile_money' as const, icon: Smartphone, label: language === 'ar' ? 'بريدي موب' : 'BaridiMob' },
                  { method: 'debt' as const, icon: RotateCcw, label: language === 'ar' ? 'دين' : 'Crédit (دين)' },
                ].map(pm => (
                  <button 
                    key={pm.method} 
                    onClick={() => cart.setPaymentMethod(pm.method)}
                    className={`py-2 rounded-lg text-center border transition-all ${cart.paymentMethod === pm.method ? 'bg-[#0A84FF]/10 text-[#0A84FF] border-[#0A84FF]/20 shadow-inner' : 'bg-white text-gray-500 border-black/10 hover:text-[#1C1C1E]'}`}
                  >
                    <pm.icon size={14} className="mx-auto mb-1"/>
                    <span className="text-[8px] font-bold uppercase tracking-wider block truncate px-1">{pm.label}</span>
                  </button>
                ))}
              </div>

              {/* Action buttons */}
              <div className="flex gap-2">
                <button className="flex-1 btn-ghost text-xs flex items-center justify-center gap-1.5"><Pause size={13}/>{t('hold')}</button>
                <button 
                  onClick={() => setShowPayment(true)} 
                  className="flex-[2] btn-gold text-xs flex items-center justify-center gap-1.5"
                  style={{ backgroundColor: '#0A84FF' }}
                >
                  <CheckCircle2 size={14}/>
                  <span>{t('complete')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Variant Selector Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={() => setSelectedProduct(null)}>
          <div className="bg-white border border-black/10 rounded-2xl p-5 w-full max-w-md mx-4 animate-slide-in shadow-stripe" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-[#1C1C1E]">{selectedProduct.name}</h3>
                <p className="text-xs text-[#0A84FF] font-semibold mt-0.5">{formatCurrency(selectedProduct.selling_price)}</p>
              </div>
              <button onClick={() => setSelectedProduct(null)} className="p-1.5 text-gray-400 hover:text-[#1C1C1E] rounded-lg hover:bg-black/5"><X size={15}/></button>
            </div>
            <p className="text-xs text-[#8E8E93] mb-4">Choose Variant</p>
            <div className="grid grid-cols-2 gap-2 max-h-[250px] overflow-y-auto pr-1">
              {selectedProduct.variants?.map(v => (
                <button 
                  key={v.id} 
                  onClick={() => v.stock_quantity > 0 && addToCart(selectedProduct, v)}
                  disabled={v.stock_quantity === 0}
                  className={`p-3 rounded-xl border text-left transition-all ${v.stock_quantity === 0 ? 'opacity-30 cursor-not-allowed border-black/5 bg-black/[0.02]' : 'border-black/10 hover:border-[#0A84FF]/40 hover:bg-[#0A84FF]/5'}`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: v.color }}/>
                    <span className="text-xs font-bold text-[#1C1C1E]">Size {v.size}</span>
                  </div>
                  <p className="text-[10px] text-[#8E8E93] font-medium">{v.color_name}</p>
                  <p className={`text-[10px] mt-1.5 font-bold ${v.stock_quantity > 5 ? 'text-[#30D158]' : v.stock_quantity > 0 ? 'text-[#FF9F0A]' : 'text-[#FF453A]'}`}>
                    {v.stock_quantity > 0 ? `${v.stock_quantity} available` : 'Sold out'}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Customer Quick Modal */}
      {showAddCustomerModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={() => setShowAddCustomerModal(false)}>
          <div className="bg-white border border-black/10 rounded-2xl p-5 w-full max-w-sm mx-4 animate-slide-in shadow-stripe" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-black/[0.08]">
              <h3 className="text-sm font-bold text-[#1C1C1E]">Add Walk-in Customer</h3>
              <button onClick={() => setShowAddCustomerModal(false)} className="text-gray-400 hover:text-[#1C1C1E]"><X size={15}/></button>
            </div>
            
            <form onSubmit={handleSaveCustomer} className="space-y-4">
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Customer Name *</label>
                <input required type="text" value={newCustName} onChange={e=>setNewCustName(e.target.value)} placeholder="e.g. Ahmed Mellah" className="input-dark text-xs"/>
              </div>
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Phone Number</label>
                <input type="text" value={newCustPhone} onChange={e=>setNewCustPhone(e.target.value)} placeholder="e.g. 0550 12 34 56" className="input-dark text-xs"/>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={()=>setShowAddCustomerModal(false)} className="px-3 py-1.5 text-xs text-gray-400 hover:text-[#1C1C1E] transition-all">Cancel</button>
                <button type="submit" className="btn-gold text-xs px-4 py-1.5 font-bold uppercase" style={{ backgroundColor: '#0A84FF' }}>Save Client</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Confirmation Modal */}
      {showPayment && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={() => setShowPayment(false)}>
          <div className="bg-white border border-black/10 rounded-2xl p-6 w-full max-w-sm mx-4 animate-slide-in shadow-stripe" onClick={e => e.stopPropagation()}>
            <h3 className="text-base font-bold text-[#1C1C1E] mb-4">Complete Transaction</h3>
            <div className="space-y-2 mb-6 text-xs bg-[#F9F9F9] border border-black/[0.04] rounded-xl p-4">
              <div className="flex justify-between text-[#8E8E93] font-medium"><span>Items Quantity</span><span className="text-[#1C1C1E]">{cart.items.reduce((s,i)=>s+i.quantity,0)}</span></div>
              <div className="flex justify-between text-[#8E8E93] font-medium"><span>Subtotal</span><span className="text-[#1C1C1E]">{formatCurrency(cart.subtotal)}</span></div>
              {cart.discountAmount > 0 && <div className="flex justify-between text-[#FF453A] font-medium"><span>Discount Applied</span><span>-{formatCurrency(cart.discountAmount)}</span></div>}
              <div className="flex justify-between text-[#1C1C1E] font-bold text-base pt-2 border-t border-black/[0.08] mt-2"><span>Total amount to pay</span><span className="text-[#0A84FF] text-lg">{formatCurrency(cart.total)}</span></div>
              <p className="text-[10px] text-[#8E8E93] uppercase font-bold mt-3 tracking-wider">Method: {cart.paymentMethod}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowPayment(false)} className="flex-1 btn-ghost text-xs">Cancel</button>
              <button 
                onClick={completeSale} 
                className="flex-1 btn-gold text-xs flex items-center justify-center gap-1.5"
                style={{ backgroundColor: '#0A84FF' }}
              >
                <CheckCircle2 size={14}/>Confirm Checkout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt / Invoice Confirmation Modal */}
      {showReceipt && lastSaleDetails && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white border border-black/10 rounded-2xl p-5 w-full max-w-sm mx-4 animate-slide-in shadow-stripe">
            <div className="text-center mb-4">
              <div className="w-12 h-12 rounded-full bg-[#30D158]/10 flex items-center justify-center mx-auto mb-2 border border-[#30D158]/20">
                <CheckCircle2 size={22} className="text-[#30D158]"/>
              </div>
              <h3 className="text-xs font-bold text-[#1C1C1E]">
                {lastSaleDetails.is_training ? 'Simulated Order Complete' : 'Order Confirmed!'}
              </h3>
              <p className="text-xl font-extrabold text-[#0A84FF] mt-1">{formatCurrency(lastSaleDetails.total_amount)}</p>
              <p className="text-[9px] text-[#8E8E93] mt-0.5 font-medium">Receipt ID: {completedSaleId.substring(0, 8)}</p>
            </div>

            {/* Toggle view between printable Receipt Preview and digital Invoice QR Code */}
            <div className="bg-[#F2F2F7] p-0.5 rounded-lg border border-black/5 flex text-[9px] font-bold mb-3">
              <button 
                type="button" 
                className="flex-1 py-1 rounded bg-white text-[#1C1C1E] shadow-sm text-center"
              >
                Paperless Digital QR Code
              </button>
            </div>

            {/* QR Code container */}
            <div className="bg-[#F9F9F9] border border-black/10 rounded-xl p-3 flex flex-col items-center justify-center mb-4">
              {qrDataUrl ? (
                <>
                  <img src={qrDataUrl} alt="Digital Invoice QR Code" className="w-28 h-28 border border-black/5 rounded-lg bg-white shadow-sm" />
                  <p className="text-[9px] text-[#8E8E93] font-bold uppercase mt-2 text-center">Scan to open digital PDF invoice</p>
                </>
              ) : (
                <div className="w-28 h-28 bg-gray-100 flex items-center justify-center text-gray-400 text-xs">Generating QR...</div>
              )}
            </div>

            {/* Interactive Thermal Receipt Preview */}
            <div className="bg-white text-black p-3 rounded-xl max-h-[140px] overflow-y-auto border border-black/10 shadow-inner font-mono text-[9px] mb-4 scrollbar-thin">
              <div className="text-center font-bold mb-1">MELLAH POS</div>
              {lastSaleDetails.is_training && <div className="text-center text-red-500 font-extrabold text-[8px] mb-1">*** TRAINING MODE SIMULATION ***</div>}
              <div className="border-b border-dashed border-black/40 my-1"></div>
              <div>Ticket N°: {completedSaleId.substring(0, 8)}</div>
              <div>Date: {new Date(lastSaleDetails.created_at).toLocaleString()}</div>
              {lastSaleDetails.customer_name && <div>Client: {lastSaleDetails.customer_name}</div>}
              <div className="border-b border-dashed border-black/40 my-1"></div>
              <table className="w-full text-left text-[9px]">
                <thead>
                  <tr className="border-b border-dashed border-black/20">
                    <th>Item</th>
                    <th className="text-center">Qty</th>
                    <th className="text-right">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {lastSaleDetails.items.map((it: any, idx: number) => (
                    <tr key={idx}>
                      <td className="truncate max-w-[120px]">{it.product_name}</td>
                      <td className="text-center">{it.quantity}</td>
                      <td className="text-right">{formatCurrency(it.unit_price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-b border-dashed border-black/40 my-1"></div>
              <div className="flex justify-between font-bold"><span>Total:</span><span>{formatCurrency(lastSaleDetails.total_amount)}</span></div>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-4">
              <button onClick={() => handlePrintReceipt(completedSaleId, lastSaleDetails)} className="p-2.5 rounded-xl bg-[#F9F9F9] border border-black/10 flex flex-col items-center gap-1 text-gray-500 hover:text-[#1C1C1E] hover:border-black/20 transition-all">
                <Printer size={15}/><span className="text-[8px] font-bold">Print Receipt</span>
              </button>
              <button onClick={() => handlePrintReceipt(completedSaleId, lastSaleDetails)} className="p-2.5 rounded-xl bg-[#F9F9F9] border border-black/10 flex flex-col items-center gap-1 text-gray-400 hover:text-[#1C1C1E] hover:border-black/20 transition-all">
                <FileText size={15}/><span className="text-[8px] font-bold">Generate PDF</span>
              </button>
              <a 
                href={`https://wa.me/${lastSaleDetails.customer_phone ? '213' + lastSaleDetails.customer_phone.replace(/[^0-9]/g, '') : ''}`} 
                target="_blank" 
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-[#F9F9F9] border border-black/10 flex flex-col items-center justify-center gap-1 text-gray-400 hover:text-[#30D158] hover:border-[#30D158]/20 transition-all text-center"
              >
                <MessageCircle size={15}/><span className="text-[8px] font-bold">WhatsApp</span>
              </a>
            </div>
            <button 
              onClick={newSale} 
              className="w-full btn-gold text-xs flex items-center justify-center gap-1.5"
              style={{ backgroundColor: '#0A84FF' }}
            >
              <Plus size={14}/>
              <span>NEW SALE ORDER</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
