'use client';

import { useState, useEffect, useMemo } from 'react';
import { CheckCircle, XCircle, Eye, CheckSquare, AlertTriangle, Truck } from 'lucide-react';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { Jobs, Items, EquipmentRequests, IssuedEquipments, RentalRates } from '@/lib/store';
import type { Job, Item, EquipmentRequest, RentalRate } from '@/lib/types';

function badgeClass(status: string) {
  return 'badge badge-' + status.toLowerCase().replace(/\s+/g, '-');
}

export default function ApprovalsPage() {
  const { showToast } = useToast();
  const [requests, setRequests] = useState<EquipmentRequest[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [rates, setRates] = useState<RentalRate[]>([]);
  const [activeTab, setActiveTab] = useState<'pending' | 'all'>('pending');
  const [selectedReq, setSelectedReq] = useState<EquipmentRequest | null>(null);
  const [approverName, setApproverName] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    EquipmentRequests.getAll().then(setRequests);
    Jobs.getAll().then(setJobs);
    Items.getAll().then(setItems);
    RentalRates.getAll().then(setRates);
  }, []);

  const reload = () => { EquipmentRequests.getAll().then(setRequests); };

  const pending = requests.filter(r => r.status === 'Pending');
  const processed = requests.filter(r => r.status !== 'Pending');
  const displayed = activeTab === 'pending' ? pending : requests;

  const handleApprove = async (req: EquipmentRequest) => {
    if (!approverName) { showToast('Please enter approver name', 'error'); return; }
    await EquipmentRequests.update(req.id, {
      status: 'Approved',
      approvedBy: approverName,
      approvalDate: new Date().toISOString().split('T')[0],
    });
    showToast('Request approved successfully');
    setSelectedReq(null);
    reload();
  };

  const handleReject = async (req: EquipmentRequest) => {
    if (!approverName) { showToast('Please enter approver name', 'error'); return; }
    await EquipmentRequests.update(req.id, {
      status: 'Rejected',
      approvedBy: approverName,
      approvalDate: new Date().toISOString().split('T')[0],
      rejectionReason: rejectReason || undefined,
    });
    showToast('Request rejected', 'info');
    setSelectedReq(null);
    reload();
  };

  const handleIssue = async (req: EquipmentRequest) => {
    // Create issued equipment records for each request line item
    for (const li of req.items) {
      const rate = rates.find(r => r.itemId === li.itemId);
      if (!rate) continue;
      const totalCost = rate.dailyRate * li.quantity * li.durationDays;
      const issueDate = new Date().toISOString().split('T')[0];
      const returnDate = new Date(Date.now() + li.durationDays * 86400000).toISOString().split('T')[0];

      await IssuedEquipments.create({
        requestId: req.id,
        jobId: req.jobId,
        itemId: li.itemId,
        quantity: li.quantity,
        issuedDate: issueDate,
        expectedReturnDate: returnDate,
        dailyRate: rate.dailyRate,
        totalCost,
        status: 'Issued',
        issuedBy: approverName || 'Warehouse Team',
      });
    }
    showToast('Equipment issued successfully! Items now tracked in Issued Equipment.');
    setSelectedReq(null);
    reload();
  };

  const openReview = (req: EquipmentRequest) => {
    setSelectedReq(req);
    setApproverName('');
    setRejectReason('');
  };

  return (
    <>
      <div className="page-header">
        <h1>Approvals</h1>
        <p>Review and approve equipment requests — {pending.length} pending</p>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === 'pending' ? 'active' : ''}`} onClick={() => setActiveTab('pending')}>
          Pending ({pending.length})
        </button>
        <button className={`tab ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>
          All Requests
        </button>
      </div>

      {activeTab === 'pending' && pending.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <CheckSquare size={48} />
            <h3>All caught up!</h3>
            <p>No pending requests to review</p>
          </div>
        </div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request</th>
                  <th>Job</th>
                  <th>Requested By</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Est. Cost</th>
                  <th>Status</th>
                  <th style={{ width: 80 }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {displayed.map(req => {
                  const job = jobs.find(j => j.id === req.jobId);
                  const estCost = req.items.reduce((sum, li) => {
                    const rate = rates.find(r => r.itemId === li.itemId);
                    return sum + (rate ? rate.dailyRate * li.quantity * li.durationDays : 0);
                  }, 0);
                  return (
                    <tr key={req.id}>
                      <td><code className="font-mono text-sm">{req.id}</code></td>
                      <td style={{ fontWeight: 600 }}>{job?.name || 'Unknown'}</td>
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
                        {req.status === 'Pending' ? (
                          <button className="btn btn-primary btn-sm" onClick={() => openReview(req)}>
                            Review
                          </button>
                        ) : req.status === 'Approved' ? (
                          <button className="btn btn-secondary btn-sm" onClick={() => openReview(req)}>
                            <Truck size={14} /> Issue
                          </button>
                        ) : (
                          <button className="btn btn-ghost btn-sm" onClick={() => openReview(req)}>
                            <Eye size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Review / Approve / Reject / Issue Modal */}
      <Modal isOpen={!!selectedReq} onClose={() => setSelectedReq(null)} title="Review Equipment Request" large
        footer={
          selectedReq?.status === 'Pending' ? (
            <>
              <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                <input className="form-input" placeholder="Approver name *" value={approverName} onChange={e => setApproverName(e.target.value)} />
              </div>
              <button className="btn btn-danger" onClick={() => selectedReq && handleReject(selectedReq)}>
                <XCircle size={16} /> Reject
              </button>
              <button className="btn btn-primary" onClick={() => selectedReq && handleApprove(selectedReq)}>
                <CheckCircle size={16} /> Approve
              </button>
            </>
          ) : selectedReq?.status === 'Approved' ? (
            <>
              <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                <input className="form-input" placeholder="Issued by (name)" value={approverName} onChange={e => setApproverName(e.target.value)} />
              </div>
              <button className="btn btn-secondary" onClick={() => setSelectedReq(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => selectedReq && handleIssue(selectedReq)}>
                <Truck size={16} /> Issue Equipment
              </button>
            </>
          ) : (
            <button className="btn btn-secondary" onClick={() => setSelectedReq(null)}>Close</button>
          )
        }
      >
        {selectedReq && (() => {
          const job = jobs.find(j => j.id === selectedReq.jobId);
          return (
            <>
              <div className="detail-grid mb-lg">
                <div className="detail-item">
                  <label>Job</label>
                  <div className="detail-value">{job?.name}<br /><span className="text-xs text-muted">{job?.jobNumber}</span></div>
                </div>
                <div className="detail-item">
                  <label>Requested By</label>
                  <div className="detail-value">{selectedReq.requestedBy}</div>
                </div>
                <div className="detail-item">
                  <label>Date</label>
                  <div className="detail-value">{selectedReq.requestDate}</div>
                </div>
                <div className="detail-item">
                  <label>Status</label>
                  <div className="detail-value">
                    <span className={badgeClass(selectedReq.status)}><span className="badge-dot"></span>{selectedReq.status}</span>
                  </div>
                </div>
              </div>

              {selectedReq.notes && (
                <div className="mb-lg" style={{ background: 'rgba(245,166,35,0.08)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(245,166,35,0.2)' }}>
                  <div className="flex items-center gap-sm mb-md" style={{ color: '#f5a623' }}>
                    <AlertTriangle size={16} /> <strong style={{ fontSize: '0.85rem' }}>Requester Notes</strong>
                  </div>
                  <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{selectedReq.notes}</p>
                </div>
              )}

              <label className="form-label">Requested Items</label>
              <div className="table-wrapper" style={{ marginTop: 8 }}>
                <table className="data-table">
                  <thead>
                    <tr><th>Equipment</th><th>Category</th><th>Qty</th><th>Duration</th><th>Daily Rate</th><th>Line Total</th></tr>
                  </thead>
                  <tbody>
                    {selectedReq.items.map((li, idx) => {
                      const item = items.find(i => i.id === li.itemId);
                      const rate = rates.find(r => r.itemId === li.itemId);
                      const cost = rate ? rate.dailyRate * li.quantity * li.durationDays : 0;
                      return (
                        <tr key={idx}>
                          <td style={{ fontWeight: 500 }}>{item?.name || li.itemId}</td>
                          <td className="text-sm text-muted">{item?.category}</td>
                          <td>{li.quantity}</td>
                          <td>{li.durationDays} days</td>
                          <td className="cost-value">${rate?.dailyRate || 0}</td>
                          <td className="cost-value font-bold">${cost.toLocaleString()}</td>
                        </tr>
                      );
                    })}
                    <tr style={{ background: 'var(--color-bg-tertiary)' }}>
                      <td colSpan={5} style={{ textAlign: 'right', fontWeight: 700 }}>Total Estimated Cost</td>
                      <td className="cost-value font-bold">
                        ${selectedReq.items.reduce((sum, li) => {
                          const rate = rates.find(r => r.itemId === li.itemId);
                          return sum + (rate ? rate.dailyRate * li.quantity * li.durationDays : 0);
                        }, 0).toLocaleString()}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {selectedReq.status === 'Pending' && (
                <div className="form-group mt-lg">
                  <label className="form-label">Rejection Reason (if rejecting)</label>
                  <textarea className="form-textarea" value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Optional — reason for rejection…" />
                </div>
              )}
            </>
          );
        })()}
      </Modal>
    </>
  );
}
