'use client';

import { useState, useEffect, useMemo } from 'react';
import { Search, Truck, RotateCcw, Clock, AlertTriangle, CheckCircle, CalendarClock, ArrowDownCircle, ArrowUpCircle, User, MapPin, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { Items, Jobs, IssuedEquipments, DailyToolLogs, People, SiteUnits } from '@/lib/store';
import type { Item, Job, IssuedEquipment, IssuedStatus, DailyToolLog, Person, SiteUnit } from '@/lib/types';

function badgeClass(status: string) {
  return 'badge badge-' + status.toLowerCase().replace(/\s+/g, '-');
}

export default function IssuedPage() {
  const { showToast } = useToast();
  const [issued, setIssued] = useState<IssuedEquipment[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [logs, setLogs] = useState<DailyToolLog[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [units, setUnits] = useState<SiteUnit[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [returnModal, setReturnModal] = useState<IssuedEquipment | null>(null);
  const [returnDate, setReturnDate] = useState('');
  const [logModal, setLogModal] = useState<IssuedEquipment | null>(null);

  useEffect(() => {
    IssuedEquipments.getAll().then(setIssued);
    Items.getAll().then(setItems);
    Jobs.getAll().then(setJobs);
    DailyToolLogs.getAll().then(setLogs);
    People.getAll().then(setPeople);
    SiteUnits.getAll().then(setUnits);
  }, []);

  const reload = () => {
    IssuedEquipments.getAll().then(setIssued);
  };

  const filtered = useMemo(() => {
    return issued.filter(iss => {
      const item = items.find(i => i.id === iss.itemId);
      const job = jobs.find(j => j.id === iss.jobId);
      const s = search.toLowerCase();
      const matchSearch = !search || item?.name.toLowerCase().includes(s) || job?.name.toLowerCase().includes(s) || job?.jobNumber.toLowerCase().includes(s);
      const matchStatus = statusFilter === 'All' || iss.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [issued, items, jobs, search, statusFilter]);

  const openReturn = (iss: IssuedEquipment) => {
    setReturnModal(iss);
    setReturnDate(new Date().toISOString().split('T')[0]);
  };

  const handleReturn = async () => {
    if (!returnModal || !returnDate) return;
    const actualDays = Math.ceil((new Date(returnDate).getTime() - new Date(returnModal.issuedDate).getTime()) / (1000 * 60 * 60 * 24));
    const actualCost = returnModal.dailyRate * returnModal.quantity * Math.max(actualDays, 1);

    await IssuedEquipments.update(returnModal.id, {
      actualReturnDate: returnDate,
      totalCost: actualCost,
      status: 'Returned',
    });
    showToast(`Equipment returned. Actual cost: $${actualCost.toLocaleString()}`);
    setReturnModal(null);
    reload();
  };

  // Summary stats
  const issuedCount = issued.filter(i => i.status === 'Issued').length;
  const returnedCount = issued.filter(i => i.status === 'Returned').length;
  const overdueCount = issued.filter(i => {
    if (i.status !== 'Issued') return false;
    return new Date(i.expectedReturnDate) < new Date();
  }).length;
  const totalActiveCost = issued.filter(i => i.status === 'Issued').reduce((s, i) => s + i.totalCost, 0);

  const STATUSES: IssuedStatus[] = ['Issued', 'Returned', 'Overdue'];

  return (
    <>
      <div className="page-header">
        <h1>Issued Equipment</h1>
        <p>Track all issued tools — mark returns and calculate actual costs</p>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card" style={{ '--kpi-color': '#f5a623', '--kpi-color-dim': 'rgba(245,166,35,0.15)' } as React.CSSProperties}>
          <div className="kpi-icon"><Truck size={22} /></div>
          <div className="kpi-value">{issuedCount}</div>
          <div className="kpi-label">Currently Issued</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#00d68f', '--kpi-color-dim': 'rgba(0,214,143,0.15)' } as React.CSSProperties}>
          <div className="kpi-icon"><CheckCircle size={22} /></div>
          <div className="kpi-value">{returnedCount}</div>
          <div className="kpi-label">Returned</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#ff4757', '--kpi-color-dim': 'rgba(255,71,87,0.15)' } as React.CSSProperties}>
          <div className="kpi-icon"><AlertTriangle size={22} /></div>
          <div className="kpi-value">{overdueCount}</div>
          <div className="kpi-label">Overdue</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#3b82f6', '--kpi-color-dim': 'rgba(59,130,246,0.15)' } as React.CSSProperties}>
          <div className="kpi-icon"><Clock size={22} /></div>
          <div className="kpi-value">${totalActiveCost.toLocaleString()}</div>
          <div className="kpi-label">Active Rental Value</div>
        </div>
      </div>

      <div className="search-filter-bar">
        <div className="search-input-wrapper">
          <Search size={18} />
          <input className="form-input" placeholder="Search by tool or job…" value={search} onChange={e => setSearch(e.target.value)} />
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
                <th>Qty</th>
                <th>Issued</th>
                <th>Expected Return</th>
                <th>Actual Return</th>
                <th>Daily Rate</th>
                <th>Total Cost</th>
                <th>Status</th>
                <th style={{ width: 80 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={10}>
                  <div className="empty-state">
                    <Truck size={40} />
                    <h3>No issued equipment</h3>
                  </div>
                </td></tr>
              ) : filtered.map(iss => {
                const item = items.find(i => i.id === iss.itemId);
                const job = jobs.find(j => j.id === iss.jobId);
                const isOverdue = iss.status === 'Issued' && new Date(iss.expectedReturnDate) < new Date();
                return (
                  <tr key={iss.id} style={isOverdue ? { background: 'rgba(255,71,87,0.05)' } : undefined}>
                    <td style={{ fontWeight: 600 }}>{item?.name || iss.itemId}</td>
                    <td>
                      <span className="text-sm">{job?.name || 'Unknown'}</span>
                      <br /><span className="text-xs text-muted">{job?.jobNumber}</span>
                    </td>
                    <td>{iss.quantity}</td>
                    <td className="text-sm">{iss.issuedDate}</td>
                    <td className="text-sm" style={isOverdue ? { color: '#ff4757', fontWeight: 600 } : undefined}>
                      {iss.expectedReturnDate}
                      {isOverdue && <AlertTriangle size={13} style={{ marginLeft: 4, verticalAlign: 'middle' }} />}
                    </td>
                    <td className="text-sm">{iss.actualReturnDate || '—'}</td>
                    <td className="cost-value">${iss.dailyRate}</td>
                    <td className="cost-value font-bold">${iss.totalCost.toLocaleString()}</td>
                    <td>
                      <span className={badgeClass(isOverdue && iss.status === 'Issued' ? 'overdue' : iss.status)}>
                        <span className="badge-dot"></span>
                        {isOverdue && iss.status === 'Issued' ? 'Overdue' : iss.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-sm">
                        {iss.status === 'Issued' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => openReturn(iss)}>
                            <RotateCcw size={14} /> Return
                          </button>
                        )}
                        <button className="btn btn-ghost btn-sm" onClick={() => setLogModal(iss)} title="View daily log">
                          <CalendarClock size={14} />
                        </button>
                        <Link href="/damage-reports" className="btn btn-ghost btn-sm" title="Report damage" style={{ color: '#dc2626' }}>
                          <ShieldAlert size={14} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Return Modal */}
      <Modal isOpen={!!returnModal} onClose={() => setReturnModal(null)} title="Mark Equipment as Returned"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setReturnModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleReturn}>
              <CheckCircle size={16} /> Confirm Return
            </button>
          </>
        }
      >
        {returnModal && (() => {
          const item = items.find(i => i.id === returnModal.itemId);
          const job = jobs.find(j => j.id === returnModal.jobId);
          const actualDays = returnDate ? Math.ceil((new Date(returnDate).getTime() - new Date(returnModal.issuedDate).getTime()) / (1000 * 60 * 60 * 24)) : 0;
          const newCost = returnModal.dailyRate * returnModal.quantity * Math.max(actualDays, 1);
          return (
            <>
              <div className="detail-grid mb-lg">
                <div className="detail-item">
                  <label>Equipment</label>
                  <div className="detail-value">{item?.name}</div>
                </div>
                <div className="detail-item">
                  <label>Job</label>
                  <div className="detail-value">{job?.name}</div>
                </div>
                <div className="detail-item">
                  <label>Quantity</label>
                  <div className="detail-value">{returnModal.quantity}</div>
                </div>
                <div className="detail-item">
                  <label>Issued Date</label>
                  <div className="detail-value">{returnModal.issuedDate}</div>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Return Date</label>
                <input type="date" className="form-input" value={returnDate} onChange={e => setReturnDate(e.target.value)} />
              </div>
              <div className="detail-grid mt-lg" style={{ padding: 'var(--space-md)', background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                <div className="detail-item">
                  <label>Actual Days</label>
                  <div className="detail-value">{actualDays} days</div>
                </div>
                <div className="detail-item">
                  <label>Rate × Qty × Days</label>
                  <div className="detail-value text-sm">${returnModal.dailyRate} × {returnModal.quantity} × {actualDays}</div>
                </div>
                <div className="detail-item">
                  <label>Recalculated Cost</label>
                  <div className="detail-value cost-value large">${newCost.toLocaleString()}</div>
                </div>
              </div>
            </>
          );
        })()}
      </Modal>

      {/* Daily Log Modal */}
      <Modal isOpen={!!logModal} onClose={() => setLogModal(null)} title="Daily Tool Log" large
        footer={<button className="btn btn-secondary" onClick={() => setLogModal(null)}>Close</button>}
      >
        {logModal && (() => {
          const item = items.find(i => i.id === logModal.itemId);
          const job = jobs.find(j => j.id === logModal.jobId);
          const toolLogs = logs.filter(l => l.issuedEquipmentId === logModal.id).sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
          return (
            <>
              <div className="detail-grid mb-lg">
                <div className="detail-item"><label>Equipment</label><div className="detail-value">{item?.name}</div></div>
                <div className="detail-item"><label>Job</label><div className="detail-value">{job?.name}</div></div>
              </div>
              {toolLogs.length === 0 ? (
                <div className="empty-state"><CalendarClock size={36} /><h3>No daily logs recorded</h3><p>Logs will appear here once checkout/return entries are made via the Daily Tool Log page</p></div>
              ) : (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead><tr><th>Date</th><th>Time</th><th>Action</th><th>Person</th><th>Location</th><th>Notes</th></tr></thead>
                    <tbody>
                      {toolLogs.map(log => {
                        const person = people.find(p => p.id === log.personId);
                        const unit = units.find(u => u.id === log.siteUnitId);
                        return (
                          <tr key={log.id}>
                            <td className="text-sm">{log.date}</td>
                            <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{log.time}</td>
                            <td>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.76rem', fontWeight: 600, background: log.action === 'Checkout' ? 'rgba(217,119,6,0.1)' : 'rgba(5,150,105,0.1)', color: log.action === 'Checkout' ? '#d97706' : '#059669' }}>
                                {log.action === 'Checkout' ? <ArrowDownCircle size={12} /> : <ArrowUpCircle size={12} />} {log.action}
                              </span>
                            </td>
                            <td><span className="flex items-center gap-sm"><User size={13} /> {person?.name || log.personId}</span></td>
                            <td>{unit ? <span className="flex items-center gap-sm"><MapPin size={13} style={{ color: '#7c3aed' }} /> {unit.name}</span> : '—'}</td>
                            <td className="text-sm text-muted">{log.notes || '—'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          );
        })()}
      </Modal>
    </>
  );
}
