'use client';

import { useState, useEffect, useMemo } from 'react';
import { Search, Plus, Edit2, Trash2, Users, Phone, Mail } from 'lucide-react';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { People } from '@/lib/store';
import type { Person, PersonRole, PersonStatus } from '@/lib/types';

function badgeClass(status: string) {
  return 'badge badge-' + status.toLowerCase().replace(/\s+/g, '-');
}

const ROLES: PersonRole[] = ['Bolting Technician', 'Supervisor', 'Engineer', 'Operator', 'Inspector'];
const DEPARTMENTS = ['Bolting Operations', 'Technical Services', 'Quality & Compliance', 'Warehouse'];
const STATUSES: PersonStatus[] = ['Active', 'On Leave', 'Inactive'];

export default function PeoplePage() {
  const { showToast } = useToast();
  const [people, setPeople] = useState<Person[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Person | null>(null);

  const [form, setForm] = useState({ name: '', role: 'Bolting Technician' as PersonRole, department: 'Bolting Operations', phone: '', email: '', status: 'Active' as PersonStatus });

  useEffect(() => { People.getAll().then(setPeople); }, []);
  const reload = () => { People.getAll().then(setPeople); };

  const filtered = useMemo(() => {
    return people.filter(p => {
      const s = search.toLowerCase();
      const matchSearch = !search || p.name.toLowerCase().includes(s) || p.email.toLowerCase().includes(s) || p.department.toLowerCase().includes(s);
      const matchRole = roleFilter === 'All' || p.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [people, search, roleFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', role: 'Bolting Technician', department: 'Bolting Operations', phone: '', email: '', status: 'Active' });
    setShowModal(true);
  };

  const openEdit = (p: Person) => {
    setEditing(p);
    setForm({ name: p.name, role: p.role, department: p.department, phone: p.phone, email: p.email, status: p.status });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name) { showToast('Name is required', 'error'); return; }
    if (editing) {
      await People.update(editing.id, form);
      showToast('Person updated');
    } else {
      await People.create(form);
      showToast('Person added');
    }
    setShowModal(false);
    reload();
  };

  const handleDelete = async (id: string) => {
    await People.delete(id);
    showToast('Person removed', 'info');
    reload();
  };

  const activeCount = people.filter(p => p.status === 'Active').length;
  const techCount = people.filter(p => p.role === 'Bolting Technician').length;

  return (
    <>
      <div className="page-header page-header-actions">
        <div>
          <h1>People</h1>
          <p>Manage crew — {activeCount} active, {techCount} technicians</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={18} /> Add Person
        </button>
      </div>

      <div className="search-filter-bar">
        <div className="search-input-wrapper">
          <Search size={18} />
          <input className="form-input" placeholder="Search by name, email, department…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="filter-group">
          <button className={`filter-chip ${roleFilter === 'All' ? 'active' : ''}`} onClick={() => setRoleFilter('All')}>All</button>
          {ROLES.map(r => (
            <button key={r} className={`filter-chip ${roleFilter === r ? 'active' : ''}`} onClick={() => setRoleFilter(r)}>{r}</button>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Department</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Status</th>
                <th style={{ width: 100 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7}>
                  <div className="empty-state"><Users size={40} /><h3>No people found</h3></div>
                </td></tr>
              ) : filtered.map(p => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td className="text-sm">{p.role}</td>
                  <td className="text-sm text-muted">{p.department}</td>
                  <td className="text-sm">
                    <span className="flex items-center gap-sm"><Phone size={13} /> {p.phone}</span>
                  </td>
                  <td className="text-sm">
                    <span className="flex items-center gap-sm"><Mail size={13} /> {p.email}</span>
                  </td>
                  <td>
                    <span className={badgeClass(p.status)}>
                      <span className="badge-dot"></span>{p.status}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-sm">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}><Edit2 size={14} /></button>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(p.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Person' : 'Add Person'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave}>{editing ? 'Save Changes' : 'Add Person'}</button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Full Name *</label>
          <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. John McAllister" />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Role</label>
            <select className="form-select" value={form.role} onChange={e => setForm({ ...form, role: e.target.value as PersonRole })}>
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Department</label>
            <select className="form-select" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+1-713-555-0000" />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="name@company.com" />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Status</label>
          <select className="form-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value as PersonStatus })}>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </Modal>
    </>
  );
}
