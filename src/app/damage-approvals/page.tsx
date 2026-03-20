'use client';

import { useState, useEffect, useMemo } from 'react';
import { ShieldCheck, AlertTriangle, CheckCircle, XCircle, MessageSquare, Eye, Clock, Wrench, Trash2, Archive } from 'lucide-react';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { DamageReports, Items, Jobs, People } from '@/lib/store';
import type { DamageReport, Item, Job, Person, DamageSeverity, DamageReportStatus } from '@/lib/types';

function severityColor(s: DamageSeverity) {
  return s === 'Critical' ? '#dc2626' : s === 'Major' ? '#d97706' : '#3b82f6';
}

export default function DamageApprovalsPage() {
  const { showToast } = useToast();
  const [reports, setReports] = useState<DamageReport[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [tab, setTab] = useState<'pending' | 'all'>('pending');

  const [actionModal, setActionModal] = useState<DamageReport | null>(null);
  const [actionType, setActionType] = useState<'Approve' | 'Reject' | 'Request Info'>('Approve');
  const [managerId, setManagerId] = useState('');
  const [approvalNotes, setApprovalNotes] = useState('');

  useEffect(() => {
    DamageReports.getAll().then(setReports);
    Items.getAll().then(setItems);
    Jobs.getAll().then(setJobs);
    People.getAll().then(setPeople);
  }, []);
  const reload = () => { DamageReports.getAll().then(setReports); };

  const pendingReports = reports.filter(r => r.status === 'Pending Approval');
  const pastDecisions = reports.filter(r => r.managerApproval);

  const displayReports = tab === 'pending' ? pendingReports : pastDecisions;

  const managers = people.filter(p => ['Supervisor', 'Engineer'].includes(p.role) && p.status === 'Active');

  const handleAction = async () => {
    if (!actionModal || !managerId) { showToast('Select a manager', 'error'); return; }

    const newStatus: DamageReportStatus = actionType === 'Approve' ? 'Approved' :
      actionType === 'Reject' ? 'Rejected' : 'Assessed';

    await DamageReports.update(actionModal.id, {
      managerApproval: {
        managerId,
        date: new Date().toISOString().split('T')[0],
        action: actionType,
        notes: approvalNotes,
      },
      status: newStatus,
    });

    showToast(
      actionType === 'Approve' ? 'Approved — ready for disposition' :
      actionType === 'Reject' ? 'Rejected — report closed' :
      'Sent back for more information'
    );
    setActionModal(null);
    reload();
  };

  const openAction = (r: DamageReport, type: 'Approve' | 'Reject' | 'Request Info') => {
    setActionModal(r);
    setActionType(type);
    setManagerId('');
    setApprovalNotes('');
  };

  return (
    <>
      <div className="page-header">
        <h1>Manager Approvals</h1>
        <p>Review damage assessments and approve repair, scrap, or retention actions</p>
      </div>

      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 'var(--space-xl)' }}>
        <div className="kpi-card" style={{ '--kpi-color': '#d97706', '--kpi-color-dim': 'rgba(217,119,6,0.1)' } as React.CSSProperties}>
          <div className="kpi-icon"><Clock size={22} /></div>
          <div className="kpi-value">{pendingReports.length}</div>
          <div className="kpi-label">Pending Approval</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#059669', '--kpi-color-dim': 'rgba(5,150,105,0.1)' } as React.CSSProperties}>
          <div className="kpi-icon"><CheckCircle size={22} /></div>
          <div className="kpi-value">{reports.filter(r => r.managerApproval?.action === 'Approve').length}</div>
          <div className="kpi-label">Approved</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#dc2626', '--kpi-color-dim': 'rgba(220,38,38,0.1)' } as React.CSSProperties}>
          <div className="kpi-icon"><XCircle size={22} /></div>
          <div className="kpi-value">{reports.filter(r => r.managerApproval?.action === 'Reject').length}</div>
          <div className="kpi-label">Rejected</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="filter-group" style={{ marginBottom: 'var(--space-lg)' }}>
        <button className={`filter-chip ${tab === 'pending' ? 'active' : ''}`} onClick={() => setTab('pending')}>
          Pending ({pendingReports.length})
        </button>
        <button className={`filter-chip ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>
          All Decisions ({pastDecisions.length})
        </button>
      </div>

      {displayReports.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <ShieldCheck size={48} />
            <h3>{tab === 'pending' ? 'No reports pending approval' : 'No decisions yet'}</h3>
            <p>Damage reports will appear here after assessment</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
          {displayReports.map(r => {
            const item = items.find(i => i.id === r.itemId);
            const job = jobs.find(j => j.id === r.jobId);
            const reporter = people.find(p => p.id === r.reportedBy);
            const assessor = people.find(p => p.id === r.assessedBy);
            const isPending = r.status === 'Pending Approval';
            const approver = r.managerApproval ? people.find(p => p.id === r.managerApproval!.managerId) : null;

            return (
              <div key={r.id} className="card" style={{ padding: 0 }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-lg)', padding: 'var(--space-lg)', borderBottom: '1px solid var(--color-border)' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: `${severityColor(r.severity)}12`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <AlertTriangle size={22} style={{ color: severityColor(r.severity) }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>{item?.name}</div>
                    <div className="text-sm text-muted">{job?.name} · Reported by {reporter?.name} · {r.reportDate}</div>
                  </div>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.78rem', fontWeight: 700, background: `${severityColor(r.severity)}12`, color: severityColor(r.severity) }}>
                    {r.severity}
                  </span>
                </div>

                {/* Body */}
                <div style={{ padding: 'var(--space-lg)' }}>
                  <div className="text-sm" style={{ marginBottom: 'var(--space-md)' }}>{r.description}</div>

                  {/* Assessment block */}
                  {assessor && (
                    <div style={{ padding: 'var(--space-md)', background: 'rgba(59,130,246,0.04)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-md)', border: '1px solid rgba(59,130,246,0.12)' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#3b82f6', marginBottom: 4 }}>
                        Assessment by {assessor.name} · {r.assessmentDate}
                      </div>
                      <div className="text-sm" style={{ marginBottom: 'var(--space-sm)' }}>{r.assessmentNotes}</div>
                      <div style={{ display: 'flex', gap: 'var(--space-xl)', fontSize: '0.85rem' }}>
                        <div><strong>Recommendation:</strong> <span style={{ fontWeight: 700, color: r.recommendation === 'Repair' ? '#3b82f6' : r.recommendation === 'Scrap' ? '#dc2626' : '#7c3aed' }}>
                          {r.recommendation === 'Repair' && <><Wrench size={13} /> </>}
                          {r.recommendation === 'Scrap' && <><Trash2 size={13} /> </>}
                          {r.recommendation === 'Retain for Parts' && <><Archive size={13} /> </>}
                          {r.recommendation}
                        </span></div>
                        {r.estimatedRepairCost && <div><strong>Est. Repair:</strong> <span className="cost-value">${r.estimatedRepairCost.toLocaleString()}</span></div>}
                        {r.scrapValue && <div><strong>Scrap Value:</strong> <span className="cost-value">${r.scrapValue.toLocaleString()}</span></div>}
                      </div>
                    </div>
                  )}

                  {/* Past decision */}
                  {r.managerApproval && approver && (
                    <div style={{ padding: 'var(--space-md)', background: r.managerApproval.action === 'Approve' ? 'rgba(5,150,105,0.04)' : r.managerApproval.action === 'Reject' ? 'rgba(220,38,38,0.04)' : 'rgba(217,119,6,0.04)', borderRadius: 'var(--radius-md)', border: `1px solid ${r.managerApproval.action === 'Approve' ? 'rgba(5,150,105,0.12)' : r.managerApproval.action === 'Reject' ? 'rgba(220,38,38,0.12)' : 'rgba(217,119,6,0.12)'}` }}>
                      <div style={{ fontWeight: 700, fontSize: '0.82rem', color: r.managerApproval.action === 'Approve' ? '#059669' : r.managerApproval.action === 'Reject' ? '#dc2626' : '#d97706', display: 'flex', alignItems: 'center', gap: 4 }}>
                        {r.managerApproval.action === 'Approve' ? <CheckCircle size={14} /> : r.managerApproval.action === 'Reject' ? <XCircle size={14} /> : <MessageSquare size={14} />}
                        {r.managerApproval.action === 'Approve' ? 'Approved' : r.managerApproval.action === 'Reject' ? 'Rejected' : 'More Info Requested'} by {approver.name} · {r.managerApproval.date}
                      </div>
                      <div className="text-sm" style={{ marginTop: 4 }}>{r.managerApproval.notes}</div>
                    </div>
                  )}

                  {/* Action buttons for pending */}
                  {isPending && (
                    <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-lg)', justifyContent: 'flex-end' }}>
                      <button className="btn btn-ghost" onClick={() => openAction(r, 'Request Info')}>
                        <MessageSquare size={16} /> Request Info
                      </button>
                      <button className="btn btn-secondary" style={{ color: '#dc2626', borderColor: '#dc2626' }} onClick={() => openAction(r, 'Reject')}>
                        <XCircle size={16} /> Reject
                      </button>
                      <button className="btn btn-primary" onClick={() => openAction(r, 'Approve')}>
                        <CheckCircle size={16} /> Approve
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Action Modal */}
      <Modal isOpen={!!actionModal} onClose={() => setActionModal(null)}
        title={actionType === 'Approve' ? 'Approve Action' : actionType === 'Reject' ? 'Reject Report' : 'Request More Information'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setActionModal(null)}>Cancel</button>
            <button className="btn btn-primary" style={actionType === 'Reject' ? { background: '#dc2626' } : actionType === 'Request Info' ? { background: '#d97706' } : {}} onClick={handleAction}>
              {actionType === 'Approve' ? <CheckCircle size={16} /> : actionType === 'Reject' ? <XCircle size={16} /> : <MessageSquare size={16} />}
              {actionType === 'Approve' ? 'Approve' : actionType === 'Reject' ? 'Reject' : 'Send Back'}
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Manager *</label>
          <select className="form-select" value={managerId} onChange={e => setManagerId(e.target.value)}>
            <option value="">Select manager…</option>
            {managers.map(m => <option key={m.id} value={m.id}>{m.name} ({m.role})</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Notes</label>
          <textarea className="form-textarea" rows={3} value={approvalNotes} onChange={e => setApprovalNotes(e.target.value)}
            placeholder={
              actionType === 'Approve' ? 'Approval notes — any conditions or instructions…' :
              actionType === 'Reject' ? 'Reason for rejection…' :
              'What additional information is needed…'
            } />
        </div>
      </Modal>
    </>
  );
}
