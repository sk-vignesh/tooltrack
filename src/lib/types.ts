// ============================================================
// Data Types — Inventory Management System
// ============================================================

export type ItemCategory =
  | 'Hydraulic Torque Wrench'
  | 'Hydraulic Tensioner'
  | 'Hydraulic Pump'
  | 'Accessories'
  | 'Calibration Equipment'
  | 'Assembly';

export type ItemStatus = 'Available' | 'On Rent' | 'Under Maintenance' | 'Retired';

export interface ItemComponent {
  itemId: string;
  quantity: number;
}

export interface Item {
  id: string;
  name: string;
  category: ItemCategory;
  model: string;
  manufacturer: string;
  serialNumber: string;
  description: string;
  status: ItemStatus;
  quantityInStock: number;
  isAssembly?: boolean;
  components?: ItemComponent[];
  imageUrl?: string;
  createdAt: string;
}

export interface RentalRate {
  id: string;
  itemId: string;
  dailyRate: number;
  weeklyRate: number;
  monthlyRate: number;
  currency: string;
}

export type JobStatus = 'Upcoming' | 'Active' | 'Completed' | 'On Hold';

export interface Job {
  id: string;
  name: string;
  jobNumber: string;
  client: string;
  location: string;
  startDate: string;
  endDate: string;
  status: JobStatus;
  description: string;
  createdAt: string;
}

export type RequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Partially Approved';

export interface RequestLineItem {
  itemId: string;
  quantity: number;
  durationDays: number;
  approved?: boolean;
}

export interface EquipmentRequest {
  id: string;
  jobId: string;
  items: RequestLineItem[];
  requestedBy: string;
  requestDate: string;
  status: RequestStatus;
  approvedBy?: string;
  approvalDate?: string;
  notes?: string;
  rejectionReason?: string;
  createdAt: string;
}

export type IssuedStatus = 'Issued' | 'Returned' | 'Overdue';

export interface IssuedEquipment {
  id: string;
  requestId: string;
  jobId: string;
  itemId: string;
  quantity: number;
  issuedDate: string;
  expectedReturnDate: string;
  actualReturnDate?: string;
  dailyRate: number;
  totalCost: number;
  status: IssuedStatus;
  issuedBy: string;
  createdAt: string;
}

// ============================================================
// People Module
// ============================================================

export type PersonRole = 'Bolting Technician' | 'Supervisor' | 'Engineer' | 'Operator' | 'Inspector';
export type PersonStatus = 'Active' | 'On Leave' | 'Inactive';

export interface Person {
  id: string;
  name: string;
  role: PersonRole;
  department: string;
  phone: string;
  email: string;
  status: PersonStatus;
  createdAt: string;
}

// ============================================================
// Customer Site Hierarchy
// ============================================================

export type SiteType = 'Refinery' | 'Offshore Platform' | 'Petrochemical Plant' | 'Power Plant' | 'Pipeline';

export interface CustomerSite {
  id: string;
  jobId: string;
  name: string;
  type: SiteType;
  client: string;
  location: string;
  createdAt: string;
}

export type AreaType = 'Process' | 'Utilities' | 'Storage' | 'Subsea' | 'Topsides' | 'Offsite';

export interface SiteArea {
  id: string;
  siteId: string;
  name: string;
  type: AreaType;
  description: string;
  createdAt: string;
}

export type UnitType = 'Distillation Column' | 'Reactor' | 'Heat Exchanger' | 'Compressor' | 'Pump Station'
  | 'Storage Tank' | 'Separator' | 'Boiler' | 'Cooling Tower' | 'Pipeline Section'
  | 'Wellhead' | 'Manifold' | 'Fractionator' | 'Regenerator' | 'Cracker';

export interface SiteUnit {
  id: string;
  areaId: string;
  name: string;
  type: UnitType;
  description: string;
  valveCount: number;
  flangeCount: number;
  pipelineCount: number;
  boltSpec: string;        // e.g. "M30 x 200mm, B7 studs"
  pressureRating: string;  // e.g. "ANSI 600#"
  createdAt: string;
}

export type EquipmentType = 'Gate Valve' | 'Globe Valve' | 'Check Valve' | 'Ball Valve' | 'Butterfly Valve'
  | 'Flange' | 'Pipeline' | 'Heat Exchanger' | 'Pressure Vessel' | 'Column';

export interface UnitEquipment {
  id: string;
  unitId: string;
  name: string;
  type: EquipmentType;
  tag: string;             // Equipment tag e.g. "XV-101"
  boltSize: string;        // e.g. "M30"
  boltCount: number;
  studSize: string;        // e.g. "M30 x 200mm"
  pressureRating: string;
  createdAt: string;
}

// ============================================================
// Daily Tool Log
// ============================================================

export type LogAction = 'Checkout' | 'Return';

export interface DailyToolLog {
  id: string;
  issuedEquipmentId: string;
  jobId: string;
  itemId: string;
  date: string;
  time: string;
  personId: string;
  siteUnitId: string;
  action: LogAction;
  notes: string;
  createdAt: string;
}

// ============================================================
// Damage Assessment & Repair Workflow
// ============================================================

export type DamageSeverity = 'Minor' | 'Major' | 'Critical';
export type DamageRecommendation = 'Pending' | 'Repair' | 'Scrap' | 'Retain for Parts';
export type DamageReportStatus =
  | 'Reported'
  | 'Assessed'
  | 'Pending Approval'
  | 'Approved'
  | 'Rejected'
  | 'In Repair'
  | 'Repair Complete'
  | 'Scrapped'
  | 'Retained';

export interface ManagerApproval {
  managerId: string;
  date: string;
  action: 'Approve' | 'Reject' | 'Request Info';
  notes: string;
}

export interface RepairOrder {
  shop: string;
  sentDate: string;
  expectedDate: string;
  completedDate?: string;
  actualCost?: number;
  repairNotes?: string;
}

export interface DamageReport {
  id: string;
  issuedEquipmentId: string;
  itemId: string;
  jobId: string;
  reportedBy: string;        // personId
  reportDate: string;
  description: string;
  severity: DamageSeverity;
  // Assessment
  recommendation: DamageRecommendation;
  assessedBy?: string;        // personId
  assessmentDate?: string;
  assessmentNotes?: string;
  estimatedRepairCost?: number;
  scrapValue?: number;
  // Manager approval
  managerApproval?: ManagerApproval;
  // Repair / Disposition
  repairOrder?: RepairOrder;
  dispositionNotes?: string;
  status: DamageReportStatus;
  createdAt: string;
}
