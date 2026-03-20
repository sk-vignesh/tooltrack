import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.dailyToolLog.deleteMany();
  await prisma.damageReport.deleteMany();
  await prisma.issuedEquipment.deleteMany();
  await prisma.equipmentRequest.deleteMany();
  await prisma.unitEquipment.deleteMany();
  await prisma.siteUnit.deleteMany();
  await prisma.siteArea.deleteMany();
  await prisma.customerSite.deleteMany();
  await prisma.person.deleteMany();
  await prisma.itemComponent.deleteMany();
  await prisma.rentalRate.deleteMany();
  await prisma.item.deleteMany();
  await prisma.job.deleteMany();

  // ================ ITEMS ================
  const items = await Promise.all([
    prisma.item.create({ data: { id: 'itm-001', name: 'XLCT-1 Low Clearance Hydraulic Torque Wrench', category: 'Hydraulic Torque Wrench', model: 'XLCT-1', manufacturer: 'Hytorc', serialNumber: 'HT-XLCT1-2301', description: 'Ultra-low clearance wrench for confined spaces, 186-1,858 ft·lbs', status: 'Available', quantityInStock: 4 } }),
    prisma.item.create({ data: { id: 'itm-002', name: 'XLCT-3 Low Clearance Hydraulic Torque Wrench', category: 'Hydraulic Torque Wrench', model: 'XLCT-3', manufacturer: 'Hytorc', serialNumber: 'HT-XLCT3-2302', description: 'Low clearance wrench, 516-5,162 ft·lbs range', status: 'Available', quantityInStock: 3 } }),
    prisma.item.create({ data: { id: 'itm-003', name: 'XLCT-8 Low Clearance Hydraulic Torque Wrench', category: 'Hydraulic Torque Wrench', model: 'XLCT-8', manufacturer: 'Hytorc', serialNumber: 'HT-XLCT8-2303', description: 'Heavy duty low clearance wrench, 1,783-17,830 ft·lbs', status: 'On Rent', quantityInStock: 6 } }),
    prisma.item.create({ data: { id: 'itm-004', name: 'Avanti Square Drive Torque Wrench 1"', category: 'Hydraulic Torque Wrench', model: 'AV-10', manufacturer: 'Hytorc', serialNumber: 'HT-AV10-2304', description: '1" square drive, 1,021-10,210 ft·lbs range', status: 'Available', quantityInStock: 5 } }),
    prisma.item.create({ data: { id: 'itm-005', name: 'Avanti Square Drive Torque Wrench 1-1/2"', category: 'Hydraulic Torque Wrench', model: 'AV-25', manufacturer: 'Hytorc', serialNumber: 'HT-AV25-2305', description: '1-1/2" square drive, 2,555-25,550 ft·lbs', status: 'Available', quantityInStock: 3 } }),
    prisma.item.create({ data: { id: 'itm-006', name: 'DST-4 Digital Square Drive Torque Wrench', category: 'Hydraulic Torque Wrench', model: 'DST-4', manufacturer: 'Enerpac', serialNumber: 'EP-DST4-2401', description: 'Digitally controlled, 571-5,710 ft·lbs', status: 'On Rent', quantityInStock: 8 } }),
    prisma.item.create({ data: { id: 'itm-007', name: 'S-Series Hydraulic Torque Wrench S25', category: 'Hydraulic Torque Wrench', model: 'S25000', manufacturer: 'RAD Torque', serialNumber: 'RAD-S25-2401', description: 'Square drive wrench, max 25,000 ft·lbs', status: 'Available', quantityInStock: 2 } }),
    prisma.item.create({ data: { id: 'itm-008', name: 'HTS-Series Bolt Tensioner M30', category: 'Hydraulic Tensioner', model: 'HTS-M30', manufacturer: 'Enerpac', serialNumber: 'EP-HTS30-2401', description: 'Subsea rated bolt tensioner for M30 studs', status: 'Available', quantityInStock: 12 } }),
    prisma.item.create({ data: { id: 'itm-009', name: 'HTS-Series Bolt Tensioner M36', category: 'Hydraulic Tensioner', model: 'HTS-M36', manufacturer: 'Enerpac', serialNumber: 'EP-HTS36-2402', description: 'Bolt tensioner for M36 studs, 1500 bar', status: 'Available', quantityInStock: 10 } }),
    prisma.item.create({ data: { id: 'itm-010', name: 'HTS-Series Bolt Tensioner M42', category: 'Hydraulic Tensioner', model: 'HTS-M42', manufacturer: 'Enerpac', serialNumber: 'EP-HTS42-2403', description: 'Bolt tensioner for M42 studs, 1500 bar', status: 'On Rent', quantityInStock: 8 } }),
    prisma.item.create({ data: { id: 'itm-011', name: 'HTS-Series Bolt Tensioner M48', category: 'Hydraulic Tensioner', model: 'HTS-M48', manufacturer: 'Enerpac', serialNumber: 'EP-HTS48-2404', description: 'Bolt tensioner for M48 studs, 1500 bar', status: 'Available', quantityInStock: 6 } }),
    prisma.item.create({ data: { id: 'itm-012', name: 'Topside Bolt Tensioner M56', category: 'Hydraulic Tensioner', model: 'TS-M56', manufacturer: 'Tentec', serialNumber: 'TT-TSM56-2401', description: 'Topside tensioner for M56, lightweight design', status: 'Available', quantityInStock: 4 } }),
    prisma.item.create({ data: { id: 'itm-013', name: 'Multi-Stud Tensioner MST-4', category: 'Hydraulic Tensioner', model: 'MST-4', manufacturer: 'Tentec', serialNumber: 'TT-MST4-2402', description: '4-stud simultaneous tensioning system', status: 'Under Maintenance', quantityInStock: 2 } }),
    prisma.item.create({ data: { id: 'itm-014', name: 'ZA4 Air Hydraulic Pump', category: 'Hydraulic Pump', model: 'ZA4-420', manufacturer: 'Enerpac', serialNumber: 'EP-ZA4-2401', description: 'Air-driven, 4/3 valve, 10,000 PSI, 420 cu in', status: 'Available', quantityInStock: 6 } }),
    prisma.item.create({ data: { id: 'itm-015', name: 'ZE6 Electric Hydraulic Pump', category: 'Hydraulic Pump', model: 'ZE6-2208', manufacturer: 'Enerpac', serialNumber: 'EP-ZE6-2401', description: 'Electric, 2 speed, 10,000 PSI, variable speed', status: 'Available', quantityInStock: 4 } }),
    prisma.item.create({ data: { id: 'itm-016', name: 'HY-AIR 2-Speed Air Pump', category: 'Hydraulic Pump', model: 'HA-700', manufacturer: 'Hytorc', serialNumber: 'HT-HA700-2401', description: '2-speed air-driven pump, 700 bar, twin circuit', status: 'On Rent', quantityInStock: 5 } }),
    prisma.item.create({ data: { id: 'itm-017', name: 'jPump Electric Hydraulic Pump', category: 'Hydraulic Pump', model: 'JP-115', manufacturer: 'Hytorc', serialNumber: 'HT-JP115-2401', description: 'Smart electric pump with touch screen, auto-torque', status: 'Available', quantityInStock: 3 } }),
    prisma.item.create({ data: { id: 'itm-018', name: '10m High Pressure Hose Assembly', category: 'Accessories', model: 'HP-10M', manufacturer: 'Enerpac', serialNumber: 'EP-HP10-2401', description: '10 metre hose, 700 bar rated, quick connect', status: 'Available', quantityInStock: 20 } }),
    prisma.item.create({ data: { id: 'itm-019', name: '20m High Pressure Hose Assembly', category: 'Accessories', model: 'HP-20M', manufacturer: 'Enerpac', serialNumber: 'EP-HP20-2402', description: '20 metre hose, 700 bar rated, quick connect', status: 'Available', quantityInStock: 15 } }),
    prisma.item.create({ data: { id: 'itm-020', name: 'Torque Wrench Calibration Tester', category: 'Calibration Equipment', model: 'TCT-500', manufacturer: 'Norbar', serialNumber: 'NB-TCT500-2401', description: 'Portable calibration system, ±1% accuracy, traceable certificate', status: 'Available', quantityInStock: 2 } }),
  ]);

  // Assembly items
  await prisma.item.create({
    data: {
      id: 'itm-021', name: 'Refinery Bolting Kit — M36', category: 'Assembly', model: 'RBK-M36', manufacturer: 'ToolTrack', serialNumber: 'TT-RBK36-001',
      description: 'Complete M36 bolting package: 2× DST-4 torque wrenches, 1× electric pump, 4× 10m hoses.',
      status: 'Available', quantityInStock: 3, isAssembly: true,
      components: { create: [{ itemId: 'itm-006', quantity: 2 }, { itemId: 'itm-015', quantity: 1 }, { itemId: 'itm-018', quantity: 4 }] },
    },
  });
  await prisma.item.create({
    data: {
      id: 'itm-022', name: 'Offshore Tensioning Package — M42/M48', category: 'Assembly', model: 'OTP-4248', manufacturer: 'ToolTrack', serialNumber: 'TT-OTP4248-001',
      description: 'Subsea-rated tensioning set: 4× M42 tensioners, 2× M48 tensioners, 1× air pump, 6× 20m hoses.',
      status: 'Available', quantityInStock: 2, isAssembly: true,
      components: { create: [{ itemId: 'itm-010', quantity: 4 }, { itemId: 'itm-011', quantity: 2 }, { itemId: 'itm-014', quantity: 1 }, { itemId: 'itm-019', quantity: 6 }] },
    },
  });
  await prisma.item.create({
    data: {
      id: 'itm-023', name: 'Standard Low-Clearance Torque Set', category: 'Assembly', model: 'SLTS-1', manufacturer: 'ToolTrack', serialNumber: 'TT-SLTS1-001',
      description: 'Compact kit: 1× XLCT-1, 1× XLCT-3, 1× air pump, 2× 10m hoses, 1× calibration tester.',
      status: 'Available', quantityInStock: 2, isAssembly: true,
      components: { create: [{ itemId: 'itm-001', quantity: 1 }, { itemId: 'itm-002', quantity: 1 }, { itemId: 'itm-016', quantity: 1 }, { itemId: 'itm-018', quantity: 2 }, { itemId: 'itm-020', quantity: 1 }] },
    },
  });

  console.log('  ✅ 23 items created');

  // ================ RENTAL RATES ================
  const rateData = [
    { itemId: 'itm-001', dailyRate: 150, weeklyRate: 900, monthlyRate: 3200, effectiveDate: '2024-01-01' },
    { itemId: 'itm-002', dailyRate: 175, weeklyRate: 1050, monthlyRate: 3800, effectiveDate: '2024-01-01' },
    { itemId: 'itm-003', dailyRate: 250, weeklyRate: 1500, monthlyRate: 5200, effectiveDate: '2024-01-01' },
    { itemId: 'itm-004', dailyRate: 200, weeklyRate: 1200, monthlyRate: 4200, effectiveDate: '2024-01-01' },
    { itemId: 'itm-005', dailyRate: 280, weeklyRate: 1680, monthlyRate: 5800, effectiveDate: '2024-01-01' },
    { itemId: 'itm-006', dailyRate: 220, weeklyRate: 1320, monthlyRate: 4600, effectiveDate: '2024-01-01' },
    { itemId: 'itm-007', dailyRate: 350, weeklyRate: 2100, monthlyRate: 7200, effectiveDate: '2024-01-01' },
    { itemId: 'itm-008', dailyRate: 180, weeklyRate: 1080, monthlyRate: 3800, effectiveDate: '2024-01-01' },
    { itemId: 'itm-009', dailyRate: 200, weeklyRate: 1200, monthlyRate: 4200, effectiveDate: '2024-01-01' },
    { itemId: 'itm-010', dailyRate: 230, weeklyRate: 1380, monthlyRate: 4800, effectiveDate: '2024-01-01' },
    { itemId: 'itm-011', dailyRate: 260, weeklyRate: 1560, monthlyRate: 5400, effectiveDate: '2024-01-01' },
    { itemId: 'itm-012', dailyRate: 300, weeklyRate: 1800, monthlyRate: 6200, effectiveDate: '2024-01-01' },
    { itemId: 'itm-013', dailyRate: 450, weeklyRate: 2700, monthlyRate: 9500, effectiveDate: '2024-01-01' },
    { itemId: 'itm-014', dailyRate: 120, weeklyRate: 720, monthlyRate: 2500, effectiveDate: '2024-01-01' },
    { itemId: 'itm-015', dailyRate: 160, weeklyRate: 960, monthlyRate: 3400, effectiveDate: '2024-01-01' },
    { itemId: 'itm-016', dailyRate: 130, weeklyRate: 780, monthlyRate: 2800, effectiveDate: '2024-01-01' },
    { itemId: 'itm-017', dailyRate: 180, weeklyRate: 1080, monthlyRate: 3800, effectiveDate: '2024-01-01' },
    { itemId: 'itm-018', dailyRate: 35, weeklyRate: 200, monthlyRate: 650, effectiveDate: '2024-01-01' },
    { itemId: 'itm-019', dailyRate: 50, weeklyRate: 280, monthlyRate: 900, effectiveDate: '2024-01-01' },
    { itemId: 'itm-020', dailyRate: 400, weeklyRate: 2400, monthlyRate: 8500, effectiveDate: '2024-01-01' },
  ];
  for (const r of rateData) await prisma.rentalRate.create({ data: { ...r, currency: 'USD' } });
  console.log('  ✅ 20 rental rates created');

  // ================ JOBS ================
  await prisma.job.createMany({
    data: [
      { id: 'job-001', jobNumber: 'JOB-2024-001', name: 'Refinery Expansion - Jubail Phase III', client: 'Saudi Aramco', location: 'Jubail Industrial City, Saudi Arabia', startDate: '2024-03-01', endDate: '2024-09-30', status: 'Active', description: 'Turnaround bolting and tensioning for CDU and FCC units' },
      { id: 'job-002', jobNumber: 'JOB-2024-002', name: 'Offshore Platform Turnaround - Thunder Horse', client: 'BP', location: 'Gulf of Mexico, Block GC 822', startDate: '2024-04-15', endDate: '2024-06-15', status: 'Active', description: 'Subsea and topside bolting for platform shutdown' },
      { id: 'job-003', jobNumber: 'JOB-2024-003', name: 'Petrochemical Plant Maintenance - Houston', client: 'ExxonMobil', location: 'Baytown, Texas', startDate: '2024-02-01', endDate: '2024-04-30', status: 'Active', description: 'Scheduled maintenance bolting for ethylene cracker' },
      { id: 'job-004', jobNumber: 'JOB-2024-004', name: 'LNG Terminal Commissioning', client: 'QatarEnergy', location: 'Ras Laffan, Qatar', startDate: '2024-06-01', endDate: '2024-12-31', status: 'Planned', description: 'New LNG train flange management and bolting' },
    ],
  });
  console.log('  ✅ 4 jobs created');

  // ================ EQUIPMENT REQUESTS ================
  await prisma.equipmentRequest.createMany({
    data: [
      { id: 'req-001', jobId: 'job-001', itemId: 'itm-003', quantity: 2, requestedBy: 'John McAllister', requestDate: '2024-03-01', neededBy: '2024-03-10', justification: 'CDU flange bolting - heavy duty wrenches needed for 1-1/4" studs', status: 'Approved', approvedBy: 'Sarah Thompson', approvalDate: '2024-03-02', approvalNotes: 'Approved - critical path item' },
      { id: 'req-002', jobId: 'job-001', itemId: 'itm-006', quantity: 4, requestedBy: 'Ahmed Al-Rashid', requestDate: '2024-03-05', neededBy: '2024-03-15', justification: 'Digital wrenches for controlled torque application on HX tube sheets', status: 'Approved', approvedBy: 'Sarah Thompson', approvalDate: '2024-03-06' },
      { id: 'req-003', jobId: 'job-002', itemId: 'itm-010', quantity: 8, requestedBy: 'Mike O\'Brien', requestDate: '2024-04-10', neededBy: '2024-04-15', justification: 'M42 studs on subsea manifold flanges - 8 tensioners for simultaneous operation', status: 'Approved', approvedBy: 'Sarah Thompson', approvalDate: '2024-04-11', approvalNotes: 'Rush order approved' },
      { id: 'req-004', jobId: 'job-002', itemId: 'itm-018', quantity: 6, requestedBy: 'Carlos Ramirez', requestDate: '2024-04-10', neededBy: '2024-04-15', justification: 'Hoses for tensioner hookup on platform deck', status: 'Pending' },
      { id: 'req-005', jobId: 'job-003', itemId: 'itm-004', quantity: 3, requestedBy: 'Rajesh Patel', requestDate: '2024-02-01', neededBy: '2024-02-10', justification: 'Standard 1" drive wrenches for valve bonnets', status: 'Approved', approvedBy: 'David Chen', approvalDate: '2024-02-02' },
      { id: 'req-006', jobId: 'job-004', itemId: 'itm-013', quantity: 2, requestedBy: 'Emma Williams', requestDate: '2024-05-20', neededBy: '2024-06-01', justification: 'Multi-stud tensioners for LNG cryogenic flange work', status: 'Pending' },
    ],
  });
  console.log('  ✅ 6 equipment requests created');

  // ================ ISSUED EQUIPMENT ================
  await prisma.issuedEquipment.createMany({
    data: [
      { id: 'iss-001', requestId: 'req-001', itemId: 'itm-003', jobId: 'job-001', quantity: 2, issuedDate: '2024-03-10', expectedReturnDate: '2024-04-10', dailyRate: 250, totalCost: 15500, status: 'Issued' },
      { id: 'iss-002', requestId: 'req-002', itemId: 'itm-006', jobId: 'job-001', quantity: 4, issuedDate: '2024-03-15', expectedReturnDate: '2024-04-15', dailyRate: 220, totalCost: 27280, status: 'Issued' },
      { id: 'iss-003', requestId: 'req-002', itemId: 'itm-016', jobId: 'job-001', quantity: 1, issuedDate: '2024-03-15', expectedReturnDate: '2024-04-15', dailyRate: 130, totalCost: 4030, status: 'Issued' },
      { id: 'iss-004', requestId: 'req-003', itemId: 'itm-010', jobId: 'job-002', quantity: 8, issuedDate: '2024-04-15', expectedReturnDate: '2024-05-15', dailyRate: 230, totalCost: 55200, status: 'Issued' },
      { id: 'iss-005', requestId: 'req-005', itemId: 'itm-004', jobId: 'job-003', quantity: 3, issuedDate: '2024-02-10', expectedReturnDate: '2024-03-10', actualReturnDate: '2024-03-08', dailyRate: 200, totalCost: 16200, status: 'Returned' },
      { id: 'iss-006', requestId: 'req-003', itemId: 'itm-009', jobId: 'job-002', quantity: 4, issuedDate: '2024-04-15', expectedReturnDate: '2024-05-15', dailyRate: 200, totalCost: 24000, status: 'Issued' },
      { id: 'iss-007', requestId: 'req-005', itemId: 'itm-018', jobId: 'job-002', quantity: 6, issuedDate: '2024-04-15', expectedReturnDate: '2024-05-15', dailyRate: 35, totalCost: 6300, status: 'Issued' },
    ],
  });
  console.log('  ✅ 7 issued equipment created');

  // ================ PEOPLE ================
  await prisma.person.createMany({
    data: [
      { id: 'per-001', name: 'John McAllister', role: 'Supervisor', department: 'Bolting Operations', email: 'j.mcallister@tooltrack.com', phone: '+1-713-555-0101', status: 'Active' },
      { id: 'per-002', name: 'Ahmed Al-Rashid', role: 'Engineer', department: 'Technical Services', email: 'a.alrashid@tooltrack.com', phone: '+966-555-0201', status: 'Active' },
      { id: 'per-003', name: 'Mike O\'Brien', role: 'Bolting Technician', department: 'Bolting Operations', email: 'm.obrien@tooltrack.com', phone: '+1-713-555-0301', status: 'Active' },
      { id: 'per-004', name: 'Carlos Ramirez', role: 'Bolting Technician', department: 'Bolting Operations', email: 'c.ramirez@tooltrack.com', phone: '+1-713-555-0401', status: 'Active' },
      { id: 'per-005', name: 'Sarah Thompson', role: 'Supervisor', department: 'Quality & Compliance', email: 's.thompson@tooltrack.com', phone: '+1-713-555-0501', status: 'Active' },
      { id: 'per-006', name: 'Rajesh Patel', role: 'Bolting Technician', department: 'Bolting Operations', email: 'r.patel@tooltrack.com', phone: '+91-98765-00601', status: 'Active' },
      { id: 'per-007', name: 'David Chen', role: 'Inspector', department: 'Quality & Compliance', email: 'd.chen@tooltrack.com', phone: '+1-713-555-0701', status: 'Active' },
      { id: 'per-008', name: 'Emma Williams', role: 'Engineer', department: 'Technical Services', email: 'e.williams@tooltrack.com', phone: '+44-7700-900801', status: 'On Leave' },
    ],
  });
  console.log('  ✅ 8 people created');

  // ================ CUSTOMER SITES ================
  const site1 = await prisma.customerSite.create({ data: { id: 'site-001', name: 'Jubail Refinery Complex', type: 'Refinery', location: 'Jubail Industrial City, Saudi Arabia', jobId: 'job-001' } });
  const site2 = await prisma.customerSite.create({ data: { id: 'site-002', name: 'Thunder Horse Platform', type: 'Offshore Platform', location: 'Gulf of Mexico, Block GC 822', jobId: 'job-002' } });

  // Areas
  await prisma.siteArea.createMany({
    data: [
      { id: 'area-001', siteId: 'site-001', name: 'Crude Distillation', type: 'Process' },
      { id: 'area-002', siteId: 'site-001', name: 'Catalytic Cracking', type: 'Process' },
      { id: 'area-003', siteId: 'site-001', name: 'Hydroprocessing', type: 'Process' },
      { id: 'area-004', siteId: 'site-001', name: 'Utilities', type: 'Utilities' },
      { id: 'area-005', siteId: 'site-002', name: 'Topsides', type: 'Process' },
      { id: 'area-006', siteId: 'site-002', name: 'Subsea Systems', type: 'Subsea' },
    ],
  });

  // Units
  await prisma.siteUnit.createMany({
    data: [
      { id: 'unit-001', areaId: 'area-001', name: 'CDU-1 Atmospheric Column', type: 'Distillation Column', valveCount: 42, flangeCount: 68, boltSpec: 'M36 B7/2H', pressureRating: '300#', pipelineCount: 12 },
      { id: 'unit-002', areaId: 'area-001', name: 'CDU-1 Heat Exchanger Bank', type: 'Heat Exchanger', valveCount: 16, flangeCount: 28, boltSpec: 'M30 B7/2H', pressureRating: '150#', pipelineCount: 16 },
      { id: 'unit-003', areaId: 'area-001', name: 'Vacuum Distillation Tower', type: 'Distillation Column', valveCount: 36, flangeCount: 52, boltSpec: 'M42 B7/2H', pressureRating: '150#', pipelineCount: 8 },
      { id: 'unit-004', areaId: 'area-002', name: 'FCC Reactor', type: 'Reactor', valveCount: 28, flangeCount: 44, boltSpec: 'M48 B7M/2HM', pressureRating: '600#', pipelineCount: 6 },
      { id: 'unit-005', areaId: 'area-002', name: 'FCC Regenerator', type: 'Reactor', valveCount: 22, flangeCount: 36, boltSpec: 'M42 B7M/2HM', pressureRating: '300#', pipelineCount: 8 },
      { id: 'unit-006', areaId: 'area-002', name: 'FCC Main Fractionator', type: 'Distillation Column', valveCount: 32, flangeCount: 48, boltSpec: 'M36 B7/2H', pressureRating: '150#', pipelineCount: 10 },
      { id: 'unit-007', areaId: 'area-003', name: 'Hydrotreater Reactor', type: 'Reactor', valveCount: 18, flangeCount: 24, boltSpec: 'M56 B7M/2HM', pressureRating: '1500#', pipelineCount: 4 },
      { id: 'unit-008', areaId: 'area-003', name: 'Hydrocracker Unit', type: 'Reactor', valveCount: 24, flangeCount: 36, boltSpec: 'M48 B7M/2HM', pressureRating: '2500#', pipelineCount: 6 },
      { id: 'unit-009', areaId: 'area-004', name: 'Cooling Water Tower #1', type: 'Cooling Tower', valveCount: 14, flangeCount: 20, boltSpec: 'M24 A193/A194', pressureRating: '150#', pipelineCount: 8 },
      { id: 'unit-010', areaId: 'area-004', name: 'Steam Boiler #3', type: 'Boiler', valveCount: 48, flangeCount: 64, boltSpec: 'M36 B7/2H', pressureRating: '900#', pipelineCount: 14 },
      { id: 'unit-011', areaId: 'area-005', name: 'HP Separator', type: 'Pressure Vessel', valveCount: 8, flangeCount: 16, boltSpec: 'M42 B7M/2HM', pressureRating: '1500#', pipelineCount: 4 },
      { id: 'unit-012', areaId: 'area-005', name: 'LP Separator', type: 'Pressure Vessel', valveCount: 6, flangeCount: 12, boltSpec: 'M36 B7/2H', pressureRating: '300#', pipelineCount: 4 },
      { id: 'unit-013', areaId: 'area-005', name: 'Gas Compressor Module', type: 'Compressor', valveCount: 12, flangeCount: 20, boltSpec: 'M30 B7/2H', pressureRating: '600#', pipelineCount: 6 },
      { id: 'unit-014', areaId: 'area-006', name: 'Subsea Manifold SM-1', type: 'Subsea Manifold', valveCount: 16, flangeCount: 24, boltSpec: 'M42 B7M/2HM PTFE', pressureRating: '5000#', pipelineCount: 8 },
      { id: 'unit-015', areaId: 'area-006', name: 'PLET Assembly', type: 'Pipeline End Termination', valveCount: 8, flangeCount: 8, boltSpec: 'M36 B7M/2HM', pressureRating: '5000#', pipelineCount: 2 },
    ],
  });

  // Unit equipment
  await prisma.unitEquipment.createMany({
    data: [
      { unitId: 'unit-001', name: '12" Gate Valve', type: 'Gate Valve', size: '12"', quantity: 8 },
      { unitId: 'unit-001', name: '8" Globe Valve', type: 'Globe Valve', size: '8"', quantity: 14 },
      { unitId: 'unit-001', name: 'RF Flange 12" 300#', type: 'Raised Face Flange', size: '12"', quantity: 24 },
      { unitId: 'unit-004', name: '24" Gate Valve', type: 'Gate Valve', size: '24"', quantity: 4 },
      { unitId: 'unit-004', name: 'RTJ Flange 24" 600#', type: 'Ring Type Joint Flange', size: '24"', quantity: 8 },
      { unitId: 'unit-014', name: 'Subsea Ball Valve 10"', type: 'Ball Valve', size: '10"', quantity: 8 },
      { unitId: 'unit-014', name: 'Subsea Connector Hub', type: 'Clamp Connector', size: '10"', quantity: 4 },
    ],
  });
  console.log('  ✅ Sites, areas, units, and equipment created');

  // ================ DAILY LOGS ================
  await prisma.dailyToolLog.createMany({
    data: [
      { issuedEquipmentId: 'iss-002', jobId: 'job-001', itemId: 'itm-006', date: '2024-03-15', time: '06:30', personId: 'per-003', siteUnitId: 'unit-001', action: 'Checkout', notes: 'CDU atmospheric column flange re-torquing' },
      { issuedEquipmentId: 'iss-004', jobId: 'job-001', itemId: 'itm-010', date: '2024-03-15', time: '07:00', personId: 'per-006', siteUnitId: 'unit-004', action: 'Checkout', notes: 'FCC reactor head bolt tensioning — start of shift' },
      { issuedEquipmentId: 'iss-002', jobId: 'job-001', itemId: 'itm-006', date: '2024-03-15', time: '17:45', personId: 'per-003', siteUnitId: 'unit-001', action: 'Return', notes: 'Completed 12 flanges on CDU-1, returning for calibration check' },
      { issuedEquipmentId: 'iss-004', jobId: 'job-001', itemId: 'itm-010', date: '2024-03-15', time: '18:00', personId: 'per-006', siteUnitId: 'unit-004', action: 'Return', notes: 'Reactor head 24 of 48 bolts tensioned, will continue tomorrow' },
      { issuedEquipmentId: 'iss-002', jobId: 'job-001', itemId: 'itm-006', date: '2024-03-16', time: '06:15', personId: 'per-004', siteUnitId: 'unit-002', action: 'Checkout', notes: 'Heat exchanger tube sheet bolting' },
      { issuedEquipmentId: 'iss-004', jobId: 'job-001', itemId: 'itm-010', date: '2024-03-16', time: '06:30', personId: 'per-006', siteUnitId: 'unit-004', action: 'Checkout', notes: 'Continuing FCC reactor head tensioning' },
    ],
  });
  console.log('  ✅ 6 daily logs created');

  // ================ DAMAGE REPORTS ================
  await prisma.damageReport.createMany({
    data: [
      {
        id: 'dmg-001', issuedEquipmentId: 'iss-003', itemId: 'itm-016', jobId: 'job-001',
        reportedBy: 'per-004', reportDate: '2024-03-20',
        description: 'Air pump motor seized during operation on platform. Excessive vibration noted before failure. Oil leak from main seal.',
        severity: 'Major', recommendation: 'Repair',
        assessedBy: 'per-002', assessmentDate: '2024-03-21',
        assessmentNotes: 'Motor bearings failed due to salt water ingress. Seal replacement and motor rewind required. Pump body intact.',
        estimatedRepairCost: 2800,
        managerApproval: { managerId: 'per-001', date: '2024-03-22', action: 'Approve', notes: 'Approved — proceed with repair at Gulf Coast Hydraulics' },
        repairOrder: { shop: 'Gulf Coast Hydraulics', sentDate: '2024-03-23', expectedDate: '2024-04-10' },
        status: 'In Repair',
      },
      {
        id: 'dmg-002', issuedEquipmentId: 'iss-002', itemId: 'itm-010', jobId: 'job-001',
        reportedBy: 'per-003', reportDate: '2024-03-18',
        description: 'Tensioner piston cracked during high-pressure operation at 1450 bar. Complete hydraulic failure. Cannot hold pressure.',
        severity: 'Critical', recommendation: 'Scrap',
        assessedBy: 'per-002', assessmentDate: '2024-03-19',
        assessmentNotes: 'Piston bore scored beyond repair tolerance. Cylinder body stress fractures visible under dye penetrant test. Seals and small fittings salvageable.',
        estimatedRepairCost: 8500, scrapValue: 1200,
        status: 'Pending Approval',
      },
      {
        id: 'dmg-003', issuedEquipmentId: 'iss-007', itemId: 'itm-018', jobId: 'job-002',
        reportedBy: 'per-006', reportDate: '2024-03-25',
        description: 'High pressure hose outer sheath abraded through at 3m mark. Inner braid exposed. Minor weep under pressure.',
        severity: 'Minor', recommendation: 'Pending',
        status: 'Reported',
      },
    ],
  });
  console.log('  ✅ 3 damage reports created');

  console.log('🎉 Seed complete!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
