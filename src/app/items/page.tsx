'use client';

import { useState, useEffect, useMemo } from 'react';
import { Search, Plus, Edit2, Trash2, Package, Eye, Layers, ChevronRight } from 'lucide-react';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { Items } from '@/lib/store';
import type { Item, ItemCategory, ItemStatus, ItemComponent } from '@/lib/types';

const CATEGORIES: ItemCategory[] = ['Hydraulic Torque Wrench', 'Hydraulic Tensioner', 'Hydraulic Pump', 'Accessories', 'Calibration Equipment', 'Assembly'];
const STATUSES: ItemStatus[] = ['Available', 'On Rent', 'Under Maintenance', 'Retired'];

function badgeClass(status: string) {
  return 'badge badge-' + status.toLowerCase().replace(/\s+/g, '-');
}

export default function ItemsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Item[]>([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [detailItem, setDetailItem] = useState<Item | null>(null);

  // Form state
  const [form, setForm] = useState({
    name: '', category: CATEGORIES[0] as ItemCategory, model: '', manufacturer: '',
    serialNumber: '', description: '', status: 'Available' as ItemStatus,
    quantityInStock: 1, isAssembly: false, components: [] as ItemComponent[],
  });

  useEffect(() => { Items.getAll().then(setItems); }, []);

  const reload = () => { Items.getAll().then(setItems); };

  const filtered = useMemo(() => {
    return items.filter(item => {
      const matchSearch = search === '' ||
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.model.toLowerCase().includes(search.toLowerCase()) ||
        item.manufacturer.toLowerCase().includes(search.toLowerCase()) ||
        item.serialNumber.toLowerCase().includes(search.toLowerCase());
      const matchCat = catFilter === 'All' || item.category === catFilter;
      const matchStatus = statusFilter === 'All' || item.status === statusFilter;
      return matchSearch && matchCat && matchStatus;
    });
  }, [items, search, catFilter, statusFilter]);

  const totalUnits = items.reduce((s, i) => s + (i.quantityInStock || 1), 0);
  const assemblyCount = items.filter(i => i.isAssembly).length;

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', category: CATEGORIES[0], model: '', manufacturer: '', serialNumber: '', description: '', status: 'Available', quantityInStock: 1, isAssembly: false, components: [] });
    setModalOpen(true);
  };

  const openEdit = (item: Item) => {
    setEditing(item);
    setForm({
      name: item.name, category: item.category, model: item.model,
      manufacturer: item.manufacturer, serialNumber: item.serialNumber,
      description: item.description, status: item.status,
      quantityInStock: item.quantityInStock || 1,
      isAssembly: item.isAssembly || false,
      components: item.components || [],
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.model) { showToast('Name and Model are required', 'error'); return; }
    const payload = {
      ...form,
      category: form.isAssembly ? 'Assembly' as ItemCategory : form.category,
      components: form.isAssembly ? form.components : undefined,
    };
    if (editing) {
      await Items.update(editing.id, payload);
      showToast('Item updated successfully');
    } else {
      await Items.create(payload);
      showToast('Item added successfully');
    }
    reload();
    setModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      await Items.delete(id);
      showToast('Item deleted', 'info');
      reload();
    }
  };

  // Component management in form
  const addComponent = () => setForm({ ...form, components: [...form.components, { itemId: '', quantity: 1 }] });
  const removeComponent = (idx: number) => setForm({ ...form, components: form.components.filter((_, i) => i !== idx) });
  const updateComponent = (idx: number, field: keyof ItemComponent, value: string | number) => {
    const updated = [...form.components];
    updated[idx] = { ...updated[idx], [field]: value };
    setForm({ ...form, components: updated });
  };

  const nonAssemblyItems = items.filter(i => !i.isAssembly);

  return (
    <>
      <div className="page-header page-header-actions">
        <div>
          <h1>Master Items</h1>
          <p>{items.length} items · {totalUnits} total units · {assemblyCount} assemblies</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={18} /> Add Item
        </button>
      </div>

      {/* Search + Filters */}
      <div className="search-filter-bar">
        <div className="search-input-wrapper">
          <Search size={18} />
          <input className="form-input" placeholder="Search by name, model, manufacturer, or serial number…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" value={catFilter} onChange={e => setCatFilter(e.target.value)} style={{ width: 200 }}>
          <option value="All">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="form-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ width: 160 }}>
          <option value="All">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Model</th>
                <th>Manufacturer</th>
                <th style={{ width: 60 }}>Qty</th>
                <th>Status</th>
                <th style={{ width: 120 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7}>
                  <div className="empty-state">
                    <Package size={40} />
                    <h3>No items found</h3>
                    <p>Try adjusting your search or filters</p>
                  </div>
                </td></tr>
              ) : filtered.map(item => (
                <tr key={item.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>
                      {item.isAssembly && <Layers size={14} style={{ color: '#7c3aed', marginRight: 4, verticalAlign: 'middle' }} />}
                      {item.name}
                    </div>
                    {item.isAssembly && item.components && (
                      <div className="text-xs text-muted" style={{ marginTop: 2 }}>
                        {item.components.length} components · {item.components.reduce((s, c) => s + c.quantity, 0)} sub-items
                      </div>
                    )}
                  </td>
                  <td>
                    <span className="text-sm text-muted">{item.category}</span>
                    {item.isAssembly && (
                      <span style={{ marginLeft: 6, display: 'inline-flex', alignItems: 'center', gap: 2, padding: '1px 6px', borderRadius: 'var(--radius-full)', fontSize: '0.68rem', fontWeight: 700, background: 'rgba(124,58,237,0.1)', color: '#7c3aed' }}>
                        KIT
                      </span>
                    )}
                  </td>
                  <td><code className="font-mono text-sm">{item.model}</code></td>
                  <td>{item.manufacturer}</td>
                  <td>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem', color: (item.quantityInStock || 1) > 5 ? '#059669' : (item.quantityInStock || 1) > 2 ? '#d97706' : '#dc2626' }}>
                      {item.quantityInStock || 1}
                    </span>
                  </td>
                  <td>
                    <span className={badgeClass(item.status)}>
                      <span className="badge-dot"></span>
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-sm">
                      {item.isAssembly && (
                        <button className="btn btn-ghost btn-icon btn-sm" title="View Components" onClick={() => setDetailItem(item)}>
                          <Eye size={15} />
                        </button>
                      )}
                      <button className="btn btn-ghost btn-icon btn-sm" title="Edit" onClick={() => openEdit(item)}>
                        <Edit2 size={15} />
                      </button>
                      <button className="btn btn-ghost btn-icon btn-sm" title="Delete" onClick={() => handleDelete(item.id)} style={{ color: '#ff4757' }}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assembly Detail Modal */}
      <Modal isOpen={!!detailItem} onClose={() => setDetailItem(null)} title="Assembly Components"
        footer={<button className="btn btn-secondary" onClick={() => setDetailItem(null)}>Close</button>}>
        {detailItem && detailItem.components && (
          <>
            <div style={{ padding: 'var(--space-md)', background: 'rgba(124,58,237,0.04)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-lg)', border: '1px solid rgba(124,58,237,0.12)' }}>
              <div style={{ fontWeight: 700, fontSize: '1rem' }}>{detailItem.name}</div>
              <div className="text-sm text-muted">{detailItem.description}</div>
            </div>
            <table className="data-table">
              <thead><tr><th>Component</th><th>Category</th><th>Qty per Kit</th><th>In Stock</th></tr></thead>
              <tbody>
                {detailItem.components.map((c, idx) => {
                  const comp = items.find(i => i.id === c.itemId);
                  return (
                    <tr key={idx}>
                      <td style={{ fontWeight: 600 }}>{comp?.name || c.itemId}</td>
                      <td className="text-sm text-muted">{comp?.category || '—'}</td>
                      <td style={{ fontWeight: 700 }}>×{c.quantity}</td>
                      <td>
                        <span style={{ fontWeight: 700, color: (comp?.quantityInStock || 0) >= c.quantity ? '#059669' : '#dc2626' }}>
                          {comp?.quantityInStock || 0}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </>
        )}
      </Modal>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Item' : 'Add New Item'}
        large
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave}>{editing ? 'Update' : 'Add Item'}</button>
          </>
        }
      >
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Item Name *</label>
            <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. XLCT-1 Hydraulic Torque Wrench" />
          </div>
          <div className="form-group">
            <label className="form-label">Model *</label>
            <input className="form-input" value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} placeholder="e.g. XLCT-1" />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-select" value={form.isAssembly ? 'Assembly' : form.category} onChange={e => {
              if (e.target.value === 'Assembly') {
                setForm({ ...form, isAssembly: true, category: 'Assembly' });
              } else {
                setForm({ ...form, category: e.target.value as ItemCategory, isAssembly: false, components: [] });
              }
            }}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Manufacturer</label>
            <input className="form-input" value={form.manufacturer} onChange={e => setForm({ ...form, manufacturer: e.target.value })} placeholder="e.g. Hytorc" />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Serial Number</label>
            <input className="form-input" value={form.serialNumber} onChange={e => setForm({ ...form, serialNumber: e.target.value })} placeholder="e.g. HT-XLCT1-2301" />
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value as ItemStatus })}>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Quantity In Stock</label>
            <input type="number" className="form-input" min={0} value={form.quantityInStock} onChange={e => setForm({ ...form, quantityInStock: Number(e.target.value) })} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-textarea" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Brief description of the equipment, capacity, and specifications…" />
        </div>

        {/* Assembly Components */}
        {form.isAssembly && (
          <div style={{ marginTop: 'var(--space-lg)', padding: 'var(--space-lg)', background: 'rgba(124,58,237,0.04)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(124,58,237,0.12)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
              <label className="form-label" style={{ margin: 0, color: '#7c3aed', fontWeight: 700 }}>
                <Layers size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                Assembly Components
              </label>
              <button className="btn btn-secondary btn-sm" onClick={addComponent}><Plus size={14} /> Add Component</button>
            </div>
            {form.components.length === 0 ? (
              <div className="text-sm text-muted" style={{ padding: 'var(--space-md)', textAlign: 'center' }}>No components added. Click &ldquo;Add Component&rdquo; to build this assembly.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                {form.components.map((c, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                    <select className="form-select" style={{ flex: 1 }} value={c.itemId} onChange={e => updateComponent(idx, 'itemId', e.target.value)}>
                      <option value="">Select item…</option>
                      {nonAssemblyItems.map(i => <option key={i.id} value={i.id}>{i.name} ({i.model})</option>)}
                    </select>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span className="text-sm">×</span>
                      <input type="number" className="form-input" style={{ width: 70 }} min={1} value={c.quantity} onChange={e => updateComponent(idx, 'quantity', Number(e.target.value))} />
                    </div>
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => removeComponent(idx)} style={{ color: '#dc2626' }}><Trash2 size={14} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
