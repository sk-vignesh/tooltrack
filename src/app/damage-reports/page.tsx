'use client';

import { useState, useEffect, useMemo } from 'react';
import { Search, AlertTriangle, Wrench, Trash2, Archive, Plus, Eye, CheckCircle, Clock, ShieldAlert, Send } from 'lucide-react';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { DamageReports, Items, Jobs, People, IssuedEquipments } from '@/lib/store';
import type { DamageReport, Item, Job, Person, IssuedEquipment, DamageSeverity, DamageRecommendation, DamageReportStatus } from '@/lib/types';

function severityColor(s: DamageSeverity) {
  return s === 'Critical' ? '#dc2626' : s === 'Major' ? '#d97706' : '#3b82f6';
}
function statusBadge(s: DamageReportStatus) {
  const map: Record<string, string> = {
    'Reported': 'badge-pending', 'Assessed': 'badge-active', 'Pending Approval': 'badge-on-hold',
    'Approved': 'badge-active', 'Rejected': 'badge-overdue', 'In Repair': 'badge-issued',
    'Repair Complete': 'badge-completed', 'Scrapped': 'badge-overdue', 'Retained': 'badge-on-hold',
  };
  return `badge ${map[s] || 'badge-pending'}`;
}

const STATUSES: DamageReportStatus[] = ['Reported', 'Assessed', 'Pending Approval', 'Approved', 'In Repair', 'Repair Complete', 'Scrapped', 'Retained'];

