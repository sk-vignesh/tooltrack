'use client';

import { useState, useEffect, useMemo } from 'react';
import { Calendar, Clock, ArrowDownCircle, ArrowUpCircle, Plus, Search, User, MapPin, Wrench } from 'lucide-react';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { DailyToolLogs, IssuedEquipments, Items, Jobs, People, SiteUnits, SiteAreas, CustomerSites } from '@/lib/store';
import type { DailyToolLog, IssuedEquipment, Item, Job, Person, SiteUnit, LogAction } from '@/lib/types';

export default function DailyLogPage() {
  const { showToast } = useToast();
  const [logs, setLogs] = useState<DailyToolLog[]>([]);
  const [issued, setIssued] = useState<IssuedEquipment[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [units, setUnits] = useState<SiteUnit[]>([]);

  const [selectedDate, setSelectedDate] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const [form, setForm] = useState({
    issuedEquipmentId: '',
    personId: '',
    siteUnitId: '',
    action: 'Checkout' as LogAction,
    time: '',
    notes: '',
  });

  useEffect(() => {
    DailyToolLogs.getAll().then(allLogs => {
      setLogs(allLogs);
      if (allLogs.length > 0) {
        const dates = allLogs.map(l => l.date).sort();
        setSelectedDate(dates[dates.length - 1]);
      } else {
        setSelectedDate(new Date().toISOString().split('T')[0]);
      }
    });
    IssuedEquipments.getAll().then(setIssued);
    Items.getAll().then(setItems);
    Jobs.getAll().then(setJobs);
    People.getAll().then(setPeople);
    SiteUnits.getAll().then(setUnits);
  }, []);

  const reload = () => { DailyToolLogs.getAll().then(setLogs); };

  const dayLogs = useMemo(() => {
    return logs.filter(l => l.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time));
  }, [logs, selectedDate]);

  const activeIssued = issued.filter(i => i.status === 'Issued');

  const checkoutCount = dayLogs.filter(l => l.action === 'Checkout').length;
  const returnCount = dayLogs.filter(l => l.action === 'Return').length;

  const openAdd = (action: LogAction) => {
    const now = new Date();
    setForm({
      issuedEquipmentId: '',
      personId: '',
      siteUnitId: '',
      action,
      time: `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`,
      notes: '',
    });
    setShowAddModal(true);
  };

  const handleSave = async () => {
    if (!form.issuedEquipmentId || !form.personId || !form.time) {
      showToast('Please fill required fields', 'error');
      return;
    }
    const iss = issued.find(i => i.id === form.issuedEquipmentId);
    if (!iss) return;

    await DailyToolLogs.create({
      issuedEquipmentId: form.issuedEquipmentId,
      jobId: iss.jobId,
      itemId: iss.itemId,
      date: selectedDate,
      time: form.time,
      personId: form.personId,
      siteUnitId: form.siteUnitId || '',
      action: form.action,
      notes: form.notes,
    });
    showToast(`${form.action} logged successfully`);
    setShowAddModal(false);
    reload();
  };

  // Navigate dates
  const changeDate = (delta: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + delta);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  return (
    <>
      <div className="page-header page-header-actions">
        <div>
          <h1>Daily Tool Log</h1>
          <p>Track daily tool checkouts and returns by person and work location</p>
        </div>
        <div className="flex gap-sm">
          <button className="btn btn-secondary" onClick={() => openAdd('Return')}>
            <ArrowUpCircle size={18} /> Log Return
          </button>
          <button className="btn btn-primary" onClick={() => openAdd('Checkout')}>
            <ArrowDownCircle size={18} /> Log Checkout
          </button>
        </div>
      </div>

      {/* Date picker */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-lg)', marginBottom: 'var(--space-xl)' }}>
        <button className="btn btn-ghost" onClick={() => changeDate(-1)}>← Prev Day</button>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 'var(--space-md)', justifyContent: 'center' }}>
          <Calendar size={20} style={{ color: 'var(--color-accent)' }} />
          <input type="date" className="form-input" style={{ width: 'auto', textAlign: 'center', fontWeight: 600, fontSize: '1rem' }}
            value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
          <span className="text-sm text-muted">
            {new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>
        <button className="btn btn-ghost" onClick={() => changeDate(1)}>Next Day →</button>
      </div>

      {/* Summary */}
      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 'var(--space-xl)' }}>
        <div className="kpi-card" style={{ '--kpi-color': '#3b82f6', '--kpi-color-dim': 'rgba(59,130,246,0.1)' } as React.CSSProperties}>
          <div className="kpi-icon"><Clock size={22} /></div>
          <div className="kpi-value">{dayLogs.length}</div>
          <div className="kpi-label">Total Entries</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#d97706', '--kpi-color-dim': 'rgba(217,119,6,0.1)' } as React.CSSProperties}>
          <div className="kpi-icon"><ArrowDownCircle size={22} /></div>
          <div className="kpi-value">{checkoutCount}</div>
          <div className="kpi-label">Checkouts</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#059669', '--kpi-color-dim': 'rgba(5,150,105,0.1)' } as React.CSSProperties}>
          <div className="kpi-icon"><ArrowUpCircle size={22} /></div>
          <div className="kpi-value">{returnCount}</div>
          <div className="kpi-label">Returns</div>
        </div>
      </div>

      {/* Timeline */}
      {dayLogs.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Calendar size={48} />
            <h3>No entries for this date</h3>
            <p>Use &ldquo;Log Checkout&rdquo; or &ldquo;Log Return&rdquo; to record tool movements</p>
          </div>
        </div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 70 }}>Time</th>
                  <th style={{ width: 90 }}>Action</th>
                  <th>Tool</th>
                  <th>Person</th>
                  <th>Work Location</th>
                  <th>Job</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {dayLogs.map(log => {
                  const item = items.find(i => i.id === log.itemId);
                  const person = people.find(p => p.id === log.personId);
                  const unit = units.find(u => u.id === log.siteUnitId);
                  const job = jobs.find(j => j.id === log.jobId);

                  return (
                    <tr key={log.id}>
                      <td>
                        <span style={{
                          fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.88rem',
                          color: 'var(--color-text)',
                        }}>
                          {log.time}
                        </span>
                      </td>
                      <td>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 4,
                          padding: '4px 10px', borderRadius: 'var(--radius-full)',
                          fontSize: '0.78rem', fontWeight: 600,
                          background: log.action === 'Checkout' ? 'rgba(217,119,6,0.1)' : 'rgba(5,150,105,0.1)',
                          color: log.action === 'Checkout' ? '#d97706' : '#059669',
                        }}>
                          {log.action === 'Checkout' ? <ArrowDownCircle size={13} /> : <ArrowUpCircle size={13} />}
                          {log.action}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{item?.name || log.itemId}</td>
                      <td>
                        <div className="flex items-center gap-sm">
                          <User size={14} style={{ color: 'var(--color-text-muted)' }} />
                          <span>{person?.name || log.personId}</span>
                        </div>
                        <div className="text-xs text-muted">{person?.role}</div>
                      </td>
                      <td>
                        {unit ? (
                          <div className="flex items-center gap-sm">
                            <MapPin size={14} style={{ color: '#7c3aed' }} />
                            <span className="text-sm">{unit.name}</span>
                          </div>
                        ) : <span className="text-muted">—</span>}
                      </td>
                      <td className="text-sm">{job?.name || '—'}</td>
                      <td className="text-sm text-muted" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {log.notes || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Log Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)}
        title={`Log Tool ${form.action}`}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave}>
              {form.action === 'Checkout' ? <ArrowDownCircle size={16} /> : <ArrowUpCircle size={16} />}
              Log {form.action}
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Issued Equipment *</label>
          <select className="form-select" value={form.issuedEquipmentId}
            onChange={e => setForm({ ...form, issuedEquipmentId: e.target.value })}
          >
            <option value="">Select tool…</option>
            {activeIssued.map(iss => {
              const item = items.find(i => i.id === iss.itemId);
              const job = jobs.find(j => j.id === iss.jobId);
              return (
                <option key={iss.id} value={iss.id}>
                  {item?.name} — {job?.name} (qty: {iss.quantity})
                </option>
              );
            })}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Person *</label>
            <select className="form-select" value={form.personId}
              onChange={e => setForm({ ...form, personId: e.target.value })}
            >
              <option value="">Select person…</option>
              {people.filter(p => p.status === 'Active').map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.role})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Time *</label>
            <input type="time" className="form-input" value={form.time}
              onChange={e => setForm({ ...form, time: e.target.value })} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Work Location (Unit)</label>
          <select className="form-select" value={form.siteUnitId}
            onChange={e => setForm({ ...form, siteUnitId: e.target.value })}
          >
            <option value="">Select unit…</option>
            {units.map(u => (
              <option key={u.id} value={u.id}>{u.name} ({u.type})</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Notes</label>
          <textarea className="form-textarea" value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })}
            placeholder="e.g. Working on CDU-1 atmospheric column flanges…" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Action</label>
            <div className="filter-group">
              <button className={`filter-chip ${form.action === 'Checkout' ? 'active' : ''}`}
                onClick={() => setForm({ ...form, action: 'Checkout' })}>
                <ArrowDownCircle size={14} /> Checkout
              </button>
              <button className={`filter-chip ${form.action === 'Return' ? 'active' : ''}`}
                onClick={() => setForm({ ...form, action: 'Return' })}>
                <ArrowUpCircle size={14} /> Return
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
