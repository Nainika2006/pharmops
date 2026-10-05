# 💊 PharmaOps — Pharmacy Operations Management System

PharmaOps is a full-stack pharmacy operations management prototype designed to bring **inventory, billing, store operations, alerts, reporting, and AI-assisted insights** into one responsive web application.

The project is built with a **React + TypeScript frontend**, a **FastAPI backend**, and a **PostgreSQL database design** for core pharmacy entities and workflows.

> **Project status:** The current frontend is primarily a functional UI/workflow prototype using mock data for several screens. The FastAPI backend structure and PostgreSQL schema are implemented for the corresponding modules, while complete frontend-to-backend integration is still in progress.

🌐 **Live Demo:** https://pharmnet.netlify.app/  
💻 **Repository:** https://github.com/Nainika2006/pharmops

---

## 📌 Project Overview

PharmaOps models the day-to-day operations of a multi-store pharmacy chain.

The application focuses on:

- Inventory and stock management
- Pharmacy billing / POS workflows
- Inter-store stock transfers
- Role-based access
- Low-stock and operational alerts
- Sales and inventory reporting
- AI-assisted insights as a prototype

The system is designed around a pharmacy environment where the same product can be stocked across multiple stores and may have different batches, quantities, expiry dates, and reorder levels.

---

## ✨ Key Features

### 🔐 Authentication & Role-Based Access

The application includes role-based workflows for:

- 👨‍💼 Admin
- 🧑‍💼 Branch Supervisor
- 👩‍⚕️ Pharmacist
- 🛒 Sales Associate

The frontend includes protected routes and role-aware navigation. Authentication is currently implemented as a prototype/mock flow on the frontend.

### 📦 Inventory Management

- Product and SKU management
- Store-wise inventory
- Batch and expiry tracking
- Stock quantity and reorder levels
- Low-stock alerts
- Inter-store stock transfers
- Transfer approval workflow

### 🧾 Billing / POS

- Point-of-sale billing workflow
- Product selection
- Quantity management
- Invoice-oriented sales flow
- Tax-related fields and calculations

### 📊 Dashboard & Reporting

- Sales trends
- Store performance
- Inventory information
- Top-product views
- Operational dashboards
- Reports and analytics screens

### 🚨 Alerts

The system models alerts for operational conditions such as low stock and inventory-related issues.

### 🤖 AI-Assisted Insights

The project includes an **AI/analytics prototype layer** for demonstrating:

- Demand forecasting concepts
- Inventory anomaly detection
- Natural-language-style queries over business information

> These AI features are currently prototype/mock functionality. No production-trained ML model or production LLM service is claimed in the current version.

---

## 🏗️ Architecture

The project is organized as a modular full-stack application:

~~~text
                         PharmaOps
                            |
              +-------------+-------------+
              |                           |
       React + TypeScript            FastAPI Backend
          Frontend                       |
              |                     API Modules
        Mock / UI Data             /    |    |    \
              |                  Auth Inventory Billing
              |                       Reports / AI
              |                           |
              +---------------------------+
                                          |
                                    PostgreSQL
                                    Database Schema
~~~

### Frontend

- React
- TypeScript
- Vite
- React Router
- React Query
- React Hook Form
- Zod
- Tailwind CSS
- Recharts

### Backend

- Python
- FastAPI
- SQLAlchemy
- REST API structure

### Database

- PostgreSQL
- Relational schema for:
  - Users and roles
  - Stores
  - Products
  - Inventory
  - Sales
  - Sale items
  - Stock transfers
  - Alerts
  - Audit logs
  - Anomaly records

### Development / Deployment

- Docker
- Nginx configuration
- Netlify deployment for the frontend
- Git / GitHub

---

## 🗄️ Database Design

The database separates **product master data** from **store-specific inventory**.

~~~text
Products
   |
   +---- Inventory ---- Store
   |          |
   |          +---- Batch
   |          +---- Quantity
   |          +---- Expiry
   |          +---- Reorder Level
   |
   +---- Sale Items ---- Sales
