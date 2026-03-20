'use client';

import { useState, useEffect, useMemo } from 'react';
import { ChevronDown, ChevronRight, Building2, Layers, Box, Wrench, Plus, Edit2, Trash2, MapPin, Settings2 } from 'lucide-react';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { CustomerSites, SiteAreas, SiteUnits, UnitEquipments, Jobs } from '@/lib/store';
import type { CustomerSite, SiteArea, SiteUnit, UnitEquipment, Job, SiteType, AreaType, UnitType, EquipmentType } from '@/lib/types';

const SITE_TYPES: SiteType[] = ['Refinery', 'Offshore Platform', 'Petrochemical Plant', 'Power Plant', 'Pipeline'];
const AREA_TYPES: AreaType[] = ['Process', 'Utilities', 'Storage', 'Subsea', 'Topsides', 'Offsite'];

export default function SitesPage() {
  const { showToast } = useToast();
  const [sites, setSites] = useState<CustomerSite[]>([]);
  const [areas, setAreas] = useState<SiteArea[]>([]);
  const [units, setUnits] = useState<SiteUnit[]>([]);
  const [equipment, setEquipment] = useState<UnitEquipment[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);

  const [expandedSites, setExpandedSites] = useState<Set<string>>(new Set());
  const [expandedAreas, setExpandedAreas] = useState<Set<string>>(new Set());
  const [expandedUnits, setExpandedUnits] = useState<Set<string>>(new Set());

  const [unitDetailModal, setUnitDetailModal] = useState<SiteUnit | null>(null);

  useEffect(() => {
    CustomerSites.getAll().then(setSites);
    SiteAreas.getAll().then(setAreas);
    SiteUnits.getAll().then(setUnits);
    UnitEquipments.getAll().then(setEquipment);
    Jobs.getAll().then(setJobs);
  }, []);

  const toggleSite = (id: string) => {
    setExpandedSites(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleArea = (id: string) => {
    setExpandedAreas(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleUnit = (id: string) => {
    setExpandedUnits(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const totalValves = units.reduce((s, u) => s + u.valveCount, 0);
  const totalFlanges = units.reduce((s, u) => s + u.flangeCount, 0);

  return (
    <>
      <div className="page-header">
        <h1>Customer Sites</h1>
        <p>Plant hierarchy — {sites.length} sites, {units.length} units, {totalValves} valves, {totalFlanges} flanges</p>
      </div>

      <div className="kpi-grid" style={{ marginBottom: 'var(--space-xl)' }}>
        <div className="kpi-card" style={{ '--kpi-color': '#059669', '--kpi-color-dim': 'rgba(5,150,105,0.1)' } as React.CSSProperties}>
          <div className="kpi-icon"><Building2 size={22} /></div>
          <div className="kpi-value">{sites.length}</div>
          <div className="kpi-label">Customer Sites</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#3b82f6', '--kpi-color-dim': 'rgba(59,130,246,0.1)' } as React.CSSProperties}>
          <div className="kpi-icon"><Layers size={22} /></div>
          <div className="kpi-value">{areas.length}</div>
          <div className="kpi-label">Areas</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#7c3aed', '--kpi-color-dim': 'rgba(124,58,237,0.1)' } as React.CSSProperties}>
          <div className="kpi-icon"><Box size={22} /></div>
          <div className="kpi-value">{units.length}</div>
          <div className="kpi-label">Process Units</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#d97706', '--kpi-color-dim': 'rgba(217,119,6,0.1)' } as React.CSSProperties}>
          <div className="kpi-icon"><Settings2 size={22} /></div>
          <div className="kpi-value">{totalValves}</div>
          <div className="kpi-label">Total Valves</div>
        </div>
      </div>

      {/* Tree View */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
        {sites.map(site => {
          const job = jobs.find(j => j.id === site.jobId);
          const siteAreas = areas.filter(a => a.siteId === site.id);
          const isSiteOpen = expandedSites.has(site.id);

          return (
            <div key={site.id} className="card" style={{ padding: 0 }}>
              {/* Site Header */}
              <div
                onClick={() => toggleSite(site.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 'var(--space-md)',
                  padding: 'var(--space-lg)', cursor: 'pointer',
                  borderBottom: isSiteOpen ? '1px solid var(--color-border)' : 'none',
                }}
              >
                {isSiteOpen ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                <Building2 size={22} style={{ color: 'var(--color-accent)' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{site.name}</div>
                  <div className="text-sm text-muted flex items-center gap-sm">
                    <span className="badge badge-active" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                      <span className="badge-dot"></span>{site.type}
                    </span>
                    <MapPin size={13} /> {site.location}
                    {job && <span>· Job: {job.name}</span>}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="text-sm font-bold">{siteAreas.length} areas</div>
                  <div className="text-xs text-muted">
                    {siteAreas.reduce((s, a) => s + units.filter(u => u.areaId === a.id).length, 0)} units
                  </div>
                </div>
              </div>

              {/* Areas */}
              {isSiteOpen && (
                <div style={{ paddingLeft: 'var(--space-xl)' }}>
                  {siteAreas.map(area => {
                    const areaUnits = units.filter(u => u.areaId === area.id);
                    const isAreaOpen = expandedAreas.has(area.id);

                    return (
                      <div key={area.id}>
                        <div
                          onClick={() => toggleArea(area.id)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 'var(--space-md)',
                            padding: 'var(--space-md) var(--space-lg)', cursor: 'pointer',
                            borderBottom: '1px solid var(--color-border)',
                          }}
                        >
                          {isAreaOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                          <Layers size={18} style={{ color: '#3b82f6' }} />
                          <div style={{ flex: 1 }}>
                            <span style={{ fontWeight: 600 }}>{area.name}</span>
                            <span className="text-xs text-muted" style={{ marginLeft: 8 }}>({area.type})</span>
                          </div>
                          <span className="text-sm text-muted">{areaUnits.length} units</span>
                        </div>

                        {/* Units */}
                        {isAreaOpen && (
                          <div style={{ paddingLeft: 'var(--space-xl)' }}>
                            {areaUnits.map(unit => {
                              const unitEquip = equipment.filter(e => e.unitId === unit.id);
                              const isUnitOpen = expandedUnits.has(unit.id);

                              return (
                                <div key={unit.id}>
                                  <div
                                    style={{
                                      display: 'flex', alignItems: 'center', gap: 'var(--space-md)',
                                      padding: 'var(--space-sm) var(--space-lg)',
                                      borderBottom: '1px solid var(--color-border)',
                                      cursor: 'pointer',
                                    }}
                                    onClick={() => unitEquip.length > 0 ? toggleUnit(unit.id) : setUnitDetailModal(unit)}
                                  >
                                    {unitEquip.length > 0 ? (
                                      isUnitOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />
                                    ) : <span style={{ width: 14 }} />}
                                    <Box size={16} style={{ color: '#7c3aed' }} />
                                    <div style={{ flex: 1 }}>
                                      <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{unit.name}</span>
                                      <span className="text-xs text-muted" style={{ marginLeft: 8 }}>({unit.type})</span>
                                    </div>
                                    <div className="flex gap-md" style={{ fontSize: '0.78rem' }}>
                                      <span title="Valves" style={{ color: '#d97706' }}>🔧 {unit.valveCount} valves</span>
                                      <span title="Flanges" style={{ color: '#3b82f6' }}>⚙️ {unit.flangeCount} flanges</span>
                                      <span title="Pipelines" className="text-muted">📏 {unit.pipelineCount} lines</span>
                                    </div>
                                    <button
                                      className="btn btn-ghost btn-sm"
                                      onClick={e => { e.stopPropagation(); setUnitDetailModal(unit); }}
                                    >
                                      Details
                                    </button>
                                  </div>

                                  {/* Equipment under unit */}
                                  {isUnitOpen && unitEquip.length > 0 && (
                                    <div style={{ paddingLeft: 'var(--space-2xl)', background: 'var(--color-bg-tertiary)' }}>
                                      <table className="data-table" style={{ fontSize: '0.8rem' }}>
                                        <thead>
                                          <tr>
                                            <th>Tag</th>
                                            <th>Equipment</th>
                                            <th>Type</th>
                                            <th>Bolt Size</th>
                                            <th>Bolt Count</th>
                                            <th>Stud</th>
                                            <th>Rating</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {unitEquip.map(eq => (
                                            <tr key={eq.id}>
                                              <td><code style={{ color: 'var(--color-accent)', fontWeight: 600 }}>{eq.tag}</code></td>
                                              <td style={{ fontWeight: 500 }}>{eq.name}</td>
                                              <td className="text-muted">{eq.type}</td>
                                              <td>{eq.boltSize}</td>
                                              <td>{eq.boltCount}</td>
                                              <td className="text-sm">{eq.studSize}</td>
                                              <td><span className="badge badge-active" style={{ fontSize: '0.7rem', padding: '2px 8px' }}><span className="badge-dot"></span>{eq.pressureRating}</span></td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Unit Detail Modal */}
      <Modal isOpen={!!unitDetailModal} onClose={() => setUnitDetailModal(null)} title={unitDetailModal?.name || 'Unit Details'} large
        footer={<button className="btn btn-secondary" onClick={() => setUnitDetailModal(null)}>Close</button>}
      >
        {unitDetailModal && (() => {
          const area = areas.find(a => a.id === unitDetailModal.areaId);
          const site = area ? sites.find(s => s.id === area.siteId) : null;
          const unitEquip = equipment.filter(e => e.unitId === unitDetailModal.id);
          return (
            <>
              <div className="text-sm text-muted mb-lg">
                {site?.name} → {area?.name} → {unitDetailModal.name}
              </div>
              <div className="detail-grid mb-lg">
                <div className="detail-item"><label>Type</label><div className="detail-value">{unitDetailModal.type}</div></div>
                <div className="detail-item"><label>Pressure Rating</label><div className="detail-value">{unitDetailModal.pressureRating}</div></div>
                <div className="detail-item"><label>Bolt Spec</label><div className="detail-value">{unitDetailModal.boltSpec}</div></div>
              </div>
              <p className="text-sm mb-lg" style={{ color: 'var(--color-text-secondary)' }}>{unitDetailModal.description}</p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                <div style={{ textAlign: 'center', padding: 'var(--space-md)', background: 'rgba(217,119,6,0.06)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#d97706' }}>{unitDetailModal.valveCount}</div>
                  <div className="text-xs text-muted">Valves</div>
                </div>
                <div style={{ textAlign: 'center', padding: 'var(--space-md)', background: 'rgba(59,130,246,0.06)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#3b82f6' }}>{unitDetailModal.flangeCount}</div>
                  <div className="text-xs text-muted">Flanges</div>
                </div>
                <div style={{ textAlign: 'center', padding: 'var(--space-md)', background: 'rgba(124,58,237,0.06)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#7c3aed' }}>{unitDetailModal.pipelineCount}</div>
                  <div className="text-xs text-muted">Pipelines</div>
                </div>
              </div>

              {unitEquip.length > 0 && (
                <>
                  <label className="form-label">Equipment ({unitEquip.length})</label>
                  <div className="table-wrapper">
                    <table className="data-table">
                      <thead><tr><th>Tag</th><th>Name</th><th>Type</th><th>Bolts</th><th>Rating</th></tr></thead>
                      <tbody>
                        {unitEquip.map(eq => (
                          <tr key={eq.id}>
                            <td><code style={{ color: 'var(--color-accent)', fontWeight: 600 }}>{eq.tag}</code></td>
                            <td style={{ fontWeight: 500 }}>{eq.name}</td>
                            <td className="text-muted">{eq.type}</td>
                            <td>{eq.boltCount} × {eq.boltSize}</td>
                            <td>{eq.pressureRating}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </>
          );
        })()}
      </Modal>
    </>
  );
}
