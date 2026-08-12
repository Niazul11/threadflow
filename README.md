# 🧵 ThreadFlow

### Garment Manufacturing & Export Management System

<p align="left">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma" />
  <img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" />
</p>

> A full-stack ERP-style platform for managing garment manufacturing, production, quality, inventory, HR, and export operations — designed around real-world Bangladesh RMG workflows.

🚀 **LIVE DEMO:** [ThreadFlow on Vercel](https://threadflow-git-main-niazul.vercel.app)

---

## 📌 Overview

**ThreadFlow** is a full-stack garment manufacturing and export management system that brings multiple factory operations into a single centralized platform.

It connects the operational journey from **buyer order intake → merchandising → procurement → production → quality control → inventory → shipment** while providing role-based access for different departments.

The system is designed to model realistic workflows commonly found in Bangladesh's export-oriented **Ready-Made Garments (RMG)** industry.

### Core Operational Areas

- 🧾 Merchandising & Commercial
- 📦 Purchase Orders
- 💰 Costing & FOB Pricing
- 🧵 Style & BOM Management
- 🛒 Procurement
- 🏭 Production
- 📊 Production Planning
- 🔍 Quality Control
- 📋 Inventory & Stores
- 👥 HR & Payroll
- 🚢 Shipment & Export
- 🌐 External Buyer Portal

---

## 🔄 Core Manufacturing Workflow

```text
Buyer
  │
  ▼
Purchase Order
  │
  ▼
Style / BOM / Costing
  │
  ▼
Sample & Tech Pack
  │
  ▼
Procurement
  │
  ▼
Inventory
  │
  ▼
Production Planning
  │
  ▼
Cutting
  │
  ▼
Sewing
  │
  ▼
Finishing
  │
  ▼
Quality Control
  │
  ▼
Packing
  │
  ▼
Shipment
````

ThreadFlow follows this workflow as a connected operational pipeline rather than treating each department as an isolated module.

---

# ✨ Features

## 🧾 Commercial & Merchandising

* Buyer management
* Purchase order management
* Size × color quantity matrix
* Style management
* BOM management
* Sample tracking
* Tech pack versioning
* Garment costing
* FOB pricing
* Approval workflows
* Order status tracking

---

## 🏭 Production Management

* Time & Action (T&A) planning
* Production line allocation
* Capacity planning
* Cutting reports
* Daily sewing production entry
* Finishing & packing tracking
* Planned vs. actual production
* Line efficiency monitoring
* Production progress tracking

---

## 🔍 Quality Control

* Inline QC inspection
* Final inspection
* AQL-based inspection
* Defect recording
* Rework tracking
* Rejection tracking
* Root-cause analysis
* Quality performance analytics

---

## 📦 Supply Chain & Inventory

* Supplier management
* Procurement management
* Goods receiving
* Fabric inventory
* Trims inventory
* Fabric lot / roll tracking
* Inventory transactions
* Stock movement tracking
* Low-stock alerts
* Inventory status monitoring

---

## 🚢 Shipment & Export

* Shipment booking
* Container tracking
* Vessel tracking
* Air Waybill references
* Packing list management
* Commercial invoice references
* Ex-factory tracking
* Shipment status
* Shipment performance monitoring

---

## 👥 HR & Payroll

* Employee management
* Department assignment
* Production line assignment
* Attendance management
* Overtime tracking
* Incentive management
* Payroll processing
* Employee records

---

## 🌐 Buyer Portal

ThreadFlow also provides a restricted external buyer experience.

Buyers can access only information associated with their organization.

### Buyer capabilities

* Buyer-specific order visibility
* Sample approval tracking
* Shipment tracking
* Order status visibility
* Restricted external access
* Server-side tenant/data isolation

---

# 👤 User Roles

| Role                          | Responsibility                            |
| ----------------------------- | ----------------------------------------- |
| **Super Admin**               | Full system administration                |
| **Merchandiser**              | Buyers, orders, styles, samples & costing |
| **Production Planner**        | T&A, capacity & production planning       |
| **Line Supervisor**           | Floor-level production entry              |
| **QC Inspector**              | Inspection, defects & rework              |
| **Store / Inventory Officer** | Procurement & stock operations            |
| **HR & Payroll Officer**      | Employees, attendance & payroll           |
| **Finance Officer**           | Costing & financial operations            |
| **External Buyer**            | Restricted buyer portal access            |

---

# 🏗️ System Architecture

```text
┌─────────────────────────────────┐
│       React + TypeScript        │
│              Vite               │
└────────────────┬────────────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│         Express REST API        │
│         Auth + RBAC + API       │
└────────────────┬────────────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│            Prisma ORM           │
└────────────────┬────────────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│       PostgreSQL / Neon         │
└─────────────────────────────────┘
```

The application follows a layered architecture where the React client communicates with the Express API, while Prisma manages relational database access to PostgreSQL.

---

# 🛠️ Tech Stack

| Category               | Technology         |
| ---------------------- | ------------------ |
| **Frontend**           | React + TypeScript |
| **Build Tool**         | Vite               |
| **Styling**            | Tailwind CSS       |
| **Backend**            | Node.js + Express  |
| **API Architecture**   | REST               |
| **Database**           | PostgreSQL         |
| **Database Hosting**   | Neon PostgreSQL    |
| **ORM**                | Prisma             |
| **Authentication**     | JWT                |
| **Validation**         | Zod                |
| **Charts & Analytics** | Recharts           |
| **File Storage**       | Firebase Storage   |
| **Reports**            | jsPDF + ExcelJS    |
| **Version Control**    | Git + GitHub       |
| **Deployment**         | Vercel             |

---

# 🔐 Security

Security is handled primarily at the server/API layer rather than relying only on frontend restrictions.

ThreadFlow implements:

* 🔑 Server-side authentication
* 🛡️ Server-side Role-Based Access Control (RBAC)
* 🔒 Protected API endpoints
* 👤 Buyer-specific data isolation
* ✅ Server-side input validation
* 🌱 Environment-based secrets
* 📝 Audit logging
* 🚫 Restricted internal modules

Sensitive credentials are intentionally excluded from the source repository.

```text
DATABASE_URL
JWT_SECRET
GEMINI_API_KEY
API Keys
Private Service Credentials
```

Environment files such as `.env` and `.env.local` should never be committed to Git.

---

# 🗃️ Data Model

The application is built around relational entities representing the major manufacturing and export processes.

```text
User
Buyer
Order
OrderItem
Style
BomItem
Sample
Costing
Supplier
Procurement
InventoryItem
ProductionLine
TACalendar
CuttingReport
SewingEntry
QcInspection
Shipment
Employee
Attendance
Payroll
ComplianceRecord
AuditLog
```

**PostgreSQL** acts as the runtime source of truth, while **Prisma ORM** provides structured relational data access.

---

# 🇧🇩 Bangladesh RMG Context

ThreadFlow is specifically modeled around an export-oriented **Bangladesh Ready-Made Garments (RMG)** environment.

The system supports workflows involving:

* Knit garments
* Woven garments
* Merchandising
* Time & Action (T&A)
* Sewing-line management
* Fabric & trims
* Factory stores
* Production planning
* Quality control
* HR & payroll
* Export operations
* Chattogram shipment workflows

### Currency Support

Internal factory financial values primarily use:

**BDT (৳)**

Export-related transactions can support international currencies such as:

* USD ($)
* EUR (€)
* GBP (£)

---

# 📊 Management Dashboard

The management dashboard provides a centralized operational view of factory performance.

### Key KPIs

* 📦 Active orders
* 🏭 Production output
* ⚙️ Line efficiency
* 🚢 On-time shipment performance
* 🔍 QC defect rate
* 📉 Inventory alerts
* 📅 T&A milestones
* 🚢 Shipment status
* ⚠️ Orders at risk

Dashboard metrics are derived from application data rather than static presentation values.

---

# 📁 Project Structure

```text
threadflow/
├── assets/
├── prisma/
├── src/
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── README.md
├── server.ts
├── tsconfig.json
└── vite.config.ts
```

---

# 🚀 Getting Started

## Prerequisites

Make sure the following are installed:

* Node.js
* Git
* PostgreSQL-compatible database

---

## 1. Clone the Repository

```bash
git clone https://github.com/Niazul11/ThreadFlow.git
cd ThreadFlow
npm install
```

---

## 2. Configure Environment Variables

Create a `.env` file based on `.env.example`.

```env
DATABASE_URL=
JWT_SECRET=
GEMINI_API_KEY=
APP_URL=
```

> ⚠️ Never commit `.env` or `.env.local` to the repository.

---

## 3. Setup the Database

Generate the Prisma client and apply the database schema:

```bash
npx prisma generate
npx prisma migrate dev
npx prisma db seed
```

---

## 4. Start Development Server

```bash
npm run dev
```

---

## 5. Build for Production

```bash
npm run build
```

---

# 🧪 Verification & Testing

The application has been tested against the configured **Neon PostgreSQL** database.

### Verified Areas

* ✅ PostgreSQL connectivity
* ✅ Prisma database access
* ✅ Persistent CRUD operations
* ✅ Authentication
* ✅ Server-side RBAC
* ✅ Buyer data isolation
* ✅ Buyer management
* ✅ Purchase orders
* ✅ Styles & BOM
* ✅ Production workflows
* ✅ Quality control
* ✅ Inventory
* ✅ Shipment management
* ✅ HR & Payroll
* ✅ TypeScript checks
* ✅ Production build

A real database **write → read persistence test** was also performed against PostgreSQL to verify that application data persists beyond the frontend session.

---

# 🌐 Live Demo

### 🚀 Production Application

**ThreadFlow is deployed on Vercel:**

[Open ThreadFlow — Production App](https://threadflow-git-main-niazul.vercel.app?utm_source=chatgpt.com)

```text
https://threadflow-git-main-niazul.vercel.app
```

> The production deployment connects to the application's configured backend and PostgreSQL environment.

---

# ⚠️ Disclaimer

ThreadFlow is a **portfolio/academic software project** created to model realistic garment manufacturing and export workflows.

It is **not**:

* An official ERP product
* A certified compliance platform
* An official customs system
* A production system operated by a real garment manufacturer
* Affiliated with any real buyer, factory, or organization

All demo companies, users, orders, employees, and operational records are fictional.

---

# 👨‍💻 Author

## Md. Niazul Islam Naim

**Computer Science & Engineering**
Bangladesh

### 🔗 Connect

* 🐙 **GitHub:** [Niazul11](https://github.com/Niazul11?utm_source=chatgpt.com)
* 🚀 **Live Application:** [ThreadFlow on Vercel](https://threadflow-git-main-niazul.vercel.app?utm_source=chatgpt.com)

---

<p align="center">

### 🧵 ThreadFlow

**From Order to Shipment — One Connected Workflow.**

Built to model the operational reality of modern garment manufacturing.

</p>
```
