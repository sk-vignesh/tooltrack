'use client';

import { useState, useEffect, useMemo } from 'react';
import { Search, Plus, Eye, ClipboardList, X, Trash2 } from 'lucide-react';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { Jobs, Items, EquipmentRequests, RentalRates } from '@/lib/store';
import type { Job, Item, EquipmentRequest, RequestLineItem, RequestStatus, RentalRate } from '@/lib/types';

function badgeClass(status: string) {
  return 'badge badge-' + status.toLowerCase().replace(/\s+/g, '-');
}

export default function RequestsPage() {
  const { showToast } = useToast();
  const [requests, setRequests] = useState<EquipmentRequest[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [rates, setRates] = useState<RentalRate[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailReq, setDetailReq] = useState<EquipmentRequest | null>(null);

  // Create form state
  const [selectedJob, setSelectedJob] = useState('');
  const [requestedBy, setRequestedBy] = useState('');
  const [notes, setNotes] = useState('');
  const [lineItems, setLineItems] = useState<{ itemId: string; quantity: number; durationDays: number }[]>([]);

  useEffect(() => {
    EquipmentRequests.getAll().then(setRequests);
    Jobs.getAll().then(setJobs);
    Items.getAll().then(setItems);
    RentalRates.getAll().then(setRates);
  }, []);

  const reload = () => { EquipmentRequests.getAll().then(setRequests); };

  const filtered = useMemo(() => {
    return requests.filter(r => {
      const job = jobs.find(j => j.id === r.jobId);
      const s = search.toLowerCase();
      const matchSearch = !search || r.requestedBy.toLowerCase().includes(s) || job?.name.toLowerCase().includes(s) || job?.jobNumber.toLowerCase().includes(s);
      const matchStatus = statusFilter === 'All' || r.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [requests, jobs, search, statusFilter]);

  const openCreate = () => {
    setSelectedJob('');
    setRequestedBy('');
    setNotes('');
    setLineItems([{ itemId: '', quantity: 1, durationDays: 7 }]);
    setCreateOpen(true);
  };

  const addLineItem = () => {
    setLineItems([...lineItems, { itemId: '', quantity: 1, durationDays: 7 }]);
  };

  const removeLineItem = (idx: number) => {
    setLineItems(lineItems.filter((_, i) => i !== idx));
  };

  const updateLineItem = (idx: number, field: string, value: string | number) => {
    const updated = [...lineItems];
    (updated[idx] as Record<string, string | number>)[field] = value;
    setLineItems(updated);
  };

  const calcLineCost = (li: { itemId: string; quantity: number; durationDays: number }) => {
    const rate = rates.find(r => r.itemId === li.itemId);
    if (!rate) return 0;
    return rate.dailyRate * li.quantity * li.durationDays;
  };

  const handleCreate = async () => {
    if (!selectedJob) { showToast('Please select a job', 'error'); return; }
    if (!requestedBy) { showToast('Please enter who is requesting', 'error'); return; }
    const validItems = lineItems.filter(li => li.itemId);
    if (validItems.length === 0) { showToast('Please add at least one item', 'error'); return; }

    await EquipmentRequests.create({
      jobId: selectedJob,
      requestedBy,
      requestDate: new Date().toISOString().split('T')[0],
      items: validItems,
      status: 'Pending',
      notes: notes || undefined,
    });
    showToast('Equipment request submitted');
    reload();
    setCreateOpen(false);
  };

  const totalEstimate = lineItems.reduce((sum, li) => sum + calcLineCost(li), 0);

  const STATUSES: RequestStatus[] = ['Pending', 'Approved', 'Rejected', 'Partially Approved'];

  return (
    <>
      <div className="page-header page-header-actions">
        <div>
          <h1>Equipment Requests</h1>
          <p>Create and manage equipment requests for jobs</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} /> New Request
        </button>
      </div>

      <div className="search-filter-bar">
        <div className="search-input-wrapper">
          <Search size={18} />
          <input className="form-input" placeholder="Search by requester or job…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="filter-group">
          <button className={`filter-chip ${statusFilter === 'All' ? 'active' : ''}`} onClick={() => setStatusFilter('All')}>All</button>
          {STATUSES.map(s => (
            <button key={s} className={`filter-chip ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>{s}</button>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Job</th>
                <th>Requested By</th>
                <th>Date</th>
                <th>Items</th>
                <th>Est. Cost</th>
                <th>Status</th>
                <th style={{ width: 70 }}>View</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8}>
                  <div className="empty-state">
                    <ClipboardList size={40} />
                    <h3>No requests found</h3>
                  </div>
                </td></tr>
              ) : filtered.map(req => {
                const job = jobs.find(j => j.id === req.jobId);
                const estCost = req.items.reduce((sum, li) => {
                  const rate = rates.find(r => r.itemId === li.itemId);
                  return sum + (rate ? rate.dailyRate * li.quantity * li.durationDays : 0);
                }, 0);
                return (
                  <tr key={req.id}>
                    <td><code className="font-mono text-sm">{req.id}</code></td>
                    <td style={{ fontWeight: 600 }}>{job?.name || 'Unknown'}<br /><span className="text-xs text-muted">{job?.jobNumber}</span></td>
                    <td>{req.requestedBy}</td>
                    <td className="text-sm text-muted">{req.requestDate}</td>
                    <td>{req.items.length} item{req.items.length !== 1 ? 's' : ''}</td>
                    <td className="cost-value">${estCost.toLocaleString()}</td>
                    <td>
                      <span className={badgeClass(req.status)}>
                        <span className="badge-dot"></span>{req.status}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setDetailReq(req)}>
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Request Modal */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="New Equipment Request" large
        footer={
          <>
            <div style={{ flex: 1, textAlign: 'left' }}>
              <span className="text-sm text-muted">Estimated Total: </span>
              <span className="cost-value">${totalEstimate.toLocaleString()}</span>
            </div>
            <button className="btn btn-secondary" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreate}>Submit Request</button>
          </>
        }
      >
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Job *</label>
            <select className="form-select" value={selectedJob} onChange={e => setSelectedJob(e.target.value)}>
              <option value="">Select a job…</option>
              {jobs.filter(j => j.status !== 'Completed').map(j => (
                <option key={j.id} value={j.id}>{j.jobNumber} — {j.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Requested By *</label>
            <input className="form-input" value={requestedBy} onChange={e => setRequestedBy(e.target.value)} placeholder="e.g. John McAllister" />
          </div>
        </div>

        <label className="form-label">Equipment Items</label>
        {lineItems.map((li, idx) => (
          <div key={idx} style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'flex-end', marginBottom: 'var(--space-sm)' }}>
            <div style={{ flex: 2 }}>
              {idx === 0 && <label className="form-label text-xs">Item</label>}
              <select className="form-select" value={li.itemId} onChange={e => updateLineItem(idx, 'itemId', e.target.value)}>
                <option value="">Select item…</option>
                {items.filter(i => i.status === 'Available').map(i => {
                  const rate = rates.find(r => r.itemId === i.id);
                  return <option key={i.id} value={i.id}>{i.name} (${rate?.dailyRate}/day)</option>;
                })}
              </select>
            </div>
            <div style={{ width: 80 }}>
              {idx === 0 && <label className="form-label text-xs">Qty</label>}
              <input type="number" className="form-input" min={1} value={li.quantity} onChange={e => updateLineItem(idx, 'quantity', +e.target.value)} />
            </div>
            <div style={{ width: 100 }}>
              {idx === 0 && <label className="form-label text-xs">Days</label>}
              <input type="number" className="form-input" min={1} value={li.durationDays} onChange={e => updateLineItem(idx, 'durationDays', +e.target.value)} />
            </div>
            <div style={{ width: 100, textAlign: 'right' }}>
              {idx === 0 && <label className="form-label text-xs">Est. Cost</label>}
              <div className="cost-value" style={{ lineHeight: '42px' }}>${calcLineCost(li).toLocaleString()}</div>
            </div>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => removeLineItem(idx)} style={{ color: '#ff4757', marginBottom: 2 }}>
              <X size={15} />
            </button>
          </div>
        ))}
        <button className="btn btn-secondary btn-sm mt-md" onClick={addLineItem}>
          <Plus size={14} /> Add Item
        </button>

        <div className="form-group mt-lg">
          <label className="form-label">Notes</label>
          <textarea className="form-textarea" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Priority notes, special requirements…" />
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!detailReq} onClose={() => setDetailReq(null)} title="Request Details" large
        footer={<button className="btn btn-secondary" onClick={() => setDetailReq(null)}>Close</button>}
      >
        {detailReq && (() => {
          const job = jobs.find(j => j.id === detailReq.jobId);
          return (
            <>
              <div className="detail-grid mb-lg">
                <div className="detail-item">
                  <label>Request ID</label>
                  <div className="detail-value"><code className="font-mono">{detailReq.id}</code></div>
                </div>
                <div className="detail-item">
                  <label>Job</label>
                  <div className="detail-value">{job?.name}<br /><span className="text-xs text-muted">{job?.jobNumber}</span></div>
                </div>
                <div className="detail-item">
                  <label>Requested By</label>
                  <div className="detail-value">{detailReq.requestedBy}</div>
                </div>
                <div className="detail-item">
                  <label>Date</label>
                  <div className="detail-value">{detailReq.requestDate}</div>
                </div>
                <div className="detail-item">
                  <label>Status</label>
                  <div className="detail-value">
                    <span className={badgeClass(detailReq.status)}><span className="badge-dot"></span>{detailReq.status}</span>
                  </div>
                </div>
                {detailReq.approvedBy && (
                  <div className="detail-item">
                    <label>Approved By</label>
                    <div className="detail-value">{detailReq.approvedBy} ({detailReq.approvalDate})</div>
                  </div>
                )}
              </div>
              {detailReq.notes && (
                <div className="mb-lg">
                  <label className="form-label">Notes</label>
                  <p className="text-muted" style={{ fontSize: '0.9rem' }}>{detailReq.notes}</p>
                </div>
              )}
              <label className="form-label">Requested Items</label>
              <div className="table-wrapper" style={{ marginTop: 8 }}>
                <table className="data-table">
                  <thead>
                    <tr><th>Equipment</th><th>Qty</th><th>Duration</th><th>Daily Rate</th><th>Est. Cost</th></tr>
                  </thead>
                  <tbody>
                    {detailReq.items.map((li, idx) => {
                      const item = items.find(i => i.id === li.itemId);
                      const rate = rates.find(r => r.itemId === li.itemId);
                      const cost = rate ? rate.dailyRate * li.quantity * li.durationDays : 0;
                      return (
                        <tr key={idx}>
                          <td style={{ fontWeight: 500 }}>{item?.name || li.itemId}</td>
                          <td>{li.quantity}</td>
                          <td>{li.durationDays} days</td>
                          <td className="cost-value">${rate?.dailyRate || 0}</td>
                          <td className="cost-value">${cost.toLocaleString()}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          );
        })()}
      </Modal>
    </>
  );
}