~~~

### Important design decisions

**Products vs Inventory**

A product is master data, while inventory represents how that product is stocked at a particular store. This allows the same product to exist across multiple stores with different quantities and batches.

**Sales vs Sale Items**

A sale stores transaction-level information, while sale items represent the individual products and quantities included in that sale.

**Indexes**

The schema includes indexes for commonly queried fields such as SKU, category, store/product combinations, expiry, invoice number, store, and sale date.

---

## 🔗 Backend API Structure

The FastAPI application is organized into modules including:

| Module | Purpose |
|---|---|
| /api/v1/auth | Authentication |
| /api/v1/users | User management |
| /api/v1/stores | Store operations |
| /api/v1/inventory | Inventory management |
| /api/v1/billing | Billing and sales |
| /api/v1/reports | Reporting |
| /api/v1/ai | AI/analytics functionality |
| /api/v1/alerts | Operational alerts |

The APIs are designed around REST-style endpoints and JSON-based communication.

---

## 🔒 Security & Access Control

The project is designed with:

- Role-based access control
- Protected frontend routes
- Input validation
- Audit-log support
- Authentication API structure
- Separation of user, store, inventory, and transaction data

The current frontend authentication is a prototype implementation and should not be considered production-grade authentication.

---

## 📈 Scalability Considerations

The database and application structure are designed with multi-store usage in mind.

The project models a target scenario of:

- 45+ stores
- 350+ concurrent users
- 25,000+ SKUs

**Important:** These figures represent the intended/design scenario for the project and have **not been presented as production load-test results**.

---

## 🧠 AI / Analytics Roadmap

The AI layer is intended to support pharmacy decision-making rather than replace human decisions.

Potential use cases include:

1. **Demand Forecasting**
   - Estimate future demand from historical sales data.
   - Support inventory replenishment decisions.

2. **Anomaly Detection**
   - Identify unusual inventory or transaction patterns.
   - Help staff investigate potential mismatches.

3. **Natural Language Queries**
   - Allow users to ask business questions in a more natural way.
   - Convert questions into useful reports or insights.

The current implementation demonstrates these ideas as a prototype rather than a production ML system.

---

## 📁 Project Structure

~~~text
pharmops/
├── Backend/              # FastAPI backend
├── Documents/            # Project documentation
├── public/               # Public frontend assets
├── src/
│   ├── components/       # Reusable UI components
│   ├── pages/            # Application pages
│   ├── contexts/         # Application contexts
│   └── ...
├── database_schema.sql   # PostgreSQL schema
├── docker-compose.yml
├── Dockerfile
├── package.json
├── README.md
└── ...
~~~

---

## 🚀 Running the Frontend Locally

### 1. Clone the repository

~~~bash
git clone https://github.com/Nainika2006/pharmops.git
cd pharmops
~~~

### 2. Install dependencies

~~~bash
npm install
~~~

### 3. Start the development server

~~~bash
npm run dev
~~~

The Vite development server will provide the local application URL.

---

## 🔮 Future Enhancements

- Complete frontend-to-FastAPI integration
- Production authentication and authorization
- Real ML model integration for demand forecasting
- Improved anomaly detection using transaction/inventory data
- Natural-language analytics using an LLM
- Supplier management
- E-prescription integration
- Mobile application
- Offline-first support for intermittent connectivity
- Production monitoring and load testing

---

## 🎯 What I Learned

Through this project, I worked on:

- Designing a relational database for a multi-store system
- Building React and TypeScript interfaces
- Structuring a FastAPI backend
- Designing REST API modules
- Implementing frontend routing and protected workflows
- Modeling inventory, sales, and stock-transfer relationships
- Thinking about RBAC, validation, scalability, and system design
- Translating a real-world pharmacy workflow into software modules

---

## 👩‍💻 Author

**Nainika Adla**

GitHub: https://github.com/Nainika2006
