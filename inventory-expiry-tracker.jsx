import { useState, useReducer, useRef } from "react";

const CATEGORIES = ["Food & Beverage", "Medicine", "Cosmetics", "Chemicals", "Supplements", "Other"];

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function getDaysUntilExpiry(expiryDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  return Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
}

function getExpiryStatus(days) {
  if (days < 0) return "expired";
  if (days <= 7) return "critical";
  if (days <= 30) return "warning";
  return "safe";
}

function formatCurrency(val) {
  return val != null && val !== "" ? `£${parseFloat(val).toFixed(2)}` : "—";
}

function getMargin(buy, sell) {
  if (!buy || !sell || parseFloat(buy) === 0) return null;
  return (((parseFloat(sell) - parseFloat(buy)) / parseFloat(buy)) * 100).toFixed(1);
}

const STATUS_CONFIG = {
  expired: { label: "Expired", color: "#dc2626", bg: "#fef2f2", border: "#fca5a5", icon: "✕" },
  critical: { label: "≤ 7 days", color: "#ea580c", bg: "#fff7ed", border: "#fdba74", icon: "⚠" },
  warning: { label: "≤ 30 days", color: "#ca8a04", bg: "#fefce8", border: "#fde047", icon: "◔" },
  safe: { label: "Safe", color: "#16a34a", bg: "#f0fdf4", border: "#86efac", icon: "✓" },
};

const CATEGORY_ICONS = {
  "Food & Beverage": "🍽️", "Medicine": "💊", "Cosmetics": "✨",
  "Chemicals": "🧪", "Supplements": "💪", "Other": "📦",
};

function inventoryReducer(state, action) {
  switch (action.type) {
    case "ADD_ITEM": return [...state, { ...action.payload, id: generateId() }];
    case "DELETE_ITEM": return state.filter((item) => item.id !== action.payload);
    case "UPDATE_ITEM": return state.map((item) => (item.id === action.payload.id ? { ...item, ...action.payload } : item));
    default: return state;
  }
}

const SAMPLE_DATA = [
  { id: "s1", name: "Organic Milk", category: "Food & Beverage", quantity: 24, unit: "bottles", expiryDate: "2026-02-14", location: "Cold Storage A", sku: "MLK-001", buyPrice: 1.20, sellPrice: 2.49, image: null },
  { id: "s2", name: "Ibuprofen 200mg", category: "Medicine", quantity: 150, unit: "tablets", expiryDate: "2026-03-01", location: "Shelf B2", sku: "MED-042", buyPrice: 0.80, sellPrice: 3.99, image: null },
  { id: "s3", name: "Sunscreen SPF50", category: "Cosmetics", quantity: 40, unit: "tubes", expiryDate: "2026-08-15", location: "Shelf C1", sku: "COS-018", buyPrice: 4.50, sellPrice: 11.99, image: null },
  { id: "s4", name: "Canned Tuna", category: "Food & Beverage", quantity: 200, unit: "cans", expiryDate: "2026-02-08", location: "Warehouse D", sku: "FNB-099", buyPrice: 0.65, sellPrice: 1.49, image: null },
  { id: "s5", name: "Vitamin D3", category: "Supplements", quantity: 60, unit: "capsules", expiryDate: "2026-02-17", location: "Shelf A3", sku: "SUP-007", buyPrice: 3.00, sellPrice: 8.95, image: null },
  { id: "s6", name: "Hand Sanitizer", category: "Chemicals", quantity: 80, unit: "bottles", expiryDate: "2027-01-20", location: "Storage E", sku: "CHM-033", buyPrice: 1.10, sellPrice: 3.49, image: null },
  { id: "s7", name: "Greek Yogurt", category: "Food & Beverage", quantity: 48, unit: "cups", expiryDate: "2026-02-11", location: "Cold Storage A", sku: "FNB-112", buyPrice: 0.55, sellPrice: 1.29, image: null },
  { id: "s8", name: "Eye Drops", category: "Medicine", quantity: 30, unit: "vials", expiryDate: "2026-04-10", location: "Shelf B1", sku: "MED-055", buyPrice: 2.80, sellPrice: 7.49, image: null },
];

