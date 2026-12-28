# 🚀 CampusPulse

### 🎓 A Centralized Campus Issue Reporting and Management Platform

CampusPulse is a web-based platform designed to simplify how students report campus-related issues and how administrators manage and resolve them.

From infrastructure problems and maintenance requests to campus facilities and services, CampusPulse provides a centralized space where students can raise concerns, track progress, and support issues affecting their community.

Administrators can review reported issues, assign departments, manage priorities, and keep students informed through status updates and notifications.

<p align="center">

**🌐 Live Demo:** [CampusPulse](https://campuspulse-cyan-two.vercel.app/)

**💻 GitHub Repository:** [CampusPulse Repository](https://github.com/TanishqReddySuda/campuspulse)

</p>

---

## 🔑 Demo Credentials

Use the following accounts to explore CampusPulse. The application
provides separate access for students and administrators.

### 👨‍🎓 Student Accounts

| Account | Email | Password |
|---|---|---|
| Student 1 | campuspulse.student1@example.com | student1 |
| Student 2 | campuspulse.student2@example.com | student2 |
| Student 3 | campuspulse.student3@example.com | student3 |
| Student 4 | campuspulse.student4@example.com | student4 |
| Student 5 | campuspulse.student5@example.com | student5 |
| Student 6 | campuspulse.student6@example.com | student6 |
| Student 7 | campuspulse.student7@example.com | student7 |
| Student 8 | campuspulse.student8@example.com | student8 |
| Student 9 | campuspulse.student9@example.com | student9 |
| Student 10 | campuspulse.student10@example.com | student10 |
| Student 11 | campuspulse.student11@example.com | student11 |

### 🛡️ Administrator Account

| Role | Email | Password |
|---|---|---|
| Admin | campuspulse.admin@example.com | admin@01 |

> **Note:** These are dedicated demonstration accounts. Please use
> them only to explore the CampusPulse application.

---

## 📑 Table of Contents

- 📌 Overview
- ✨ Features
  - 👨‍🎓 Student Features
  - 🛡️ Admin Features
- 🧠 Smart Priority Recommendation
- 🛠️ Technology Stack
- 🏗️ System Architecture
- 🔐 Database and Security
- 🚀 Getting Started
- ☁️ Deployment
- 🎯 Project Goals
- 🤖 AI Disclosure

---

# ✨ Features

## 👨‍🎓 1. Student Features

### 🏠 Student Dashboard

Provides students with a centralized dashboard to access the platform's main functionality. Students can navigate between reporting issues, tracking their reports, browsing campus issues, viewing notifications, and managing their profiles.

**📸 Screenshot:**

<img src="public\screenshots\student-dashboard.png.png" alt="Description" width="600">

---

### 📝 Issue Reporting

Allows students to report campus-related problems through a structured submission form.

Students can:

- 🏷️ Enter an issue title and detailed description.
- 📂 Select an appropriate issue category.
- 📷 Attach an image to provide additional context.
- 📤 Submit the report for administrative review.

This makes reporting more organized and helps administrators understand the reported problem.

**📸 Screenshot:**

<img src="public\screenshots\report-issue.png.png" alt="Description" width="600">

---

### 📋 My Reports

Provides students with a personal record of the issues they have submitted.

Students can:

- 📄 View all their submitted reports.
- 🔄 Check the current status of each issue.
- 🏢 See the assigned department.
- 🔍 Open individual reports to view more information.

This helps students track the progress of their submissions without repeatedly contacting administrators.

**📸 Screenshot:**

<img src="public\screenshots\my-reports.png.png" alt="Description" width="600">

---

### 🌍 Campus Issues and Upvoting

Displays issues shared across the campus, allowing students to discover problems reported by others.

Students can upvote issues to indicate support or show that a problem deserves attention. The upvote count also contributes to the platform's priority recommendation system.

This encourages student participation and helps highlight issues affecting multiple people.

**📸 Screenshot:**

<img src="public\screenshots\campus-issues.png.png" alt="Description" width="600">

---

### 🔎 Issue Details and Activity History

Provides a detailed view of an individual issue, including its description, category, current status, assigned department, and reporting date.

The activity history presents a chronological record of important changes made to the issue, helping students understand how it has progressed.

**📸 Screenshot:**

<img src="public\screenshots\issue-details.png.png" alt="Description" width="600">

---

### 🔔 Notifications

Keeps students informed about updates to their reported issues.

Students can view notifications when administrators update issue statuses and mark notifications as read.

This reduces the need to manually check every report for changes.

**📸 Screenshot:**

<img src="public\screenshots\notifications.png.png" alt="Description" width="600">

---

### 👤 Student Profile

Allows students to maintain their personal and academic information, including their name, entry number, contact number, college, department, current year, bio, interests, and skills.

This provides a dedicated place to manage profile information within CampusPulse.

**📸 Screenshot:**

<img src="public\screenshots\student-profile.png.png" alt="Description" width="600">

---

### ⚙️ Settings and Help & Support

The Settings page allows students to update their account's display name, while Help & Support provides answers to common questions about using CampusPulse.

These features make the platform easier to navigate and use.

---

## 🛡️ 2. Admin Features

### 📊 Admin Dashboard

Provides administrators with a centralized interface to review and manage campus issues.

It helps administrators monitor reported problems and access the tools needed to manage their progress.

**📸 Screenshot:**

<img src="public\screenshots\admin-dashboard.png.png" alt="Description" width="600">

---

### 🗂️ Issue Management

Administrators can review submitted reports and manage their lifecycle by updating issue statuses.

The available statuses are:

- 🟡 **Reported:** The issue has been submitted.
- 🔵 **Assigned:** The issue has been assigned to a department.
- 🟠 **In Progress:** Work on the issue is underway.
- 🟢 **Resolved:** The issue has been marked as resolved.

This provides a structured workflow for handling campus concerns.

**📸 Screenshot:**

<img src="public\screenshots\issue-management.png.png" alt="Description" width="600">

---

### 🏢 Department Assignment

Allows administrators to assign reported issues to the appropriate department.

This helps organize responsibilities and makes it clearer which department is expected to handle a particular problem.

---

### 🧠 Smart Priority Recommendation

CampusPulse evaluates issue categories and student upvotes to recommend a priority level.

Administrators can review these recommendations and make their own priority decisions when necessary.

The system is designed to assist administrative decision-making rather than replace it.

---

### 🎚️ Priority Override

Administrators retain control over the final priority assigned to an issue.

When an administrator overrides a recommendation, the decision is recorded along with relevant decision information.

This maintains administrative flexibility while preserving a record of priority decisions.

---

### 📜 Activity Tracking

Important issue updates are recorded in the activity history.

This provides greater transparency into administrative actions and allows students to follow the progress of their reports.

**📸 Screenshot:**

<img src="public\screenshots\issue-details-history.png.png" alt="Description" width="600">

---

### 📩 Student Notifications

Status updates can trigger notifications for the students who submitted the corresponding issues.

This helps maintain communication between students and campus administration.

**📸 Screenshot:**

<img src="public\screenshots\notifications.png.png" alt="Description" width="600">

---

## 🧠 Smart Priority Recommendation

CampusPulse includes a rule-based priority recommendation system that considers two factors:

1. **🏷️ Issue Category:** Certain categories, such as Electrical and Plumbing, receive higher category scores.
2. **👍 Student Support:** The number of upvotes contributes to the recommendation score.

**📸 Screenshot:**

<img src="public\screenshots\priority.png.png" alt="Description" width="600">

Based on the combined score, the system recommends one of four priority levels:

- 🟢 Low
- 🟡 Medium
- 🟠 High
- 🔴 Critical

Administrators can accept or override the recommendation.

The system is rule-based and does not use a machine learning model.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|:---|:---|
| 💻 Frontend | React, JavaScript, HTML, CSS |
| ⚡ Build Tool | Vite |
| 🔌 Backend Services | Supabase |
| 🗄️ Database | PostgreSQL |
| 🔐 Authentication | Supabase Auth |
| 📦 File Storage | Supabase Storage |
| 🌿 Version Control | Git and GitHub |
| ☁️ Deployment | Vercel |

---

## 🏗️ System Architecture

CampusPulse follows a client-server architecture with Supabase providing backend services.

- **⚛️ React + Vite:** Handles the user interface and frontend application.
- **🔐 Supabase Auth:** Manages user authentication.
- **🗄️ Supabase PostgreSQL:** Stores user profiles, issues, upvotes, activity records, and notifications.
- **📦 Supabase Storage:** Stores issue attachments in a private bucket.
- **🛡️ Row Level Security (RLS):** Enforces access restrictions at the database level.
- **☁️ Vercel:** Hosts the production frontend.



```mermaid
flowchart TB
    subgraph Users["Users"]
        Student["Student"]
        Admin["Administrator"]
    end

    subgraph Hosting["Frontend Hosting"]
        Vercel["Vercel"]
    end

    subgraph Frontend["React + Vite Application"]
        UI["Application UI"]
        StudentUI["Student Interface"]
        AdminUI["Admin Interface"]
    end

    subgraph Backend["Supabase Backend"]
        Auth["Supabase Authentication"]

        subgraph DB["PostgreSQL Database"]
            Profiles["Profiles"]
            Issues["Issues"]
            Upvotes["Issue Upvotes"]
            Activity["Issue Activity"]
            Notifications["Notifications"]
            Functions["Database Functions"]
            Triggers["Database Triggers"]
            RLS["Row Level Security"]
        end

        Storage["Supabase Storage<br/>Private Issue Images"]
    end

    Student -->|"Access application"| Vercel
    Admin -->|"Access application"| Vercel
    Vercel -->|"Serves frontend"| UI

    UI --> StudentUI
    UI --> AdminUI

    StudentUI -->|"Sign in / Sign up"| Auth
    AdminUI -->|"Sign in"| Auth
    Auth -->|"Authentication session"| UI

    StudentUI -->|"Authenticated requests"| DB
    AdminUI -->|"Authenticated requests"| DB

    DB -->|"Query results"| StudentUI
    DB -->|"Query results"| AdminUI

    RLS -.->|"Enforces access policies"| DB

    StudentUI -->|"Upload / retrieve images"| Storage
    Storage -->|"Image URLs"| StudentUI

    StudentUI -->|"Create and manage reports"| Issues
    StudentUI -->|"Submit votes"| Upvotes
    StudentUI -->|"Read profile"| Profiles
    StudentUI -->|"Read notifications"| Notifications

    AdminUI -->|"Manage profiles and issues"| Profiles
    AdminUI -->|"Update status, department and priority"| Issues
    AdminUI -->|"Review activity"| Activity

    Issues -->|"Related votes"| Upvotes
    Issues -->|"Related history"| Activity
    Issues -->|"Related notifications"| Notifications

    DB -->|"Invokes when required"| Functions
    DB -->|"Invokes automatically on events"| Triggers

    Functions -->|"Controlled database operations"| Issues
    Functions -->|"Controlled database operations"| Upvotes
    Triggers -->|"Record issue changes"| Activity
    Triggers -->|"Generate status notifications"| Notifications
```


---

## 🔐 Database and Security

CampusPulse uses PostgreSQL through Supabase.

The application maintains data for:

- 👤 User profiles
- 📋 Campus issues
- 👍 Issue upvotes
- 📜 Issue activity history
- 🔔 Notifications

Security measures include:

- 🛡️ Row Level Security policies for database access control.
- 🔑 Authenticated user access.
- 🔒 A private storage bucket for issue attachments.
- ⚙️ Database functions for selected operations requiring controlled access.

---

## 🚀 Getting Started

### 📋 Prerequisites

- Node.js
- npm
- A Supabase project

### 1️⃣ Clone the repository

```bash
git clone https://github.com/TanishqReddySuda/campuspulse.git
cd campuspulse
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Configure environment variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace the placeholder values with your Supabase project URL and publishable/anon key.

> ⚠️ **Important:** Never expose your Supabase service role key in frontend environment variables or commit private credentials to GitHub.

### 4️⃣ Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

---

## ☁️ Deployment

The frontend is deployed using Vercel.

**🌐 Live Application:** [CampusPulse](https://campuspulse-cyan-two.vercel.app/)

---

## 🎯 Project Goals

CampusPulse aims to make campus issue reporting more accessible, organized, and transparent.

By combining structured reporting, student participation, priority recommendations, department assignment, activity tracking, and notifications, the platform provides a centralized approach to campus issue management.

---

## 🤖 AI Disclosure

AI tools were used during the development of CampusPulse as assistance for brainstorming, understanding technical concepts, implementation guidance, debugging, and documentation.

AI-generated suggestions were reviewed and adapted as part of the development process. The project implementation, feature decisions, integration, and testing were carried out and reviewed by the developer.

AI assistance was used as a development aid; CampusPulse's Smart Priority Recommendation feature itself is rule-based and does not use an AI or machine learning model.

**I take complete responsibility of my work**
---

<p align="center">

### 🚀 Built with React, Supabase, and a focus on improving campus life.

</p>