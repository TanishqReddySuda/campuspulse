# CampusPulse

**A centralized campus issue reporting and management platform.**

CampusPulse helps students report campus-related issues, track their progress, and support issues affecting the wider student community. It provides administrators with a centralized dashboard to review reports, manage priorities, assign departments, and communicate status updates.

**Live Demo:** https://campuspulse-cyan-two.vercel.app/

**Repository:** https://github.com/TanishqReddySuda/campuspulse

---

## Features

### Student Features
- **Issue Reporting:** Submit campus issues with a title, description, category, and optional image.
- **My Reports:** View submitted reports and track their current status.
- **Campus Issues:** Browse issues shared across campus and upvote issues.
- **Issue Tracking:** View issue details, assigned departments, and activity history.
- **Notifications:** Receive updates when issue statuses change.
- **Student Profile:** Manage personal and academic information.
- **Settings:** Update account details.

### Admin Features
- **Admin Dashboard:** View and manage reported campus issues.
- **Issue Management:** Review reports and update their statuses.
- **Department Assignment:** Assign issues to the appropriate departments.
- **Smart Priority Recommendation:** Get priority recommendations based on issue category and student support.
- **Priority Override:** Administrators can make and record their own priority decisions.
- **Activity History:** Track changes made to reported issues.
- **Notifications:** Keep students informed about issue updates.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, HTML, CSS |
| Build Tool | Vite |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Storage | Supabase Storage |
| Version Control | Git, GitHub |
| Deployment | Vercel |

---

## System Architecture

CampusPulse uses a React frontend connected to Supabase services.

- **React + Vite:** Renders the student and administrator interfaces.
- **Supabase Auth:** Handles user authentication.
- **Supabase PostgreSQL:** Stores profiles, issues, upvotes, activity records, and notifications.
- **Supabase Storage:** Stores issue attachments in a private storage bucket.
- **Row Level Security (RLS):** Enforces database access policies.
- **Vercel:** Hosts the production frontend.

---

## Issue Priority Recommendation

CampusPulse includes a rule-based priority recommendation system.

It considers:
- Issue category.
- Number of student upvotes.

The system recommends a priority level, while administrators retain control over the final decision.

---

## Getting Started

### Prerequisites

- Node.js and npm
- A Supabase project

### 1. Clone the repository

```bash
git clone https://github.com/TanishqReddySuda/campuspulse.git
cd campuspulse
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace the values with your Supabase project URL and publishable/anon key.

**Important:** Never expose your Supabase service role key in frontend environment variables.

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

---

## Database and Security

CampusPulse uses Supabase PostgreSQL with Row Level Security policies to control access to application data.

The application uses database tables for:
- User profiles
- Campus issues
- Issue upvotes
- Issue activity history
- Notifications

Issue attachments are stored in a private Supabase Storage bucket.

---

## Deployment

The frontend is deployed using Vercel.

**Production URL:** https://campuspulse-cyan-two.vercel.app/

---

## Project Goals

CampusPulse aims to improve campus issue reporting through transparency, accountability, student participation, and structured administrative management.

---

**Built with React and Supabase.**