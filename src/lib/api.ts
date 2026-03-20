// Client-side API helper — replaces localStorage store with fetch calls
// All methods are async, matching the previous store API names

const BASE = '/api';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

function crud<T>(entity: string) {
  return {
    getAll: () => fetchJson<T[]>(`${BASE}/${entity}`),
    create: (data: Partial<T>) =>
      fetchJson<T>(`${BASE}/${entity}`, { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<T>) =>
      fetchJson<T>(`${BASE}/${entity}`, { method: 'PUT', body: JSON.stringify({ id, ...data }) }),
    delete: (id: string) =>
      fetchJson<{ success: boolean }>(`${BASE}/${entity}?id=${id}`, { method: 'DELETE' }),
  };
}

// Typed entity imports for pages
import type {
  Item, RentalRate, Job, EquipmentRequest, IssuedEquipment,
  Person, DailyToolLog, DamageReport,
} from './types';

export const ItemsAPI = crud<Item>('items');
export const RentalRatesAPI = crud<RentalRate>('rental-rates');
export const JobsAPI = crud<Job>('jobs');
export const RequestsAPI = crud<EquipmentRequest>('requests');
export const IssuedAPI = crud<IssuedEquipment>('issued');
export const PeopleAPI = crud<Person>('people');
export const DailyLogsAPI = crud<DailyToolLog>('daily-logs');
export const DamageReportsAPI = crud<DamageReport>('damage-reports');

// Sites returns nested hierarchy
export const SitesAPI = {
  ...crud<any>('sites'),
  getAll: () => fetchJson<any[]>(`${BASE}/sites`),
};

// Flat units list for dropdowns
export const UnitsAPI = {
  getAll: () => fetchJson<any[]>(`${BASE}/units`),
};