export default function DamageReportsPage() {
  const { showToast } = useToast();
  const [reports, setReports] = useState<DamageReport[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [issued, setIssued] = useState<IssuedEquipment[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [showReport, setShowReport] = useState(false);
  const [showDetail, setShowDetail] = useState<DamageReport | null>(null);
  const [showAssess, setShowAssess] = useState<DamageReport | null>(null);
  const [showRepairOrder, setShowRepairOrder] = useState<DamageReport | null>(null);

  const [reportForm, setReportForm] = useState({ issuedEquipmentId: '', description: '', severity: 'Major' as DamageSeverity, reportedBy: '' });
  const [assessForm, setAssessForm] = useState({ recommendation: 'Repair' as DamageRecommendation, assessedBy: '', assessmentNotes: '', estimatedRepairCost: 0, scrapValue: 0 });
  const [repairForm, setRepairForm] = useState({ shop: '', expectedDate: '' });

  useEffect(() => {
    DamageReports.getAll().then(setReports);
    Items.getAll().then(setItems);
    Jobs.getAll().then(setJobs);
    People.getAll().then(setPeople);
    IssuedEquipments.getAll().then(setIssued);
  }, []);
  const reload = () => { DamageReports.getAll().then(setReports); };

  const filtered = useMemo(() => {
    return reports.filter(r => {
      const item = items.find(i => i.id === r.itemId);
      const s = search.toLowerCase();
      const matchSearch = !search || item?.name.toLowerCase().includes(s) || r.description.toLowerCase().includes(s);
      const matchStatus = statusFilter === 'All' || r.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [reports, items, search, statusFilter]);

  // KPIs
  const reportedCount = reports.filter(r => ['Reported', 'Assessed'].includes(r.status)).length;
  const inRepairCount = reports.filter(r => r.status === 'In Repair').length;
  const pendingApproval = reports.filter(r => r.status === 'Pending Approval').length;
  const disposedCount = reports.filter(r => ['Scrapped', 'Retained', 'Repair Complete'].includes(r.status)).length;

  const handleCreateReport = async () => {
    if (!reportForm.issuedEquipmentId || !reportForm.description || !reportForm.reportedBy) {
      showToast('Fill all required fields', 'error'); return;
    }
    const iss = issued.find(i => i.id === reportForm.issuedEquipmentId);
    if (!iss) return;
    await DamageReports.create({
      issuedEquipmentId: reportForm.issuedEquipmentId,
      itemId: iss.itemId,
      jobId: iss.jobId,
      reportedBy: reportForm.reportedBy,
      reportDate: new Date().toISOString().split('T')[0],
      description: reportForm.description,
      severity: reportForm.severity,
      recommendation: 'Pending',
      status: 'Reported',
    } as Omit<DamageReport, 'id' | 'createdAt'>);
    showToast('Damage report created');
    setShowReport(false);
    reload();
  };

  const handleAssess = async () => {
    if (!showAssess || !assessForm.assessedBy) return;
    await DamageReports.update(showAssess.id, {
      recommendation: assessForm.recommendation,
      assessedBy: assessForm.assessedBy,
      assessmentDate: new Date().toISOString().split('T')[0],
      assessmentNotes: assessForm.assessmentNotes,
      estimatedRepairCost: assessForm.estimatedRepairCost || undefined,
      scrapValue: assessForm.scrapValue || undefined,
      status: 'Pending Approval',
    });
    showToast('Assessment complete — sent for manager approval');
    setShowAssess(null);
    reload();
  };

  const handleSendToRepair = async () => {
    if (!showRepairOrder || !repairForm.shop) return;
    await DamageReports.update(showRepairOrder.id, {
      repairOrder: {
        shop: repairForm.shop,
        sentDate: new Date().toISOString().split('T')[0],
        expectedDate: repairForm.expectedDate,
      },
      status: 'In Repair',
    });
    showToast('Sent to repair shop');
    setShowRepairOrder(null);
    reload();
  };

  const handleCompleteRepair = async (r: DamageReport) => {
    await DamageReports.update(r.id, {
      repairOrder: { ...r.repairOrder!, completedDate: new Date().toISOString().split('T')[0] },
      status: 'Repair Complete',
    });
    showToast('Repair marked complete');
    reload();
  };

  const handleDispose = async (r: DamageReport, disposition: 'Scrapped' | 'Retained') => {
    await DamageReports.update(r.id, { status: disposition });
    showToast(`Equipment marked as ${disposition.toLowerCase()}`);
    reload();
  };

  return (
    <>
      <div className="page-header page-header-actions">
        <div>
          <h1>Damage Reports</h1>
          <p>Report, assess, and track damaged equipment through repair or disposal</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setReportForm({ issuedEquipmentId: '', description: '', severity: 'Major', reportedBy: '' }); setShowReport(true); }}>
          <Plus size={18} /> New Damage Report
        </button>
      </div>

      <div className="kpi-grid" style={{ marginBottom: 'var(--space-xl)' }}>
        <div className="kpi-card" style={{ '--kpi-color': '#d97706', '--kpi-color-dim': 'rgba(217,119,6,0.1)' } as React.CSSProperties}>
          <div className="kpi-icon"><AlertTriangle size={22} /></div>
          <div className="kpi-value">{reportedCount}</div>
          <div className="kpi-label">Needs Assessment</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#7c3aed', '--kpi-color-dim': 'rgba(124,58,237,0.1)' } as React.CSSProperties}>
          <div className="kpi-icon"><Clock size={22} /></div>
          <div className="kpi-value">{pendingApproval}</div>
          <div className="kpi-label">Pending Approval</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#3b82f6', '--kpi-color-dim': 'rgba(59,130,246,0.1)' } as React.CSSProperties}>
          <div className="kpi-icon"><Wrench size={22} /></div>
          <div className="kpi-value">{inRepairCount}</div>
          <div className="kpi-label">In Repair</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#059669', '--kpi-color-dim': 'rgba(5,150,105,0.1)' } as React.CSSProperties}>
          <div className="kpi-icon"><CheckCircle size={22} /></div>
          <div className="kpi-value">{disposedCount}</div>
          <div className="kpi-label">Resolved</div>
        </div>
      </div>

      <div className="search-filter-bar">
        <div className="search-input-wrapper">
          <Search size={18} />
          <input className="form-input" placeholder="Search by equipment or description…" value={search} onChange={e => setSearch(e.target.value)} />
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
                <th>Equipment</th>
                <th>Job</th>
                <th>Reported</th>
                <th>Severity</th>
                <th>Recommendation</th>
                <th>Est. Cost</th>
                <th>Status</th>
                <th style={{ width: 180 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8}><div className="empty-state"><ShieldAlert size={40} /><h3>No damage reports</h3></div></td></tr>
              ) : filtered.map(r => {
                const item = items.find(i => i.id === r.itemId);
                const job = jobs.find(j => j.id === r.jobId);
                return (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{item?.name || r.itemId}</td>
                    <td className="text-sm">{job?.name || '—'}</td>
                    <td className="text-sm">{r.reportDate}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.76rem', fontWeight: 700, background: `${severityColor(r.severity)}15`, color: severityColor(r.severity) }}>
                        <AlertTriangle size={12} /> {r.severity}
                      </span>
                    </td>
                    <td className="text-sm" style={{ fontWeight: 600 }}>{r.recommendation}</td>
                    <td className="cost-value">{r.estimatedRepairCost ? `$${r.estimatedRepairCost.toLocaleString()}` : '—'}</td>
                    <td><span className={statusBadge(r.status)}><span className="badge-dot"></span>{r.status}</span></td>
                    <td>
                      <div className="flex gap-sm" style={{ flexWrap: 'wrap' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setShowDetail(r)}><Eye size={14} /></button>
                        {r.status === 'Reported' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => {
                            setAssessForm({ recommendation: 'Repair', assessedBy: '', assessmentNotes: '', estimatedRepairCost: 0, scrapValue: 0 });
                            setShowAssess(r);
                          }}>Assess</button>
                        )}
                        {r.status === 'Approved' && r.recommendation === 'Repair' && (
                          <button className="btn btn-primary btn-sm" onClick={() => { setRepairForm({ shop: '', expectedDate: '' }); setShowRepairOrder(r); }}>
                            <Send size={13} /> To Shop
                          </button>
                        )}
                        {r.status === 'In Repair' && (
                          <button className="btn btn-primary btn-sm" onClick={() => handleCompleteRepair(r)}>
                            <CheckCircle size={13} /> Complete
                          </button>
                        )}
                        {r.status === 'Approved' && r.recommendation === 'Scrap' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => handleDispose(r, 'Scrapped')}>
                            <Trash2 size={13} /> Scrap
                          </button>
                        )}
                        {r.status === 'Approved' && r.recommendation === 'Retain for Parts' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => handleDispose(r, 'Retained')}>
                            <Archive size={13} /> Retain
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      <Modal isOpen={!!showDetail} onClose={() => setShowDetail(null)} title="Damage Report Details" large
        footer={<button className="btn btn-secondary" onClick={() => setShowDetail(null)}>Close</button>}>
        {showDetail && (() => {
          const item = items.find(i => i.id === showDetail.itemId);
          const job = jobs.find(j => j.id === showDetail.jobId);
          const reporter = people.find(p => p.id === showDetail.reportedBy);
          const assessor = people.find(p => p.id === showDetail.assessedBy);
          const manager = showDetail.managerApproval ? people.find(p => p.id === showDetail.managerApproval!.managerId) : null;
          return (
            <>
              <div className="detail-grid mb-lg">
                <div className="detail-item"><label>Equipment</label><div className="detail-value">{item?.name}</div></div>
                <div className="detail-item"><label>Job</label><div className="detail-value">{job?.name}</div></div>
                <div className="detail-item"><label>Reported By</label><div className="detail-value">{reporter?.name}</div></div>
                <div className="detail-item"><label>Report Date</label><div className="detail-value">{showDetail.reportDate}</div></div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <div style={{ padding: 'var(--space-md)', background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem' }}>{showDetail.description}</div>
              </div>
              <div className="detail-grid mb-lg">
                <div className="detail-item"><label>Severity</label><div className="detail-value" style={{ color: severityColor(showDetail.severity), fontWeight: 700 }}>{showDetail.severity}</div></div>
                <div className="detail-item"><label>Recommendation</label><div className="detail-value" style={{ fontWeight: 700 }}>{showDetail.recommendation}</div></div>
                <div className="detail-item"><label>Status</label><div className="detail-value"><span className={statusBadge(showDetail.status)}><span className="badge-dot"></span>{showDetail.status}</span></div></div>
              </div>
              {assessor && (
                <div style={{ padding: 'var(--space-md)', background: 'rgba(59,130,246,0.04)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-md)', border: '1px solid rgba(59,130,246,0.15)' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#3b82f6', marginBottom: 4 }}>Assessment by {assessor.name} — {showDetail.assessmentDate}</div>
                  <div className="text-sm">{showDetail.assessmentNotes}</div>
                  <div className="detail-grid" style={{ marginTop: 'var(--space-sm)' }}>
                    {showDetail.estimatedRepairCost && <div className="detail-item"><label>Repair Cost Est.</label><div className="detail-value cost-value">${showDetail.estimatedRepairCost.toLocaleString()}</div></div>}
                    {showDetail.scrapValue && <div className="detail-item"><label>Scrap Value</label><div className="detail-value cost-value">${showDetail.scrapValue.toLocaleString()}</div></div>}
                  </div>
                </div>
              )}
              {manager && showDetail.managerApproval && (
                <div style={{ padding: 'var(--space-md)', background: showDetail.managerApproval.action === 'Approve' ? 'rgba(5,150,105,0.04)' : 'rgba(220,38,38,0.04)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-md)', border: `1px solid ${showDetail.managerApproval.action === 'Approve' ? 'rgba(5,150,105,0.15)' : 'rgba(220,38,38,0.15)'}` }}>
                  <div style={{ fontWeight: 700, fontSize: '0.82rem', color: showDetail.managerApproval.action === 'Approve' ? '#059669' : '#dc2626', marginBottom: 4 }}>
                    Manager {showDetail.managerApproval.action} — {manager.name} — {showDetail.managerApproval.date}
                  </div>
                  <div className="text-sm">{showDetail.managerApproval.notes}</div>
                </div>
              )}
              {showDetail.repairOrder && (
                <div style={{ padding: 'var(--space-md)', background: 'rgba(124,58,237,0.04)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(124,58,237,0.15)' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#7c3aed', marginBottom: 4 }}>Repair Order</div>
                  <div className="detail-grid">
                    <div className="detail-item"><label>Shop</label><div className="detail-value">{showDetail.repairOrder.shop}</div></div>
                    <div className="detail-item"><label>Sent</label><div className="detail-value">{showDetail.repairOrder.sentDate}</div></div>
                    <div className="detail-item"><label>Expected</label><div className="detail-value">{showDetail.repairOrder.expectedDate}</div></div>
                    {showDetail.repairOrder.completedDate && <div className="detail-item"><label>Completed</label><div className="detail-value">{showDetail.repairOrder.completedDate}</div></div>}
                  </div>
                </div>
              )}
            </>
          );
        })()}
      </Modal>

      {/* New Damage Report Modal */}
      <Modal isOpen={showReport} onClose={() => setShowReport(false)} title="Report Damaged Equipment"
        footer={<><button className="btn btn-secondary" onClick={() => setShowReport(false)}>Cancel</button><button className="btn btn-primary" onClick={handleCreateReport}><AlertTriangle size={16} /> Submit Report</button></>}>
        <div className="form-group">
          <label className="form-label">Issued Equipment *</label>
          <select className="form-select" value={reportForm.issuedEquipmentId} onChange={e => setReportForm({ ...reportForm, issuedEquipmentId: e.target.value })}>
            <option value="">Select equipment…</option>
            {issued.map(iss => {
              const item = items.find(i => i.id === iss.itemId);
              const job = jobs.find(j => j.id === iss.jobId);
              return <option key={iss.id} value={iss.id}>{item?.name} — {job?.name}</option>;
            })}
          </select>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Reported By *</label>
            <select className="form-select" value={reportForm.reportedBy} onChange={e => setReportForm({ ...reportForm, reportedBy: e.target.value })}>
              <option value="">Select person…</option>
              {people.filter(p => p.status === 'Active').map(p => <option key={p.id} value={p.id}>{p.name} ({p.role})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Severity</label>
            <select className="form-select" value={reportForm.severity} onChange={e => setReportForm({ ...reportForm, severity: e.target.value as DamageSeverity })}>
              <option value="Minor">Minor</option>
              <option value="Major">Major</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Damage Description *</label>
          <textarea className="form-textarea" rows={4} value={reportForm.description} onChange={e => setReportForm({ ...reportForm, description: e.target.value })}
            placeholder="Describe the damage, how it occurred, when it was noticed…" />
        </div>
      </Modal>

      {/* Assessment Modal */}
      <Modal isOpen={!!showAssess} onClose={() => setShowAssess(null)} title="Assess Damage"
        footer={<><button className="btn btn-secondary" onClick={() => setShowAssess(null)}>Cancel</button><button className="btn btn-primary" onClick={handleAssess}>Submit Assessment</button></>}>
        {showAssess && (
          <>
            <div style={{ padding: 'var(--space-md)', background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-lg)', fontSize: '0.88rem' }}>
              <strong>{items.find(i => i.id === showAssess.itemId)?.name}</strong><br />
              <span className="text-muted">{showAssess.description}</span>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Assessed By *</label>
                <select className="form-select" value={assessForm.assessedBy} onChange={e => setAssessForm({ ...assessForm, assessedBy: e.target.value })}>
                  <option value="">Select…</option>
                  {people.filter(p => ['Engineer', 'Supervisor', 'Inspector'].includes(p.role) && p.status === 'Active').map(p => <option key={p.id} value={p.id}>{p.name} ({p.role})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Recommendation</label>
                <select className="form-select" value={assessForm.recommendation} onChange={e => setAssessForm({ ...assessForm, recommendation: e.target.value as DamageRecommendation })}>
                  <option value="Repair">Repair — Send to mechanic shop</option>
                  <option value="Scrap">Scrap — Sell as scrap</option>
                  <option value="Retain for Parts">Retain for Parts — Keep for spares</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Estimated Repair Cost ($)</label>
                <input type="number" className="form-input" value={assessForm.estimatedRepairCost || ''} onChange={e => setAssessForm({ ...assessForm, estimatedRepairCost: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label className="form-label">Scrap Value ($)</label>
                <input type="number" className="form-input" value={assessForm.scrapValue || ''} onChange={e => setAssessForm({ ...assessForm, scrapValue: Number(e.target.value) })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Assessment Notes</label>
              <textarea className="form-textarea" rows={3} value={assessForm.assessmentNotes} onChange={e => setAssessForm({ ...assessForm, assessmentNotes: e.target.value })}
                placeholder="Detail the damage extent, repair feasibility, salvageable parts…" />
            </div>
          </>
        )}
      </Modal>

      {/* Repair Order Modal */}
      <Modal isOpen={!!showRepairOrder} onClose={() => setShowRepairOrder(null)} title="Send to Repair Shop"
        footer={<><button className="btn btn-secondary" onClick={() => setShowRepairOrder(null)}>Cancel</button><button className="btn btn-primary" onClick={handleSendToRepair}><Send size={16} /> Send to Shop</button></>}>
        <div className="form-group">
          <label className="form-label">Mechanic Shop *</label>
          <input className="form-input" value={repairForm.shop} onChange={e => setRepairForm({ ...repairForm, shop: e.target.value })}
            placeholder="e.g. Gulf Coast Hydraulics, Houston TX" />
        </div>
        <div className="form-group">
          <label className="form-label">Expected Completion</label>
          <input type="date" className="form-input" value={repairForm.expectedDate} onChange={e => setRepairForm({ ...repairForm, expectedDate: e.target.value })} />
        </div>
      </Modal>
    </>
  );
}
