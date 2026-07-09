# University Online Admission Portal

A complete, production-ready University Online Admission Portal built with React 19, TypeScript, Vite, Tailwind CSS, and shadcn/ui.

## Features

### Applicant Features
- Register account with email/password
- Secure login with JWT authentication
- Complete applicant profile
- Multi-step admission form (6 steps)
- Save draft applications
- Submit applications
- Upload required documents
- View application status with progress tracker
- Download fee challan
- Check merit list status
- Receive notifications
- Edit profile before final submission

### Admin Features
- Dashboard analytics with key metrics
- Manage applicants (view, search, filter)
- Manage applications (verify, reject, status updates)
- Manage programs (CRUD operations)
- Manage departments (CRUD operations)
- Verify documents
- Verify fee payments
- Generate merit lists
- Search and filter applicants
- Export reports (CSV, Excel, PDF)
- Manage announcements/notifications
- System settings (toggle features, configure portal)
- Light/dark mode

## Tech Stack

### Frontend
- **React 19** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS v4** for styling
- **shadcn/ui** components (Radix UI primitives)
- **React Router v7** for routing
- **React Hook Form** + **Zod** for form validation
- **Zustand** for state management
- **TanStack Table** for data tables
- **Lucide React** for icons

### Backend (Google Apps Script)
- Google Sheets as database
- Google Drive for file storage
- JWT authentication
- RESTful API endpoints
- Input validation and error handling

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd university-admission-portal

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
```

## Project Structure

```
src/
├── api/                    # API client and endpoint definitions
│   ├── client.ts          # HTTP client with JWT auth
│   ├── auth.ts            # Auth API endpoints
│   └── applicants.ts      # All API endpoints (applicant, admin, public)
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── layout/            # Layout components
│   │   ├── app-layout.tsx # Authenticated layout (sidebar + topbar)
│   │   ├── public-layout.tsx # Public layout (header + footer)
│   │   ├── sidebar.tsx    # Navigation sidebar
│   │   └── topbar.tsx     # Top navigation bar
│   └── shared/            # Reusable components
│       ├── auth-guard.tsx # Auth route protection
│       ├── admin-guard.tsx # Admin route protection
│       ├── data-table.tsx # TanStack Table wrapper
│       ├── empty-state.tsx
│       ├── loading.tsx    # Loading skeletons
│       ├── stats-card.tsx
│       └── step-indicator.tsx
├── hooks/                  # Custom hooks
│   ├── use-auth.ts
│   ├── use-debounce.ts
│   └── use-media-query.ts
├── lib/                    # Utilities
│   ├── constants.ts       # App constants
│   └── utils.ts           # Utility functions
├── pages/                  # Page components
│   ├── Home.tsx
│   ├── Register.tsx
│   ├── Login.tsx
│   ├── ForgotPassword.tsx
│   ├── Dashboard.tsx
│   ├── Profile.tsx
│   ├── AdmissionForm.tsx
│   ├── Qualifications.tsx
│   ├── Documents.tsx
│   ├── ApplicationPreview.tsx
│   ├── ApplicationSubmit.tsx
│   ├── Applications.tsx
│   ├── FeeChallan.tsx
│   ├── ApplicationStatus.tsx
│   ├── MeritList.tsx
│   ├── Notifications.tsx
│   ├── Programs.tsx
│   ├── FAQ.tsx
│   ├── Contact.tsx
│   └── admin/
│       ├── AdminLogin.tsx
│       ├── AdminDashboard.tsx
│       ├── AdminApplicants.tsx
│       ├── AdminApplications.tsx
│       ├── AdminPrograms.tsx
│       ├── AdminDepartments.tsx
│       ├── AdminDocuments.tsx
│       ├── AdminPayments.tsx
│       ├── AdminMeritLists.tsx
│       ├── AdminNotifications.tsx
│       ├── AdminReports.tsx
│       └── AdminSettings.tsx
├── store/                  # Zustand stores
│   ├── auth-store.ts
│   └── app-store.ts
├── types/                  # TypeScript types
│   └── index.ts
├── App.tsx                 # Router configuration
├── main.tsx                # Entry point
└── index.css               # Tailwind CSS + theme
```

## Google Apps Script Setup

1. Create a new Google Sheet
2. Open **Extensions > Apps Script**
3. Copy the contents of `backend/Code.gs` into the script editor
4. Replace `YOUR_SPREADSHEET_ID` with your Sheet ID
5. Replace `YOUR_DRIVE_FOLDER_ID` with a Google Drive folder ID
6. Change `JWT_SECRET` to a strong secret key
7. Run the `setup()` function to initialize sheets
8. Deploy as Web App:
   - Execute as: **Me**
   - Who has access: **Anyone**
9. Copy the deployment URL and set it as `VITE_API_URL`

### Demo Admin Credentials
- Email: `admin@salu.edu.pk`
- Password: `admin123`

## Deployment

### Frontend (Vercel)
```bash
npm run build
# Deploy the `dist` folder to Vercel
```

### Backend (Google Apps Script)
Deploy as a Web App from the Apps Script editor.

## Routes

| Path | Page | Auth |
|------|------|------|
| `/` | Home | Public |
| `/register` | Register | Public |
| `/login` | Login | Public |
| `/forgot-password` | Forgot Password | Public |
| `/programs` | Programs | Public |
| `/faq` | FAQ | Public |
| `/contact` | Contact | Public |
| `/merit-list` | Merit List | Public |
| `/admin/login` | Admin Login | Public |
| `/dashboard` | Applicant Dashboard | Applicant |
| `/profile` | Profile | Applicant |
| `/apply/personal` | New Application | Applicant |
| `/apply/qualifications` | Qualifications | Applicant |
| `/apply/documents` | Document Upload | Applicant |
| `/apply/preview` | Application Preview | Applicant |
| `/apply/submit` | Submit Application | Applicant |
| `/applications` | My Applications | Applicant |
| `/fee-challan` | Fee Challan | Applicant |
| `/application-status` | Application Status | Applicant |
| `/notifications` | Notifications | Applicant |
| `/admin/dashboard` | Admin Dashboard | Admin |
| `/admin/applicants` | Manage Applicants | Admin |
| `/admin/applications` | Manage Applications | Admin |
| `/admin/programs` | Manage Programs | Admin |
| `/admin/departments` | Manage Departments | Admin |
| `/admin/documents` | Document Verification | Admin |
| `/admin/payments` | Payment Management | Admin |
| `/admin/merit-lists` | Merit Lists | Admin |
| `/admin/notifications` | Announcements | Admin |
| `/admin/reports` | Reports | Admin |
| `/admin/settings` | System Settings | Admin |

## License

MIT
