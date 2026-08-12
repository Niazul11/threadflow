import { prisma } from './db.js';
import bcrypt from 'bcryptjs';

export async function seedDatabase() {
  const userCount = await prisma.user.count();
  if (userCount > 0) {
    console.log('Database already populated. Skipping seed.');
    return;
  }

  console.log('Seeding ThreadFlow Bangladesh RMG ERP Database...');

  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Seed Buyers
  const b1 = await prisma.buyer.create({
    data: {
      id: 'BUY-001',
      name: 'Nordic Trend AB',
      code: 'NORDIC-SE',
      country: 'Sweden',
      contactEmail: 'sourcing@nordictrend.se',
      contactPhone: '+46 8 123 4567',
      address: 'Kungsgatan 44, Stockholm, Sweden',
      activeOrdersCount: 3,
      rating: 4.9,
    },
  });

  const b2 = await prisma.buyer.create({
    data: {
      id: 'BUY-002',
      name: 'Urban Aura Fashion Ltd',
      code: 'URBAN-UK',
      country: 'United Kingdom',
      contactEmail: 'import@urbanaura.co.uk',
      contactPhone: '+44 20 7946 0912',
      address: '22 Regent Street, London W1B 5RL, UK',
      activeOrdersCount: 2,
      rating: 4.8,
    },
  });

  const b3 = await prisma.buyer.create({
    data: {
      id: 'BUY-003',
      name: 'Meridian Apparel Group',
      code: 'MERIDIAN-US',
      country: 'United States',
      contactEmail: 'po@meridianapparel.com',
      contactPhone: '+1 212 555 0198',
      address: '745 Fifth Avenue, New York, NY 10151, USA',
      activeOrdersCount: 2,
      rating: 4.7,
    },
  });

  const b4 = await prisma.buyer.create({
    data: {
      id: 'BUY-004',
      name: 'BlueLeaf Kids Wear',
      code: 'BLUELEAF-NL',
      country: 'Netherlands',
      contactEmail: 'purchasing@blueleafkids.nl',
      contactPhone: '+31 20 555 1234',
      address: 'Keizersgracht 421, Amsterdam, Netherlands',
      activeOrdersCount: 1,
      rating: 5.0,
    },
  });

  // 2. Seed Users & RBAC
  await prisma.user.createMany({
    data: [
      {
        id: 'USR-001',
        name: 'Tareq Rahman',
        email: 'admin@threadflow.com',
        passwordHash,
        role: 'super_admin',
        department: 'Executive Board (Dhaka HQ)',
      },
      {
        id: 'USR-002',
        name: 'Sultana Parveen',
        email: 'merchandiser@threadflow.com',
        passwordHash,
        role: 'merchandiser',
        department: 'Commercial Merchandising',
      },
      {
        id: 'USR-003',
        name: 'Rafiqul Islam',
        email: 'planner@threadflow.com',
        passwordHash,
        role: 'production_planner',
        department: 'IE & Production Planning',
      },
      {
        id: 'USR-004',
        name: 'Kabir Hossain',
        email: 'supervisor@threadflow.com',
        passwordHash,
        role: 'line_supervisor',
        department: 'Gazipur Unit-1 Floor Sewing',
      },
      {
        id: 'USR-005',
        name: 'Nusrat Jahan',
        email: 'qc@threadflow.com',
        passwordHash,
        role: 'qc_inspector',
        department: 'Quality Assurance & AQL',
      },
      {
        id: 'USR-006',
        name: 'Kamrul Hasan',
        email: 'inventory@threadflow.com',
        passwordHash,
        role: 'store_officer',
        department: 'Fabric & Trims Warehouse',
      },
      {
        id: 'USR-007',
        name: 'Farhana Akter',
        email: 'hr@threadflow.com',
        passwordHash,
        role: 'hr_payroll_officer',
        department: 'HR, Compliance & Payroll',
      },
      {
        id: 'USR-008',
        name: 'Mahbub Alam',
        email: 'finance@threadflow.com',
        passwordHash,
        role: 'finance_officer',
        department: 'Commercial & Export Finance',
      },
      {
        id: 'USR-009',
        name: 'Astrid Lindgren',
        email: 'buyer.nordic@nordictrend.se',
        passwordHash,
        role: 'buyer_user',
        buyerId: b1.id,
        department: 'Nordic Trend Procurement',
      },
      {
        id: 'USR-010',
        name: 'Oliver Smith',
        email: 'buyer.urban@urbanaura.co.uk',
        passwordHash,
        role: 'buyer_user',
        buyerId: b2.id,
        department: 'Urban Aura Sourcing',
      },
    ],
  });

  // 3. Seed Production Lines
  await prisma.productionLine.createMany({
    data: [
      {
        id: 'LINE-01',
        lineCode: 'LINE-A1',
        name: 'Line A1 (Knit T-Shirts)',
        lineManager: 'Kabir Hossain',
        numberOfOperators: 48,
        targetEfficiencyPcs: 1200,
        actualEfficiencyPcs: 1020,
        lineEfficiencyPercentage: 85.0,
        status: 'Active',
      },
      {
        id: 'LINE-02',
        lineCode: 'LINE-A2',
        name: 'Line A2 (Fleece Hoodies)',
        lineManager: 'Mizanur Rahman',
        numberOfOperators: 56,
        targetEfficiencyPcs: 900,
        actualEfficiencyPcs: 710,
        lineEfficiencyPercentage: 78.8,
        status: 'Active',
      },
      {
        id: 'LINE-03',
        lineCode: 'LINE-B1',
        name: 'Line B1 (Polo Shirts)',
        lineManager: 'Shahadat Hossain',
        numberOfOperators: 50,
        targetEfficiencyPcs: 1000,
        actualEfficiencyPcs: 820,
        lineEfficiencyPercentage: 82.0,
        status: 'Active',
      },
      {
        id: 'LINE-04',
        lineCode: 'LINE-B2',
        name: 'Line B2 (Woven Chino Pants)',
        lineManager: 'Delwar Hossain',
        numberOfOperators: 64,
        targetEfficiencyPcs: 800,
        actualEfficiencyPcs: 580,
        lineEfficiencyPercentage: 72.5,
        status: 'Active',
      },
      {
        id: 'LINE-05',
        lineCode: 'LINE-C1',
        name: 'Line C1 (Kids Rompers)',
        lineManager: 'Anowar Ali',
        numberOfOperators: 42,
        targetEfficiencyPcs: 1100,
        actualEfficiencyPcs: 890,
        lineEfficiencyPercentage: 80.9,
        status: 'Active',
      },
    ],
  });

  // 4. Seed Styles
  const s1 = await prisma.style.create({
    data: {
      id: 'STY-2026-001',
      styleNumber: 'STY-2026-101',
      styleName: 'Organic Cotton Crewneck Tee',
      garmentType: 'Knit T-Shirt',
      category: 'Knitwear',
      smv: 12.5,
      fabricComposition: '100% Organic Combed Cotton Single Jersey (180 GSM)',
      buyerId: b1.id,
      buyerName: b1.name,
      status: 'Active',
    },
  });

  const s2 = await prisma.style.create({
    data: {
      id: 'STY-2026-002',
      styleNumber: 'STY-2026-102',
      styleName: 'Brushed Fleece Pullover Hoodie',
      garmentType: 'Heavy Fleece Hoodie',
      category: 'Sweatshirts',
      smv: 24.0,
      fabricComposition: '80% Cotton / 20% Polyester CVC Fleece (320 GSM)',
      buyerId: b2.id,
      buyerName: b2.name,
      status: 'Active',
    },
  });

  const s3 = await prisma.style.create({
    data: {
      id: 'STY-2026-003',
      styleNumber: 'STY-2026-103',
      styleName: 'Pique Polo Shirt w/ Rib Collar',
      garmentType: 'Polo Shirt',
      category: 'Knitwear',
      smv: 16.0,
      fabricComposition: '100% Cotton Pique Mesh (220 GSM)',
      buyerId: b3.id,
      buyerName: b3.name,
      status: 'Active',
    },
  });

  const s4 = await prisma.style.create({
    data: {
      id: 'STY-2026-004',
      styleNumber: 'STY-2026-104',
      styleName: 'Stretch Cotton Chino Pants',
      garmentType: 'Woven Pants',
      category: 'Bottoms',
      smv: 28.5,
      fabricComposition: '98% Cotton / 2% Elastane Twill (260 GSM)',
      buyerId: b1.id,
      buyerName: b1.name,
      status: 'Active',
    },
  });

  // 5. Seed Costings
  await prisma.costing.createMany({
    data: [
      {
        styleId: s1.id,
        fabricCost: 1.85,
        trimCost: 0.35,
        cmCost: 0.95,
        washingCost: 0.15,
        commercialCost: 0.20,
        profitMarginPercent: 12.0,
        fobPrice: 3.92,
        currency: 'USD',
      },
      {
        styleId: s2.id,
        fabricCost: 4.80,
        trimCost: 0.90,
        cmCost: 2.10,
        washingCost: 0.40,
        commercialCost: 0.45,
        profitMarginPercent: 14.0,
        fobPrice: 9.86,
        currency: 'USD',
      },
    ],
  });

  // 6. Seed BOM Items
  await prisma.bomItem.createMany({
    data: [
      {
        styleId: s1.id,
        itemName: '100% Organic Cotton Single Jersey 180 GSM',
        category: 'Fabric',
        itemCode: 'FAB-SJ-180',
        supplier: 'Epyllion Textiles Ltd (Gazipur)',
        consumption: 0.22,
        unit: 'KG/Pcs',
        wastagePercent: 5.0,
        unitCost: 480.0,
        currency: 'BDT',
        status: 'In Stock',
      },
      {
        styleId: s1.id,
        itemName: 'Core Spun Sewing Thread 40/2 (Matching Navy)',
        category: 'Trims',
        itemCode: 'TRM-THR-402',
        supplier: 'Coats Bangladesh Ltd (Chittagong)',
        consumption: 120.0,
        unit: 'Meters/Pcs',
        wastagePercent: 3.0,
        unitCost: 0.85,
        currency: 'BDT',
        status: 'In Stock',
      },
      {
        styleId: s2.id,
        itemName: 'CVC Brushed Fleece 320 GSM',
        category: 'Fabric',
        itemCode: 'FAB-FLC-320',
        supplier: 'Square Textiles Ltd (Savar)',
        consumption: 0.55,
        unit: 'KG/Pcs',
        wastagePercent: 6.0,
        unitCost: 620.0,
        currency: 'BDT',
        status: 'In Stock',
      },
      {
        styleId: s2.id,
        itemName: 'YKK Antique Brass Metal Zipper #5 (65cm)',
        category: 'Trims',
        itemCode: 'TRM-ZIP-YKK5',
        supplier: 'YKK Bangladesh Ltd (Dhaka EPZ)',
        consumption: 1.0,
        unit: 'Pcs',
        wastagePercent: 1.0,
        unitCost: 82.0,
        currency: 'BDT',
        status: 'In Stock',
      },
    ],
  });

  // 7. Seed Orders & Items
  const o1 = await prisma.order.create({
    data: {
      id: 'ORD-2026-001',
      poNumber: 'PO-2026-8801',
      buyerId: b1.id,
      buyerName: b1.name,
      styleId: s1.id,
      styleName: s1.styleName,
      styleNumber: s1.styleNumber,
      colorway: 'Navy Blue / Heather Grey',
      orderDate: '2026-07-01',
      shipDate: '2026-08-25',
      totalQuantity: 25000,
      completedQuantity: 18500,
      passedQcQuantity: 18200,
      shippedQuantity: 0,
      unitPrice: 3.92,
      currency: 'USD',
      totalAmount: 98000.0,
      status: 'In Production',
      delayRisk: 'Low',
      delayDaysEstimate: 0,
      portOfLoading: 'Chattogram Sea Port',
      destinationPort: 'Gothenburg, Sweden',
      allocatedLineId: 'LINE-01',
    },
  });

  const o2 = await prisma.order.create({
    data: {
      id: 'ORD-2026-002',
      poNumber: 'PO-2026-8802',
      buyerId: b2.id,
      buyerName: b2.name,
      styleId: s2.id,
      styleName: s2.styleName,
      styleNumber: s2.styleNumber,
      colorway: 'Charcoal Black',
      orderDate: '2026-07-05',
      shipDate: '2026-09-02',
      totalQuantity: 12000,
      completedQuantity: 4200,
      passedQcQuantity: 4100,
      shippedQuantity: 0,
      unitPrice: 9.86,
      currency: 'USD',
      totalAmount: 118320.0,
      status: 'In Production',
      delayRisk: 'Medium',
      delayDaysEstimate: 2,
      portOfLoading: 'Chattogram Sea Port',
      destinationPort: 'Felixstowe, UK',
      allocatedLineId: 'LINE-02',
    },
  });

  const o3 = await prisma.order.create({
    data: {
      id: 'ORD-2026-003',
      poNumber: 'PO-2026-8803',
      buyerId: b3.id,
      buyerName: b3.name,
      styleId: s3.id,
      styleName: s3.styleName,
      styleNumber: s3.styleNumber,
      colorway: 'White / Navy Stripes',
      orderDate: '2026-07-10',
      shipDate: '2026-09-15',
      totalQuantity: 18000,
      completedQuantity: 0,
      passedQcQuantity: 0,
      shippedQuantity: 0,
      unitPrice: 5.20,
      currency: 'USD',
      totalAmount: 93600.0,
      status: 'Cutting',
      delayRisk: 'Low',
      delayDaysEstimate: 0,
      portOfLoading: 'Chattogram Sea Port',
      destinationPort: 'Port of Newark, USA',
      allocatedLineId: 'LINE-03',
    },
  });

  // Seed OrderItems
  await prisma.orderItem.createMany({
    data: [
      { orderId: o1.id, colorway: 'Navy Blue', size: 'S', quantity: 5000 },
      { orderId: o1.id, colorway: 'Navy Blue', size: 'M', quantity: 8000 },
      { orderId: o1.id, colorway: 'Navy Blue', size: 'L', quantity: 7000 },
      { orderId: o1.id, colorway: 'Navy Blue', size: 'XL', quantity: 5000 },
      { orderId: o2.id, colorway: 'Charcoal Black', size: 'M', quantity: 4000 },
      { orderId: o2.id, colorway: 'Charcoal Black', size: 'L', quantity: 5000 },
      { orderId: o2.id, colorway: 'Charcoal Black', size: 'XL', quantity: 3000 },
    ],
  });

  // 8. Seed T&A Events
  await prisma.taEvent.createMany({
    data: [
      {
        orderId: o1.id,
        poNumber: o1.poNumber,
        milestoneName: 'Order Deposit Received',
        plannedDate: '2026-07-02',
        actualDate: '2026-07-02',
        status: 'Completed',
        responsibleDepartment: 'Finance & Commercial',
      },
      {
        orderId: o1.id,
        poNumber: o1.poNumber,
        milestoneName: 'PP Sample Approval',
        plannedDate: '2026-07-12',
        actualDate: '2026-07-11',
        status: 'Completed',
        responsibleDepartment: 'Merchandising',
      },
      {
        orderId: o1.id,
        poNumber: o1.poNumber,
        milestoneName: 'Bulk Fabric Delivery at Gazipur',
        plannedDate: '2026-07-20',
        actualDate: '2026-07-19',
        status: 'Completed',
        responsibleDepartment: 'Store / Inventory',
      },
      {
        orderId: o1.id,
        poNumber: o1.poNumber,
        milestoneName: 'Bulk Cutting Completion',
        plannedDate: '2026-07-28',
        actualDate: '2026-07-27',
        status: 'Completed',
        responsibleDepartment: 'Cutting Floor',
      },
      {
        orderId: o1.id,
        poNumber: o1.poNumber,
        milestoneName: 'Sewing Target 80% Achieved',
        plannedDate: '2026-08-15',
        actualDate: null,
        status: 'In Progress',
        responsibleDepartment: 'Line A1 Supervisor',
      },
      {
        orderId: o1.id,
        poNumber: o1.poNumber,
        milestoneName: 'Final AQL 2.5 Inspection',
        plannedDate: '2026-08-22',
        actualDate: null,
        status: 'Pending',
        responsibleDepartment: 'Quality Assurance',
      },
      {
        orderId: o1.id,
        poNumber: o1.poNumber,
        milestoneName: 'Ex-Factory Container Loading',
        plannedDate: '2026-08-25',
        actualDate: null,
        status: 'Pending',
        responsibleDepartment: 'Commercial Logistics',
      },
    ],
  });

  // 9. Seed Samples
  await prisma.sample.create({
    data: {
      id: 'SMP-2026-001',
      styleId: s1.id,
      styleNumber: s1.styleNumber,
      poNumber: o1.poNumber,
      buyerName: b1.name,
      sampleType: 'PP Sample',
      garmentSize: 'M',
      colorway: 'Navy Blue',
      submissionDate: '2026-07-08',
      status: 'Approved',
      version: 1,
      approvalDate: '2026-07-11',
      commentsJson: JSON.stringify([
        {
          id: 'C-01',
          authorName: 'Astrid Lindgren',
          authorRole: 'Buyer Representative',
          createdAt: '2026-07-11 10:15',
          text: 'Fit and neck rib tension approved without comments. Proceed to bulk cutting.',
        },
      ]),
    },
  });

  // 10. Seed Inventory
  await prisma.inventoryItem.createMany({
    data: [
      {
        itemCode: 'FAB-SJ-180-NVY',
        name: 'Organic Cotton Single Jersey 180 GSM (Navy)',
        category: 'Fabric',
        fabricType: 'Knit Single Jersey',
        color: 'Navy Blue',
        currentStock: 4850.0,
        minStockLevel: 1000.0,
        unit: 'KG',
        location: 'Bay A-12, Gazipur Main Fabric Warehouse',
        unitValue: 480.0,
        currency: 'BDT',
      },
      {
        itemCode: 'FAB-FLC-320-BLK',
        name: 'CVC Heavy Fleece 320 GSM (Charcoal)',
        category: 'Fabric',
        fabricType: 'Fleece',
        color: 'Charcoal Black',
        currentStock: 3200.0,
        minStockLevel: 800.0,
        unit: 'KG',
        location: 'Bay B-04, Gazipur Main Fabric Warehouse',
        unitValue: 620.0,
        currency: 'BDT',
      },
      {
        itemCode: 'TRM-BTN-REC-15',
        name: 'Recycled Polyester Buttons 15mm',
        category: 'Trims',
        fabricType: null,
        color: 'Off-White',
        currentStock: 85000.0,
        minStockLevel: 20000.0,
        unit: 'Pcs',
        location: 'Trims Cage 3, Row B',
        unitValue: 2.2,
        currency: 'BDT',
      },
    ],
  });

  // 11. Seed Cutting & Sewing & QC
  await prisma.cuttingReport.create({
    data: {
      date: '2026-08-10',
      poNumber: o1.poNumber,
      styleNumber: s1.styleNumber,
      layNumber: 12,
      totalPlies: 120,
      cutQuantity: 1440,
      rejectedQuantity: 12,
      supervisor: 'Anwar Hossain',
    },
  });

  await prisma.sewingEntry.createMany({
    data: [
      {
        date: '2026-08-11',
        lineCode: 'LINE-A1',
        poNumber: o1.poNumber,
        styleNumber: s1.styleNumber,
        hourlyOutputPcs: 130,
        totalDailyPcs: 1040,
        targetPcs: 1200,
        efficiencyPercentage: 86.6,
        supervisor: 'Kabir Hossain',
      },
      {
        date: '2026-08-11',
        lineCode: 'LINE-A2',
        poNumber: o2.poNumber,
        styleNumber: s2.styleNumber,
        hourlyOutputPcs: 88,
        totalDailyPcs: 704,
        targetPcs: 900,
        efficiencyPercentage: 78.2,
        supervisor: 'Mizanur Rahman',
      },
    ],
  });

  await prisma.qcInspection.create({
    data: {
      date: '2026-08-11',
      poNumber: o1.poNumber,
      lineCode: 'LINE-A1',
      inspectionType: 'End-of-Line Check',
      sampleSize: 315,
      totalDefects: 8,
      result: 'Pass',
      majorDefects: 6,
      minorDefects: 2,
      criticalDefects: 0,
      inspector: 'Nusrat Jahan',
    },
  });

  // 12. Seed Employees & Attendance & Payroll (in BDT)
  await prisma.employee.createMany({
    data: [
      {
        employeeId: 'EMP-1001',
        name: 'Abdul Latif',
        designation: 'Senior Sewing Operator',
        department: 'Sewing Floor Unit-1',
        joinDate: '2021-03-15',
        salary: 18500.0,
        currency: 'BDT',
        status: 'Active',
        lineCode: 'LINE-A1',
        phone: '+880 1711 234567',
      },
      {
        employeeId: 'EMP-1002',
        name: 'Rokeya Begum',
        designation: 'Quality Checker',
        department: 'Quality Control',
        joinDate: '2022-01-10',
        salary: 16200.0,
        currency: 'BDT',
        status: 'Active',
        lineCode: 'LINE-A1',
        phone: '+880 1819 876543',
      },
      {
        employeeId: 'EMP-1003',
        name: 'Jasim Uddin',
        designation: 'Cutting Master',
        department: 'Cutting Section',
        joinDate: '2020-08-01',
        salary: 24000.0,
        currency: 'BDT',
        status: 'Active',
        lineCode: null,
        phone: '+880 1912 345678',
      },
    ],
  });

  await prisma.attendance.createMany({
    data: [
      {
        date: '2026-08-11',
        employeeId: 'EMP-1001',
        employeeName: 'Abdul Latif',
        department: 'Sewing Floor Unit-1',
        status: 'Present',
        checkIn: '07:55 AM',
        checkOut: '06:00 PM',
        overtimeHours: 2.0,
      },
      {
        date: '2026-08-11',
        employeeId: 'EMP-1002',
        employeeName: 'Rokeya Begum',
        department: 'Quality Control',
        status: 'Present',
        checkIn: '07:58 AM',
        checkOut: '06:00 PM',
        overtimeHours: 2.0,
      },
    ],
  });

  await prisma.payroll.createMany({
    data: [
      {
        monthYear: '2026-07',
        employeeId: 'EMP-1001',
        employeeName: 'Abdul Latif',
        department: 'Sewing Floor Unit-1',
        basicSalary: 18500.0,
        allowances: 3500.0,
        overtimePay: 4200.0,
        deductions: 500.0,
        netPay: 25700.0,
        currency: 'BDT',
        paymentStatus: 'Paid',
      },
      {
        monthYear: '2026-07',
        employeeId: 'EMP-1002',
        employeeName: 'Rokeya Begum',
        department: 'Quality Control',
        basicSalary: 16200.0,
        allowances: 3000.0,
        overtimePay: 3800.0,
        deductions: 400.0,
        netPay: 22600.0,
        currency: 'BDT',
        paymentStatus: 'Paid',
      },
    ],
  });

  // 13. Seed Compliance
  await prisma.complianceRecord.create({
    data: {
      auditName: 'BSCI Social & Environmental Compliance Audit',
      auditType: 'Social Compliance',
      auditorAgency: 'TÜV Rheinland Bangladesh',
      auditDate: '2026-05-18',
      score: 94.5,
      status: 'Grade A (Compliant)',
      expiryDate: '2027-05-18',
      findings: 'Minor fire exit signage update needed in Annex 2. Corrective action plan submitted and verified.',
    },
  });

  // 14. Seed Audit Logs
  await prisma.auditLog.create({
    data: {
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      userName: 'Tareq Rahman',
      userRole: 'super_admin',
      action: 'System Database Initialized',
      entityType: 'System',
      entityId: 'SYS-INIT',
      details: 'ThreadFlow Garment Manufacturing ERP PostgreSQL database seeded successfully.',
    },
  });

  console.log('ThreadFlow ERP Seed Completed Successfully!');
}
