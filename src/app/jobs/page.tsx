'use client';

import { useState, useEffect, useMemo } from 'react';
import { Search, Plus, Edit2, Trash2, Briefcase, MapPin, Calendar, Eye } from 'lucide-react';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { Jobs, IssuedEquipments, Items } from '@/lib/store';
import type { Job, JobStatus, IssuedEquipment, Item } from '@/lib/types';

const STATUSES: JobStatus[] = ['Upcoming', 'Active', 'Completed', 'On Hold'];

function badgeClass(status: string) {
  return 'badge badge-' + status.toLowerCase().replace(/\s+/g, '-');
}

export default function JobsPage() {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [issued, setIssued] = useState<IssuedEquipment[]>([]);
  const [allItems, setAllItems] = useState<Item[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailJob, setDetailJob] = useState<Job | null>(null);
  const [editing, setEditing] = useState<Job | null>(null);
  const [form, setForm] = useState({
    name: '', jobNumber: '', client: '', location: '',
    startDate: '', endDate: '', status: 'Upcoming' as JobStatus, description: '',
  });

  useEffect(() => {
    Jobs.getAll().then(setJobs);
    IssuedEquipments.getAll().then(setIssued);
    Items.getAll().then(setAllItems);
  }, []);

  const reload = () => { Jobs.getAll().then(setJobs); IssuedEquipments.getAll().then(setIssued); };

  const jobCosts = useMemo(() => {
    const map: Record<string, number> = {};
    issued.forEach(i => { map[i.jobId] = (map[i.jobId] || 0) + i.totalCost; });
    return map;
  }, [issued]);

  const filtered = useMemo(() => {
    return jobs.filter(j => {
      const s = search.toLowerCase();
      const matchSearch = !search || j.name.toLowerCase().includes(s) || j.client.toLowerCase().includes(s) || j.jobNumber.toLowerCase().includes(s) || j.location.toLowerCase().includes(s);
      const matchStatus = statusFilter === 'All' || j.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [jobs, search, statusFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', jobNumber: '', client: '', location: '', startDate: '', endDate: '', status: 'Upcoming', description: '' });
    setModalOpen(true);
  };

  const openEdit = (job: Job) => {
    setEditing(job);
    setForm({ name: job.name, jobNumber: job.jobNumber, client: job.client, location: job.location, startDate: job.startDate, endDate: job.endDate, status: job.status, description: job.description });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.jobNumber || !form.client) { showToast('Name, Job Number, and Client are required', 'error'); return; }
    if (editing) {
      await Jobs.update(editing.id, form);
      showToast('Job updated successfully');
    } else {
      await Jobs.create(form);
      showToast('Job created successfully');
    }
    reload();
    setModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this job?')) { await Jobs.delete(id); showToast('Job deleted', 'info'); reload(); }
  };

  // Detail view data
  const detailIssued = useMemo(() => {
    if (!detailJob) return [];
    return issued.filter(i => i.jobId === detailJob.id);
  }, [detailJob, issued]);



  return (
    <>
      <div className="page-header page-header-actions">
        <div>
          <h1>Jobs</h1>
          <p>Manage maintenance and engineering jobs — {jobs.length} total</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={18} /> New Job
        </button>
      </div>

      <div className="search-filter-bar">
        <div className="search-input-wrapper">
          <Search size={18} />
          <input className="form-input" placeholder="Search jobs…" value={search} onChange={e => setSearch(e.target.value)} />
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
                <th>Job #</th>
                <th>Name</th>
                <th>Client</th>
                <th>Location</th>
                <th>Dates</th>
                <th>Tool Cost</th>
                <th>Status</th>
                <th style={{ width: 120 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8}>
                  <div className="empty-state">
                    <Briefcase size={40} />
                    <h3>No jobs found</h3>
                  </div>
                </td></tr>
              ) : filtered.map(job => (
                <tr key={job.id}>
                  <td><code className="font-mono text-sm">{job.jobNumber}</code></td>
                  <td style={{ fontWeight: 600 }}>{job.name}</td>
                  <td>{job.client}</td>
                  <td>
                    <span className="text-sm text-muted flex items-center gap-sm">
                      <MapPin size={13} /> {job.location.length > 30 ? job.location.slice(0, 30) + '…' : job.location}
                    </span>
                  </td>
                  <td>
                    <span className="text-sm text-muted">
                      {job.startDate} → {job.endDate}
                    </span>
                  </td>
                  <td>
                    <span className="cost-value">
                      ${(jobCosts[job.id] || 0).toLocaleString()}
                    </span>
                  </td>
                  <td>
                    <span className={badgeClass(job.status)}>
                      <span className="badge-dot"></span>
                      {job.status}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-sm">
                      <button className="btn btn-ghost btn-icon btn-sm" title="View Details" onClick={() => setDetailJob(job)}>
                        <Eye size={15} />
                      </button>
                      <button className="btn btn-ghost btn-icon btn-sm" title="Edit" onClick={() => openEdit(job)}>
                        <Edit2 size={15} />
                      </button>
                      <button className="btn btn-ghost btn-icon btn-sm" title="Delete" onClick={() => handleDelete(job.id)} style={{ color: '#ff4757' }}>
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

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Job' : 'Create New Job'}
        footer={<>
          <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>{editing ? 'Update' : 'Create Job'}</button>
        </>}
      >
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Job Name *</label>
            <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Offshore Platform Turnaround" />
          </div>
          <div className="form-group">
            <label className="form-label">Job Number *</label>
            <input className="form-input" value={form.jobNumber} onChange={e => setForm({ ...form, jobNumber: e.target.value })} placeholder="e.g. JOB-2024-001" />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Client *</label>
            <input className="form-input" value={form.client} onChange={e => setForm({ ...form, client: e.target.value })} placeholder="e.g. BP Exploration" />
          </div>
          <div className="form-group">
            <label className="form-label">Location</label>
            <input className="form-input" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="e.g. Gulf of Mexico" />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Start Date</label>
            <input className="form-input" type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">End Date</label>
            <input className="form-input" type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value as JobStatus })}>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-textarea" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Scope of work, key details…" />
        </div>
      </Modal>

      {/* Job Detail Modal */}
      <Modal isOpen={!!detailJob} onClose={() => setDetailJob(null)} title={detailJob?.name || 'Job Details'} large
        footer={<button className="btn btn-secondary" onClick={() => setDetailJob(null)}>Close</button>}
      >
        {detailJob && (
          <>
            <div className="detail-grid mb-lg">
              <div className="detail-item">
                <label>Job Number</label>
                <div className="detail-value"><code className="font-mono">{detailJob.jobNumber}</code></div>
              </div>
              <div className="detail-item">
                <label>Client</label>
                <div className="detail-value">{detailJob.client}</div>
              </div>
              <div className="detail-item">
                <label>Location</label>
                <div className="detail-value">{detailJob.location}</div>
              </div>
              <div className="detail-item">
                <label>Status</label>
                <div className="detail-value">
                  <span className={badgeClass(detailJob.status)}>
                    <span className="badge-dot"></span>{detailJob.status}
                  </span>
                </div>
              </div>
              <div className="detail-item">
                <label>Duration</label>
                <div className="detail-value">{detailJob.startDate} → {detailJob.endDate}</div>
              </div>
              <div className="detail-item">
                <label>Total Tool Cost</label>
                <div className="detail-value cost-value large">${(jobCosts[detailJob.id] || 0).toLocaleString()}</div>
              </div>
            </div>
            {detailJob.description && (
              <div className="mb-lg">
                <label className="form-label">Description</label>
                <p className="text-muted" style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>{detailJob.description}</p>
              </div>
            )}
            {detailIssued.length > 0 && (
              <>
                <label className="form-label mt-lg">Issued Equipment</label>
                <div className="table-wrapper" style={{ marginTop: 8 }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Equipment</th>
                        <th>Qty</th>
                        <th>Daily Rate</th>
                        <th>Duration</th>
                        <th>Total Cost</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailIssued.map(iss => {
                        const item = allItems.find(i => i.id === iss.itemId);
                        const days = Math.ceil((new Date(iss.expectedReturnDate).getTime() - new Date(iss.issuedDate).getTime()) / (1000 * 60 * 60 * 24));
                        return (
                          <tr key={iss.id}>
                            <td style={{ fontWeight: 500 }}>{item?.name || iss.itemId}</td>
                            <td>{iss.quantity}</td>
                            <td className="cost-value">${iss.dailyRate}</td>
                            <td>{days} days</td>
                            <td className="cost-value">${iss.totalCost.toLocaleString()}</td>
                            <td>
                              <span className={badgeClass(iss.status)}>
                                <span className="badge-dot"></span>{iss.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}
      </Modal>
    </>
  );
}
