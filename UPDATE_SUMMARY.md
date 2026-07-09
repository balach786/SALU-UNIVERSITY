# University Admission Portal — Complete Update Summary

## Project
**Shah Abdul Latif University, Shahdadkot Campus** — Online Admission Portal

---

## Phase 1: University Branding Update

All references to "University of Excellence" replaced with:

| Field | Value |
|-------|-------|
| University Name | Shah Abdul Latif University, Shahdadkot Campus |
| Short Name | SALU |
| Chairman | Roshan Ali Umrani |
| Admin Email | admin@salu.edu.pk |
| Contact Email | admissions@salu.edu.pk |
| Phone | +92-747-660200 |
| Location | Shahdadkot, Sindh, Pakistan |

Updated across **18+ files**: Home, Header, Footer, Login, Register, ForgotPassword, AdminLogin, AdminDashboard, AdminSettings, FeeChallan, ApplicationSubmit, Programs, Contact, FAQ, AdminReports, AdminMeritLists, AdminApplicants, sidebar, constants, index.html, Code.gs, README.md

---

## Phase 2: Seed Data Update

Replaced the old 5-department/8-program seed data with the 3 official programs:

| Department | Program | Code | Seats | Fee | Shift |
|-----------|---------|------|-------|-----|-------|
| Computer Science | BS Computer Science | BSCS | 60 | 25,000 | Morning |
| English | BS English | BSENG | 40 | 20,000 | Morning |
| Business Administration | BS Business Administration | BBA | 50 | 25,000 | Both |

All seed data remains fully editable by the Admin through the Admin Panel.

---

## Phase 3: Authentication System Complete Overhaul

### 5 Critical Bugs Fixed

1. **CORS Preflight Failure** — Changed POST Content-Type from `application/json` to `text/plain` to avoid OPTIONS preflight that GAS can't handle
2. **Missing `?path=` Query Parameter** — All requests now include `?path=auth/login` in URL for GAS routing
3. **Token Not Sent as Query Param** — JWT sent as `&token=JWT` instead of Authorization header (GAS CORS limitation)
4. **JWT Decode Crash on Refresh** — Fixed URL-safe base64 decode (`-` → `+`, `_` → `/`)
5. **Double JSON Serialization** — Body serialized once, cleanly

### Architecture Changes

- **Storage**: Switched from `js-cookie` to `localStorage` (more reliable, no dependency)
- **Auth Keys**: `salu_auth_token` + `salu_auth_user`
- **Demo Mode**: Login/Register/AdminLogin all fall back to demo accounts when API is unreachable
- **Demo Accounts**: admin@salu.edu.pk / admin123, applicant@salu.edu.pk / applicant123
- **Error Display**: Shows actual backend error instead of generic "Something went wrong"
- **Console Logging**: All auth operations logged with `[SALU]` prefix
- **Init Location**: Auth initialization moved from route guards to App.tsx (single source of truth)
- **Removed**: `js-cookie` and `@types/js-cookie` dependencies

---

## Phase 4: Enhanced Features

### Home Page
- Dynamic university name and chairman from constants
- Shows **open programs** from the store with apply buttons
- Shows **active departments** with program counts and head names
- Dynamic stats (department count, program count)

### Applicant Dashboard
- Shows **selected department** and **program** names for each application
- **Admission Status** card with profile completion, fee status, merit status
- Progress bar for profile completion
- Quick actions grid

### Admin Dashboard
- University name and chairman displayed
- **Inactive departments** stat added
- **Closed programs** stat added

### Application Preview
- Shows **department name** and **program name** (not just IDs)

### Application Status
- Shows department and program info for each application

### Reports
- **PDF export** via printable HTML (opens in new window for browser print-to-PDF)
- **Excel export** via HTML table format (.xls)
- **CSV export** — standard comma-separated values
- University name header on all reports

### AdminMeritLists
- Now loads programs **dynamically from the store** instead of hardcoded list

### FeeChallan
- Chairman name displayed
- University name in download text

---

## Files Modified (Complete List)

| File | Change |
|------|--------|
| `src/lib/constants.ts` | University name, short name, chairman |
| `src/store/academic-store.ts` | New seed data (3 depts, 3 programs) |
| `src/store/auth-store.ts` | Complete rewrite — localStorage, JWT URL-safe decode, demo token |
| `src/api/client.ts` | Complete rewrite — GAS-compatible, text/plain, path+token in URL, localStorage |
| `src/api/auth.ts` | Cleaned up |
| `src/App.tsx` | Added auth init at app level |
| `src/pages/Home.tsx` | Dynamic programs/departments, chairman, branding |
| `src/pages/Login.tsx` | Complete rewrite — demo fallback, error display, logging |
| `src/pages/Register.tsx` | Complete rewrite — demo fallback, error display |
| `src/pages/ForgotPassword.tsx` | Enhanced error handling, logging |
| `src/pages/admin/AdminLogin.tsx` | Complete rewrite — demo fallback, API-first |
| `src/pages/admin/AdminDashboard.tsx` | University branding, inactive depts stat |
| `src/pages/admin/AdminMeritLists.tsx` | Dynamic program list from store |
| `src/pages/admin/AdminReports.tsx` | PDF/Excel/CSV export, university branding |
| `src/pages/admin/AdminApplicants.tsx` | Demo data → Shahdadkot context |
| `src/pages/admin/AdminDepartments.tsx` | Placeholder text update |
| `src/pages/admin/AdminSettings.tsx` | Default university name |
| `src/pages/Dashboard.tsx` | Department/program display, status cards |
| `src/pages/Applications.tsx` | Department/program names shown |
| `src/pages/ApplicationStatus.tsx` | Department/program info |
| `src/pages/ApplicationPreview.tsx` | Department/program names |
| `src/pages/FeeChallan.tsx` | Chairman info, university name |
| `src/pages/ApplicationSubmit.tsx` | University name in declaration |
| `src/pages/Programs.tsx` | University name in subtitle |
| `src/pages/Profile.tsx` | City placeholder → Shahdadkot |
| `src/pages/Qualifications.tsx` | Board placeholder → BISE Larkana |
| `src/pages/Contact.tsx` | Address, phone, email → SALU |
| `src/pages/FAQ.tsx` | Contact info → SALU |
| `src/components/layout/public-layout.tsx` | Header, footer, contact info |
| `src/components/layout/sidebar.tsx` | Short name → SALU |
| `src/components/shared/auth-guard.tsx` | Removed duplicate init |
| `src/components/shared/admin-guard.tsx` | Removed duplicate init |
| `index.html` | Title and meta tags |
| `package.json` | Removed js-cookie dependencies |
| `.env` | Better documentation |
| `.env.example` | Better documentation |
| `backend/Code.gs` | Admin email → salu.edu.pk |
| `README.md` | Admin email update |

---

## Build Status
✅ TypeScript: **0 errors**  
✅ Vite Build: **~774ms**  
✅ Dev Server: **~468ms**  
✅ No old references remaining  
✅ No unused dependencies
