# 🏠 HostelHub — Hostel & PG Complaint Management System

HostelHub is a full-stack complaint management platform designed for hostels and PGs. It provides students with an easy way to raise, track, and manage complaints while giving administrators a centralized system to review, assign, update, and resolve issues.

---

## 🌟 Overview

Managing hostel and PG complaints through manual processes can be slow and difficult to track.

HostelHub provides a centralized platform where:

- 👨‍🎓 Students can raise and track complaints
- 🛠️ Admins can manage and resolve complaints
- 📊 Admins can monitor complaints through analytics
- 🔔 Users can receive complaint status notifications
- 💬 Students and admins can communicate through chat
- 🏢 Complaints can be managed across multiple departments

---

## ✨ Features

### 👨‍🎓 Student Features

- 📝 Raise complaints with detailed information
- 🏷️ Select complaint categories
- 🚨 Set complaint priority
- 🖼️ Upload images with complaints
- 📍 Track complaint status
- 🔔 Receive notifications about complaint updates
- 💬 Communicate with administrators through chat
- 📋 View complaint history

### 🧑‍💼 Admin Features

- 📊 Admin dashboard with complaint analytics
- 🔍 Filter and search complaints
- 🏷️ Manage complaint categories and priorities
- 👥 Assign complaints to appropriate departments
- 🔄 Update complaint status
- ✅ Resolve complaints
- 💬 Communicate with students
- 🏢 Manage complaints across multiple departments

### 🔐 Authentication & Security

- 🔑 JWT-based authentication
- 👤 Role-based access for students and administrators
- 🔒 Protected API routes
- 🛡️ Middleware-based authentication

---

## 🌐 Live Demo

🚀 **HostelHub:**  
https://hostelhub-five.vercel.app/

---

## 🔄 How It Works

### Student Workflow

1. Student logs into HostelHub
2. Creates a new complaint
3. Selects the complaint category and priority
4. Adds details and optional images
5. Submits the complaint
6. Admin reviews the complaint
7. Complaint is assigned to the appropriate department
8. Student receives status updates
9. Student tracks the complaint until resolution

### Admin Workflow

1. Admin logs into the admin dashboard
2. Views submitted complaints
3. Filters complaints based on category, priority, or status
4. Assigns complaints to the appropriate department
5. Updates complaint status
6. Communicates with the student if required
7. Marks the complaint as resolved

---

## 🏗️ System Architecture

```text
                    ┌──────────────────────┐
                    │       Student        │
                    │      Web Portal      │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │       REST APIs      │
                    │     Node.js Backend  │
                    └──────────┬───────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
       Authentication      Complaints      Notifications
           & JWT             & Admin            & Chat
              │                │                │
              └────────────────┼────────────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │       Database       │
                    │         SQL          │
                    └──────────────────────┘
```

---

## 🛠️ Tech Stack

### Frontend

- HTML
- CSS
- JavaScript

### Backend

- Node.js
- Express.js
- REST APIs

### Database

- SQL

### Authentication

- JWT (JSON Web Tokens)

### Tools

- Git
- GitHub
- VS Code
- Postman

---

## 📂 Project Structure

```text
HostelHub/
│
├── config/
│   └── ...
│
├── middleware/
│   └── ...
│
├── public/
│   └── ...
│
├── api.js
├── app.js
├── schema.sql
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Prajwal5018/hostelhub.git
```

### 2. Navigate to the Project

```bash
cd hostelhub
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root and add the required configuration values.

```env
PORT=3000
JWT_SECRET=your_secret_key
DATABASE_URL=your_database_url
```

> Use your actual project configuration values when running the application locally.

### 5. Set Up the Database

Use the provided `schema.sql` file to create the required database tables.

### 6. Start the Application

```bash
npm start
```

The application will be available at:

```text
http://localhost:3000
```

---

## 🔐 Authentication

HostelHub uses JWT-based authentication to protect application routes and manage user access.

The system separates access between:

- 👨‍🎓 Students
- 🧑‍💼 Administrators

Protected routes require valid authentication credentials.

---

## 📊 Key Modules

| Module | Description |
|---|---|
| Authentication | User login and JWT-based access control |
| Complaints | Create, track, assign, and resolve complaints |
| Categories | Organize complaints by type |
| Priority | Identify urgent complaints |
| Images | Attach images to complaints |
| Notifications | Inform users about complaint updates |
| Chat | Communication between students and admins |
| Analytics | Monitor complaint statistics |
| Departments | Support multi-department complaint management |

---

## 🎯 Problem Solved

HostelHub reduces the dependency on manual complaint registers and informal communication by providing a centralized digital platform for complaint management.

It helps:

- Students easily report issues
- Administrators organize complaints
- Departments prioritize and resolve issues
- Students track progress transparently
- Management monitor overall complaint activity

---

## 🔮 Future Enhancements

- 🤖 AI-powered complaint categorization
- 📱 Mobile application
- 🔔 Push notifications
- 📈 Advanced analytics and reporting
- 🧠 AI-based priority prediction
- ☁️ Cloud-based file storage
- 🌐 Multilingual support
- 📍 Location-based complaint management

---

## 👨‍💻 Author

**Prajwal Nagaraj Shet**

- GitHub: https://github.com/Prajwal5018
- LinkedIn: https://www.linkedin.com/in/prajwalshet5018

---

## 📄 License

This project is developed for educational and portfolio purposes.
