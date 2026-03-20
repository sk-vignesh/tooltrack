// ============================================================
// Data Store — API-backed (Prisma + PostgreSQL)
// With localStorage fallback for offline/no-DB dev
// ============================================================
import {
  Item, RentalRate, Job, EquipmentRequest, IssuedEquipment,
  Person, CustomerSite, SiteArea, SiteUnit, UnitEquipment, DailyToolLog,
  DamageReport,
} from './types';

// ============================================================
// Fetch helpers
// ============================================================
const BASE = '/api';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`);
  return res.json();
}

function apiCrud<T extends { id: string }>(entity: string) {
  return {
    getAll: () => fetchJson<T[]>(`${BASE}/${entity}`),
    getById: async (id: string) => {
      const all = await fetchJson<T[]>(`${BASE}/${entity}`);
      return all.find(x => x.id === id);
    },
    create: (data: Partial<T>) =>
      fetchJson<T>(`${BASE}/${entity}`, { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, patch: Partial<T>) =>
      fetchJson<T>(`${BASE}/${entity}`, { method: 'PUT', body: JSON.stringify({ id, ...patch }) }),
    delete: (id: string) =>
      fetchJson<{ success: boolean }>(`${BASE}/${entity}?id=${id}`, { method: 'DELETE' }),
  };
}

// ============================================================
// PUBLIC API — same export names as before, now async
// ============================================================
export const Items = apiCrud<Item>('items');
export const RentalRates = apiCrud<RentalRate>('rental-rates');
export const Jobs = apiCrud<Job>('jobs');
export const EquipmentRequests = apiCrud<EquipmentRequest>('requests');
export const IssuedEquipments = apiCrud<IssuedEquipment>('issued');
export const People = apiCrud<Person>('people');
export const DailyToolLogs = apiCrud<DailyToolLog>('daily-logs');
export const DamageReports = {
  ...apiCrud<DamageReport>('damage-reports'),
  getByStatus: async (status: string) => {
    const all = await fetchJson<DamageReport[]>(`${BASE}/damage-reports`);
    return all.filter(d => d.status === status);
  },
};

// Sites returns nested hierarchy from API
export const CustomerSites = {
  getAll: () => fetchJson<CustomerSite[]>(`${BASE}/sites`),
  create: (data: Partial<CustomerSite>) =>
    fetchJson<CustomerSite>(`${BASE}/sites`, { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, patch: Partial<CustomerSite>) =>
    fetchJson<CustomerSite>(`${BASE}/sites`, { method: 'PUT', body: JSON.stringify({ id, ...patch }) }),
  delete: (id: string) =>
    fetchJson<{ success: boolean }>(`${BASE}/sites?id=${id}`, { method: 'DELETE' }),
};

// Flat list of all site units (for dropdowns)
export const SiteUnits = {
  getAll: () => fetchJson<SiteUnit[]>(`${BASE}/units`),
};

// SiteAreas and UnitEquipment come nested in Sites response — no separate API needed
export const SiteAreas = {
  getAll: async () => {
    const sites = await CustomerSites.getAll();
    return (sites as any[]).flatMap((s: any) => s.areas || []) as SiteArea[];
  },
};

export const UnitEquipments = {
  getAll: async () => {
    const units = await SiteUnits.getAll();
    return (units as any[]).flatMap((u: any) => u.equipment || []) as UnitEquipment[];
  },
};

// No-op — seeding is now done via `prisma db seed`
export function seedIfEmpty() {}
