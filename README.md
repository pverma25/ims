# Orbit Intern Management System

A comprehensive Next.js 14 application built for organizations to track, manage, and communicate with interns. Features a dual-portal system for Admins and Interns with a sleek, modern UI, MongoDB backend, and built-in WhatsApp notifications.

## Key Features

### Admin Capabilities
- **Intern Roster**: View all interns in a dynamic, sortable data table. Add custom tracking columns on the fly.
- **Task Assignment**: Assign tasks to one or multiple interns simultaneously. Set optional deadlines and priority levels.
- **Task Verification**: Review submitted work, approve it, or request changes with mentor feedback. Track overall progress via completion rings.
- **Communication (Broadcast)**: Send broadcast messages to all interns or a selected subgroup.
- **Gate Pass Approvals**: Accept or reject gate passes. Late requests (<24hrs) are visually flagged. Automated email and WhatsApp notifications upon resolution, including bulk email approvals.
- **Support & Leave**: Resolve issues and leave requests reported by interns. Add custom resolution tags (e.g. "Approved", "Fixed"). Automatically sends email updates to interns upon resolution.
- **PDF Reports**: One-click generation of a beautiful HTML/PDF performance report for any intern. Can be sent directly via WhatsApp.

### Intern Capabilities
- **Dashboard**: Track tasks, deadlines, and completion percentage at a glance. Read recent broadcast messages.
- **My Tasks**: View, start, and submit work for assigned tasks. See mentor remarks and overall feedback.
- **Gate Pass**: Request a gate pass to skip a day. Must be submitted 24 hours in advance.
- **Trouble/Leave**: Report any technical troubles or request leave. Only visible to you and the admin.
- **Messages**: Read all broadcasts directed at you from the admin.

## Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Database**: MongoDB (Mongoose ORM)
- **File Storage**: Cloudinary (profile photos, submissions)
- **Authentication**: JWT (jose) via HTTP-only cookies
- **Styling**: Tailwind CSS (custom design system)
- **Security**: Custom middleware with Helmet-style headers, Rate limiting, Input sanitization (DOMPurify/xss)

## Getting Started

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables in `.env`:
   ```env
   # MongoDB Atlas Connection String
   MONGODB_URI="mongodb+srv://<user>:<password>@cluster0.mongodb.net/orbit?retryWrites=true&w=majority"
   
   # JWT Secret Key
   JWT_SECRET="your-super-secret-key-change-in-production"
   
   # Cloudinary Credentials
   CLOUDINARY_CLOUD_NAME="your-cloud-name"
   CLOUDINARY_API_KEY="your-api-key"
   CLOUDINARY_API_SECRET="your-api-secret"

   # Email Notification Credentials
   EMAIL_USER="your-email@gmail.com"
   EMAIL_PASS="your-16-digit-app-password"
   ```

3. Seed the database with demo users, projects, and tasks:
   ```bash
   node seed.js
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

**Demo Accounts (from seed.js):**
- **Admin**: `admin@company.com` / `admin123`
- **Intern**: `riya@company.com` / `intern123`

## Architecture Highlights
- **Role-based Access Control**: Edge middleware intercepts unauthenticated users and restricts routes strictly to authorized roles (ADMIN vs INTERN).
- **Mongoose Data Modeling**: Flexible schema that allows tracking single tasks across multiple assignees using `internStatuses` array. Allows for adding arbitrary `customFields` to the User schema for custom columns tracking.
- **Security First**: Comprehensive headers protect against XSS, clickjacking, and MIME sniffing. All APIs enforce a 60 RPM rate limit to prevent abuse.
