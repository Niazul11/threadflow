# ThreadFlow

A full-stack Garment Manufacturing & Export Management System for Bangladesh-based RMG factories.

## Overview

ThreadFlow is an enterprise-style ERP platform designed to manage the garment export lifecycle from buyer orders and merchandising to production, quality control, inventory, payroll, and shipment tracking.

## Core Modules

- Buyer & Purchase Order Management
- Style, BOM & Costing
- Sample & Tech Pack Management
- T&A & Production Planning
- Cutting, Sewing & Finishing
- Quality Control & AQL Inspection
- Procurement & Inventory
- Shipment & Export Documentation
- HR, Attendance & Payroll
- Reports & Analytics
- External Buyer Portal
- Role-Based Access Control

## Tech Stack

- React
- TypeScript
- Vite
- Express.js
- PostgreSQL
- Prisma
- Firebase Authentication
- Tailwind CSS
- Recharts
- Zod
- Firebase Storage
- jsPDF / ExcelJS

## Architecture

```text
React / Vite
      ↓
Express REST API
      ↓
Authentication & RBAC
      ↓
Prisma ORM
      ↓
PostgreSQL