function StatCard({ label, value, color, icon, sub }) {
  return (
    <div style={{ background: "#fff", borderRadius: 14, padding: "18px 22px", borderLeft: `4px solid ${color}`, boxShadow: "0 1px 3px rgba(0,0,0,0.06)", display: "flex", alignItems: "center", gap: 14, minWidth: 155, flex: 1 }}>
      <div style={{ width: 42, height: 42, borderRadius: 11, background: color + "14", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19, fontWeight: 700, color }}>{icon}</div>
      <div>
        <div style={{ fontSize: 24, fontWeight: 800, color: "#1a1a2e", letterSpacing: "-0.02em", fontFamily: "'DM Sans', sans-serif" }}>{value}</div>
        <div style={{ fontSize: 10, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
        {sub && <div style={{ fontSize: 10, color, fontWeight: 700, marginTop: 1 }}>{sub}</div>}
      </div>
    </div>
  );
}

function Badge({ status }) {
  const c = STATUS_CONFIG[status];
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 9px", borderRadius: 20, fontSize: 10, fontWeight: 700, color: c.color, background: c.bg, border: `1px solid ${c.border}`, textTransform: "uppercase" }}><span style={{ fontSize: 9 }}>{c.icon}</span>{c.label}</span>;
}

function MarginBadge({ buy, sell }) {
  const m = getMargin(buy, sell);
  if (!m) return <span style={{ color: "#9ca3af" }}>—</span>;
  const v = parseFloat(m);
  const color = v >= 50 ? "#16a34a" : v >= 20 ? "#ca8a04" : v >= 0 ? "#ea580c" : "#dc2626";
  return <span style={{ padding: "2px 7px", borderRadius: 5, fontSize: 10, fontWeight: 800, color, background: color + "10" }}>{v >= 0 ? "+" : ""}{m}%</span>;
}

function ProductImage({ image, category, size = 48 }) {
  if (image) return <img src={image} alt="" style={{ width: size, height: size, borderRadius: size > 60 ? 14 : 10, objectFit: "cover", border: "2px solid #f3f4f6" }} />;
  return <div style={{ width: size, height: size, borderRadius: size > 60 ? 14 : 10, background: "linear-gradient(135deg, #f3f4f6, #e5e7eb)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size > 60 ? 30 : 19, border: "2px solid #f3f4f6" }}>{CATEGORY_ICONS[category] || "📦"}</div>;
}

function ImageUploader({ image, onImageChange }) {
  const ref = useRef(null);
  const handleFile = (e) => {
    const f = e.target.files[0]; if (!f) return;
    if (f.size > 2 * 1024 * 1024) { alert("Max 2MB"); return; }
    const r = new FileReader(); r.onloadend = () => onImageChange(r.result); r.readAsDataURL(f);
  };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ position: "relative" }}>
        {image ? <img src={image} alt="" style={{ width: 76, height: 76, borderRadius: 14, objectFit: "cover", border: "2px solid #e5e7eb" }} /> : <div style={{ width: 76, height: 76, borderRadius: 14, background: "linear-gradient(135deg,#f3f4f6,#e5e7eb)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, border: "2px dashed #d1d5db" }}>📷</div>}
        {image && <button onClick={() => onImageChange(null)} style={{ position: "absolute", top: -5, right: -5, width: 20, height: 20, borderRadius: "50%", background: "#dc2626", color: "#fff", border: "2px solid #fff", cursor: "pointer", fontSize: 9, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, padding: 0 }}>✕</button>}
      </div>
      <div style={{ flex: 1 }}>
        <button onClick={() => ref.current?.click()} style={{ padding: "7px 14px", borderRadius: 10, border: "1.5px dashed #d1d5db", background: "#fafafa", cursor: "pointer", fontWeight: 700, fontSize: 12, fontFamily: "'DM Sans',sans-serif", color: "#6b7280", width: "100%", textAlign: "center" }}>{image ? "Change Image" : "📁 Upload Image"}</button>
        <input ref={ref} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
        <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 5, textAlign: "center" }}>JPG, PNG, WebP · Max 2MB</div>
      </div>
    </div>
  );
}

function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(10,10,30,0.45)", backdropFilter: "blur(4px)" }} />
      <div style={{ position: "relative", background: "#fff", borderRadius: 20, padding: 28, width: "90%", maxWidth: 540, boxShadow: "0 25px 60px rgba(0,0,0,0.15)", maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <h2 style={{ fontSize: 19, fontWeight: 800, color: "#1a1a2e", margin: 0 }}>{title}</h2>
          <button onClick={onClose} style={{ background: "#f3f4f6", border: "none", borderRadius: 10, width: 34, height: 34, cursor: "pointer", fontSize: 16, color: "#6b7280", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ItemForm({ onSubmit, onCancel, initialData }) {
  const [form, setForm] = useState(initialData || { name: "", category: "Food & Beverage", quantity: "", unit: "pieces", expiryDate: "", location: "", sku: "", buyPrice: "", sellPrice: "", image: null });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const S = { width: "100%", padding: "9px 13px", borderRadius: 10, border: "1.5px solid #e5e7eb", fontSize: 13, fontFamily: "'DM Sans',sans-serif", outline: "none", boxSizing: "border-box", background: "#fafafa" };
  const L = { display: "block", fontSize: 11, fontWeight: 700, color: "#374151", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" };
  const margin = getMargin(form.buyPrice, form.sellPrice);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ background: "#f9fafb", borderRadius: 12, padding: 14, border: "1.5px solid #e5e7eb" }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: "#374151", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>Product Image</div>
        <ImageUploader image={form.image} onImageChange={(img) => set("image", img)} />
      </div>
      <div><label style={L}>Name *</label><input style={S} value={form.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Organic Milk" /></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div><label style={L}>Category</label><select style={S} value={form.category} onChange={e => set("category", e.target.value)}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
        <div><label style={L}>SKU</label><input style={S} value={form.sku} onChange={e => set("sku", e.target.value)} placeholder="FNB-001" /></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div><label style={L}>Quantity *</label><input style={S} type="number" min="0" value={form.quantity} onChange={e => set("quantity", e.target.value)} /></div>
        <div><label style={L}>Unit</label><select style={S} value={form.unit} onChange={e => set("unit", e.target.value)}>{["pieces","bottles","cans","boxes","kg","g","liters","ml","tablets","capsules","tubes","vials","cups","packs"].map(u => <option key={u}>{u}</option>)}</select></div>
      </div>
      <div style={{ background: "linear-gradient(135deg,#f0fdf4,#ecfdf5)", borderRadius: 12, padding: 14, border: "1.5px solid #bbf7d0" }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: "#16a34a", marginBottom: 10, textTransform: "uppercase" }}>💰 Pricing</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div><label style={L}>Buy Price (£)</label><input style={{ ...S, background: "#fff" }} type="number" step="0.01" value={form.buyPrice} onChange={e => set("buyPrice", e.target.value)} placeholder="0.00" /></div>
          <div><label style={L}>Sell Price (£)</label><input style={{ ...S, background: "#fff" }} type="number" step="0.01" value={form.sellPrice} onChange={e => set("sellPrice", e.target.value)} placeholder="0.00" /></div>
        </div>
        {margin && <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: parseFloat(margin) >= 0 ? "#16a34a" : "#dc2626" }}>Margin: {margin}% · Profit/unit: £{(parseFloat(form.sellPrice) - parseFloat(form.buyPrice)).toFixed(2)}</div>}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div><label style={L}>Expiry Date *</label><input style={S} type="date" value={form.expiryDate} onChange={e => set("expiryDate", e.target.value)} /></div>
        <div><label style={L}>Location</label><input style={S} value={form.location} onChange={e => set("location", e.target.value)} placeholder="Shelf A1" /></div>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
        <button onClick={onCancel} style={{ flex: 1, padding: 11, borderRadius: 12, border: "1.5px solid #e5e7eb", background: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 13, fontFamily: "'DM Sans',sans-serif", color: "#6b7280" }}>Cancel</button>
        <button onClick={() => { if (!form.name || !form.quantity || !form.expiryDate) return; onSubmit({ ...form, quantity: parseInt(form.quantity), buyPrice: form.buyPrice ? parseFloat(form.buyPrice) : null, sellPrice: form.sellPrice ? parseFloat(form.sellPrice) : null }); }} style={{ flex: 1, padding: 11, borderRadius: 12, border: "none", background: "linear-gradient(135deg,#2563eb,#7c3aed)", color: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 13, fontFamily: "'DM Sans',sans-serif", boxShadow: "0 4px 14px rgba(37,99,235,0.3)" }}>{initialData ? "Update" : "Add Item"}</button>
      </div>
    </div>
  );
}

export default function InventoryExpiryTracker() {
  const [inventory, dispatch] = useReducer(inventoryReducer, SAMPLE_DATA);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [sortBy, setSortBy] = useState("expiry-asc");
  const [viewMode, setViewMode] = useState("cards");

  const enriched = inventory.map(item => { const d = getDaysUntilExpiry(item.expiryDate); return { ...item, daysUntilExpiry: d, status: getExpiryStatus(d) }; });
  const filtered = enriched.filter(item => {
    const ms = item.name.toLowerCase().includes(search.toLowerCase()) || item.sku.toLowerCase().includes(search.toLowerCase());
    return ms && (filterStatus === "all" || item.status === filterStatus) && (filterCategory === "all" || item.category === filterCategory);
  }).sort((a, b) => {
    switch (sortBy) {
      case "expiry-asc": return a.daysUntilExpiry - b.daysUntilExpiry;
      case "expiry-desc": return b.daysUntilExpiry - a.daysUntilExpiry;
      case "name": return a.name.localeCompare(b.name);
      case "quantity": return b.quantity - a.quantity;
      case "margin": return (getMargin(b.buyPrice, b.sellPrice) || 0) - (getMargin(a.buyPrice, a.sellPrice) || 0);
      default: return 0;
    }
  });

  const stats = { total: enriched.length, expired: enriched.filter(i => i.status === "expired").length, critical: enriched.filter(i => i.status === "critical").length, warning: enriched.filter(i => i.status === "warning").length };
  const totalStock = enriched.reduce((s, i) => s + (i.buyPrice || 0) * i.quantity, 0);
  const totalRetail = enriched.reduce((s, i) => s + (i.sellPrice || 0) * i.quantity, 0);

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg,#f0f4ff 0%,#faf5ff 50%,#fef7f0 100%)", fontFamily: "'DM Sans',sans-serif", padding: 20, boxSizing: "border-box" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      <div style={{ maxWidth: 1260, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 14 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 3 }}>
              <div style={{ width: 38, height: 38, borderRadius: 11, background: "linear-gradient(135deg,#2563eb,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 18, fontWeight: 900 }}>⏱</div>
              <h1 style={{ fontSize: 26, fontWeight: 900, color: "#1a1a2e", margin: 0, letterSpacing: "-0.03em" }}>StockPulse</h1>
            </div>
            <p style={{ color: "#6b7280", fontSize: 13, margin: "3px 0 0 48px" }}>Inventory · Pricing · Expiry Tracking</p>
          </div>
          <button onClick={() => setShowAddModal(true)} style={{ padding: "11px 22px", borderRadius: 13, border: "none", background: "linear-gradient(135deg,#2563eb,#7c3aed)", color: "#fff", cursor: "pointer", fontWeight: 800, fontSize: 13, fontFamily: "'DM Sans',sans-serif", boxShadow: "0 4px 14px rgba(37,99,235,0.3)", display: "flex", alignItems: "center", gap: 7 }}>
            <span style={{ fontSize: 17 }}>+</span> Add Item
          </button>
        </div>

        <div style={{ display: "flex", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
          <StatCard label="Total" value={stats.total} color="#2563eb" icon="📦" />
          <StatCard label="Expired" value={stats.expired} color="#dc2626" icon="✕" />
          <StatCard label="Critical" value={stats.critical} color="#ea580c" icon="⚠" />
          <StatCard label="Warning" value={stats.warning} color="#ca8a04" icon="◔" />
        </div>
        <div style={{ display: "flex", gap: 12, marginBottom: 22, flexWrap: "wrap" }}>
          <StatCard label="Stock Cost" value={`£${totalStock.toFixed(0)}`} color="#6366f1" icon="📥" />
          <StatCard label="Retail Value" value={`£${totalRetail.toFixed(0)}`} color="#0891b2" icon="🏷️" />
          <StatCard label="Potential Profit" value={`£${(totalRetail - totalStock).toFixed(0)}`} color="#16a34a" icon="📈" sub={totalStock > 0 ? `${(((totalRetail - totalStock) / totalStock) * 100).toFixed(1)}% margin` : ""} />
        </div>

        <div style={{ background: "#fff", borderRadius: 15, padding: "14px 18px", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", marginBottom: 18, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: "1 1 200px" }}>
            <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "#9ca3af", fontSize: 13 }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or SKU..." style={{ width: "100%", padding: "9px 12px 9px 34px", borderRadius: 10, border: "1.5px solid #e5e7eb", fontSize: 13, fontFamily: "'DM Sans',sans-serif", outline: "none", background: "#fafafa", boxSizing: "border-box" }} />
          </div>
          {[[filterStatus, setFilterStatus, [["all","All Status"],["expired","Expired"],["critical","Critical"],["warning","Warning"],["safe","Safe"]]],
            [filterCategory, setFilterCategory, [["all","All Categories"], ...CATEGORIES.map(c => [c,c])]],
            [sortBy, setSortBy, [["expiry-asc","Expiry ↑"],["expiry-desc","Expiry ↓"],["name","Name A-Z"],["quantity","Qty ↓"],["margin","Margin ↓"]]]
          ].map((f, i) => <select key={i} value={f[0]} onChange={e => f[1](e.target.value)} style={{ padding: "9px 12px", borderRadius: 10, border: "1.5px solid #e5e7eb", fontSize: 12, fontFamily: "'DM Sans',sans-serif", outline: "none", background: "#fafafa", fontWeight: 600, color: "#374151", cursor: "pointer" }}>{f[2].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>)}
          <div style={{ display: "flex", gap: 3, background: "#f3f4f6", borderRadius: 10, padding: 3 }}>
            {["table","cards"].map(m => <button key={m} onClick={() => setViewMode(m)} style={{ padding: "6px 13px", borderRadius: 8, border: "none", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", background: viewMode === m ? "#fff" : "transparent", color: viewMode === m ? "#2563eb" : "#6b7280", boxShadow: viewMode === m ? "0 1px 3px rgba(0,0,0,0.1)" : "none", textTransform: "uppercase", letterSpacing: "0.04em" }}>{m === "table" ? "☰ Table" : "▦ Cards"}</button>)}
          </div>
        </div>

        {viewMode === "table" && (
          <div style={{ background: "#fff", borderRadius: 15, boxShadow: "0 1px 3px rgba(0,0,0,0.06)", overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead><tr style={{ background: "#f9fafb" }}>
                  {["","Item","Category","SKU","Qty","Buy","Sell","Margin","Location","Expiry","Status","Days",""].map((h,i) => <th key={i} style={{ padding: "13px 11px", textAlign: "left", fontWeight: 800, color: "#6b7280", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em", borderBottom: "2px solid #f3f4f6", whiteSpace: "nowrap" }}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {filtered.length === 0 ? <tr><td colSpan={13} style={{ padding: 44, textAlign: "center", color: "#9ca3af" }}>No items found</td></tr> : filtered.map(item => (
                    <tr key={item.id} style={{ borderBottom: "1px solid #f3f4f6" }} onMouseEnter={e => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <td style={{ padding: "9px 11px" }}><ProductImage image={item.image} category={item.category} size={36} /></td>
                      <td style={{ padding: "13px 11px", fontWeight: 700, color: "#1a1a2e" }}>{item.name}</td>
                      <td style={{ padding: "13px 11px", color: "#6b7280", fontSize: 11 }}>{item.category}</td>
                      <td style={{ padding: "13px 11px", color: "#9ca3af", fontFamily: "monospace", fontSize: 11 }}>{item.sku}</td>
                      <td style={{ padding: "13px 11px", fontWeight: 700 }}>{item.quantity} <span style={{ color: "#9ca3af", fontWeight: 500, fontSize: 10 }}>{item.unit}</span></td>
                      <td style={{ padding: "13px 11px", fontWeight: 600, color: "#6b7280" }}>{formatCurrency(item.buyPrice)}</td>
                      <td style={{ padding: "13px 11px", fontWeight: 700, color: "#1a1a2e" }}>{formatCurrency(item.sellPrice)}</td>
                      <td style={{ padding: "13px 11px" }}><MarginBadge buy={item.buyPrice} sell={item.sellPrice} /></td>
                      <td style={{ padding: "13px 11px", color: "#6b7280", fontSize: 11 }}>{item.location}</td>
                      <td style={{ padding: "13px 11px", color: "#374151", fontWeight: 600, fontSize: 11, whiteSpace: "nowrap" }}>{new Date(item.expiryDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</td>
                      <td style={{ padding: "13px 11px" }}><Badge status={item.status} /></td>
                      <td style={{ padding: "13px 11px", fontWeight: 800, whiteSpace: "nowrap", color: STATUS_CONFIG[item.status].color }}>{item.daysUntilExpiry < 0 ? `${Math.abs(item.daysUntilExpiry)}d ago` : `${item.daysUntilExpiry}d`}</td>
                      <td style={{ padding: "13px 11px" }}>
                        <div style={{ display: "flex", gap: 5 }}>
                          <button onClick={() => setEditItem(item)} style={{ padding: "5px 9px", borderRadius: 7, border: "1px solid #e5e7eb", background: "#fff", cursor: "pointer", fontSize: 11, fontWeight: 600, color: "#6b7280" }}>Edit</button>
                          <button onClick={() => dispatch({ type: "DELETE_ITEM", payload: item.id })} style={{ padding: "5px 9px", borderRadius: 7, border: "1px solid #fca5a5", background: "#fef2f2", cursor: "pointer", fontSize: 11, fontWeight: 600, color: "#dc2626" }}>Del</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {viewMode === "cards" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))", gap: 14 }}>
            {filtered.length === 0 ? <div style={{ padding: 44, textAlign: "center", color: "#9ca3af", gridColumn: "1 / -1" }}>No items found</div> : filtered.map(item => {
              const sc = STATUS_CONFIG[item.status]; const profit = item.sellPrice && item.buyPrice ? item.sellPrice - item.buyPrice : null;
              return (
                <div key={item.id} style={{ background: "#fff", borderRadius: 15, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", borderTop: `3px solid ${sc.color}`, transition: "transform 0.15s, box-shadow 0.15s" }} onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.08)"; }} onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.06)"; }}>
                  <div style={{ padding: "18px 18px 0" }}>
                    <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 12 }}>
                      <ProductImage image={item.image} category={item.category} size={60} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 6 }}>
                          <div><h3 style={{ fontSize: 15, fontWeight: 800, color: "#1a1a2e", margin: "0 0 2px", lineHeight: 1.2 }}>{item.name}</h3><span style={{ fontSize: 10, color: "#9ca3af", fontFamily: "monospace" }}>{item.sku}</span></div>
                          <Badge status={item.status} />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: "0 18px 18px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
                      {[["Category", item.category],["Quantity", `${item.quantity} ${item.unit}`],["Location", item.location || "—"],["Expires", new Date(item.expiryDate).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"})]].map(([l,v]) => <div key={l}><div style={{fontSize:9,color:"#9ca3af",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em"}}>{l}</div><div style={{fontSize:12,fontWeight:600,color:"#374151",marginTop:1}}>{v}</div></div>)}
                    </div>
                    <div style={{ background: "#f9fafb", borderRadius: 9, padding: "9px 11px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                      <div style={{ display: "flex", gap: 14 }}>
                        <div><div style={{ fontSize: 9, color: "#9ca3af", fontWeight: 700, textTransform: "uppercase" }}>Buy</div><div style={{ fontSize: 13, fontWeight: 700, color: "#6b7280" }}>{formatCurrency(item.buyPrice)}</div></div>
                        <div><div style={{ fontSize: 9, color: "#9ca3af", fontWeight: 700, textTransform: "uppercase" }}>Sell</div><div style={{ fontSize: 13, fontWeight: 800, color: "#1a1a2e" }}>{formatCurrency(item.sellPrice)}</div></div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <MarginBadge buy={item.buyPrice} sell={item.sellPrice} />
                        {profit !== null && <div style={{ fontSize: 9, color: "#6b7280", marginTop: 2, fontWeight: 600 }}>£{(profit * item.quantity).toFixed(2)} total</div>}
                      </div>
                    </div>
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ height: 5, background: "#f3f4f6", borderRadius: 3, overflow: "hidden" }}><div style={{ height: "100%", borderRadius: 3, background: sc.color, width: `${Math.max(0, Math.min(100, (item.daysUntilExpiry / 365) * 100))}%` }} /></div>
                      <div style={{ fontSize: 11, fontWeight: 800, color: sc.color, marginTop: 5 }}>{item.daysUntilExpiry < 0 ? `${Math.abs(item.daysUntilExpiry)} days overdue` : `${item.daysUntilExpiry} days remaining`}</div>
                    </div>
                    <div style={{ display: "flex", gap: 7 }}>
                      <button onClick={() => setEditItem(item)} style={{ flex: 1, padding: 7, borderRadius: 9, border: "1.5px solid #e5e7eb", background: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 11, fontFamily: "'DM Sans',sans-serif", color: "#6b7280" }}>Edit</button>
                      <button onClick={() => dispatch({ type: "DELETE_ITEM", payload: item.id })} style={{ flex: 1, padding: 7, borderRadius: 9, border: "1.5px solid #fca5a5", background: "#fef2f2", cursor: "pointer", fontWeight: 700, fontSize: 11, fontFamily: "'DM Sans',sans-serif", color: "#dc2626" }}>Delete</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ textAlign: "center", padding: "20px 0 6px", color: "#9ca3af", fontSize: 11 }}>Showing {filtered.length} of {enriched.length} items</div>
      </div>

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Item">
        <ItemForm onSubmit={d => { dispatch({ type: "ADD_ITEM", payload: d }); setShowAddModal(false); }} onCancel={() => setShowAddModal(false)} />
      </Modal>
      <Modal isOpen={!!editItem} onClose={() => setEditItem(null)} title="Edit Item">
        {editItem && <ItemForm initialData={editItem} onSubmit={d => { dispatch({ type: "UPDATE_ITEM", payload: { ...d, id: editItem.id } }); setEditItem(null); }} onCancel={() => setEditItem(null)} />}
      </Modal>
    </div>
  );
}
