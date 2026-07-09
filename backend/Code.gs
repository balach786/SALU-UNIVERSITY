/**
 * University Admission Portal - Google Apps Script Backend
 * 
 * This script provides a RESTful API for the admission portal.
 * Deploy as a Web App with access level "Anyone".
 * 
 * Database: Google Sheets (multiple sheets as tables)
 * Storage: Google Drive for document uploads
 * Auth: JWT-based authentication
 */

// ============================================================
// CONFIGURATION
// ============================================================

const CONFIG = {
  SPREADSHEET_ID: 'YOUR_SPREADSHEET_ID', // Replace with your Google Sheet ID
  DRIVE_FOLDER_ID: 'YOUR_DRIVE_FOLDER_ID', // Replace with Google Drive folder ID
  JWT_SECRET: 'your-super-secret-jwt-key-change-this',
  JWT_EXPIRY_HOURS: 24,
  APP_FEE: 1500,
  BANK_NAME: 'National Bank of Pakistan',
  BANK_ACCOUNT: '1234-5678-9012-3456',
  CHALLAN_EXPIRY_DAYS: 15,
};

// ============================================================
// SHEET NAMES
// ============================================================

const SHEETS = {
  USERS: 'Users',
  APPLICANTS: 'Applicants',
  PROGRAMS: 'Programs',
  DEPARTMENTS: 'Departments',
  APPLICATIONS: 'Applications',
  QUALIFICATIONS: 'Qualifications',
  DOCUMENTS: 'Documents',
  PAYMENTS: 'Payments',
  MERIT_LISTS: 'MeritLists',
  NOTIFICATIONS: 'Notifications',
  SETTINGS: 'Settings',
  LOGS: 'Logs',
};

// ============================================================
// ENTRY POINTS
// ============================================================

function doGet(e) {
  return handleRequest(e, 'GET');
}

function doPost(e) {
  return handleRequest(e, 'POST');
}

function doPut(e) {
  return handleRequest(e, 'PUT');
}

function doDelete(e) {
  return handleRequest(e, 'DELETE');
}

// ============================================================
// REQUEST HANDLER
// ============================================================

function handleRequest(e, method) {
  try {
    const path = e.parameter.path || '';
    const token = e.parameter.token || getHeaderToken(e);
    const body = e.postData ? JSON.parse(e.postData.contents) : {};

    // Public routes (no auth required)
    if (isPublicRoute(path)) {
      return handlePublicRoute(path, method, body, e);
    }

    // Auth routes
    if (path.startsWith('auth/')) {
      return handleAuthRoute(path, method, body);
    }

    // Protected routes (auth required)
    const user = verifyJWT(token);
    if (!user) {
      return jsonResponse({ success: false, error: 'Unauthorized' }, 401);
    }

    if (path.startsWith('admin/') && user.role !== 'admin') {
      return jsonResponse({ success: false, error: 'Forbidden' }, 403);
    }

    return handleProtectedRoute(path, method, body, user, e);

  } catch (error) {
    logAction('ERROR', error.message, '');
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

// ============================================================
// ROUTING
// ============================================================

function isPublicRoute(path) {
  const publicPaths = ['public/', 'auth/login', 'auth/register', 'auth/forgot-password', 'auth/reset-password'];
  return publicPaths.some((p) => path.startsWith(p));
}

function handlePublicRoute(path, method, body, e) {
  if (path.startsWith('public/programs')) return getPrograms();
  if (path.startsWith('public/departments')) return getDepartments();
  if (path.startsWith('public/merit-lists')) return getPublicMeritLists(e.parameter.programId);
  if (path.startsWith('public/announcements')) return getAnnouncements();
  if (path.startsWith('public/faqs')) return getFAQs();
  if (path === 'public/contact') return submitContact(body);
  return jsonResponse({ success: false, error: 'Not found' }, 404);
}

function handleAuthRoute(path, method, body) {
  if (path === 'auth/login') return login(body);
  if (path === 'auth/register') return register(body);
  if (path === 'auth/forgot-password') return forgotPassword(body);
  if (path === 'auth/reset-password') return resetPassword(body);
  if (path === 'auth/verify') return verifyAuth(body);
  return jsonResponse({ success: false, error: 'Not found' }, 404);
}

function handleProtectedRoute(path, method, body, user, e) {
  // Applicant routes
  if (path.startsWith('applicants/')) return handleApplicantRoute(path, method, body, user, e);
  // Admin routes
  if (path.startsWith('admin/')) return handleAdminRoute(path, method, body, user, e);
  return jsonResponse({ success: false, error: 'Not found' }, 404);
}

function handleApplicantRoute(path, method, body, user, e) {
  if (path === 'applicants/profile' && method === 'GET') return getProfile(user);
  if (path === 'applicants/profile' && method === 'PUT') return updateProfile(user, body);
  if (path === 'applicants/applications' && method === 'GET') return getApplications(user);
  if (path === 'applicants/applications' && method === 'POST') return createApplication(user, body);
  if (path.match(/^applicants\/applications\/[^/]+$/) && method === 'GET') return getApplication(user, path);
  if (path.match(/^applicants\/applications\/[^/]+$/) && method === 'PUT') return updateApplication(user, path, body);
  if (path.match(/\/submit$/) && method === 'POST') return submitApplication(user, path);
  if (path.match(/\/qualifications$/) && method === 'POST') return addQualification(user, path, body);
  if (path.match(/\/documents$/) && method === 'POST') return uploadDocument(user, path, e);
  if (path.match(/\/challan$/) && method === 'GET') return getFeeChallan(user, path);
  if (path === 'applicants/payments') return getPayments(user);
  if (path.match(/\/merit$/) && method === 'GET') return getMeritStatus(user, path);
  return jsonResponse({ success: false, error: 'Not found' }, 404);
}

function handleAdminRoute(path, method, body, user, e) {
  if (path === 'admin/dashboard') return getDashboardStats();
  if (path === 'admin/applicants' && method === 'GET') return getAdminApplicants(e);
  if (path.match(/^admin\/applicants\/[^/]+$/) && method === 'GET') return getAdminApplicant(path);
  if (path === 'admin/applications' && method === 'GET') return getAdminApplications(e);
  if (path.match(/\/status$/) && method === 'PUT') return updateApplicationStatus(path, body, user);
  if (path.match(/\/verify$/) && method === 'PUT') return verifyDocument(path, body, user);
  if (path === 'admin/programs' && method === 'GET') return getPrograms();
  if (path === 'admin/programs' && method === 'POST') return createProgram(body);
  if (path.match(/^admin\/programs\/[^/]+$/) && method === 'PUT') return updateProgram(path, body);
  if (path === 'admin/departments' && method === 'GET') return getDepartments();
  if (path === 'admin/departments' && method === 'POST') return createDepartment(body);
  if (path.match(/^admin\/departments\/[^/]+$/) && method === 'PUT') return updateDepartment(path, body);
  if (path === 'admin/payments' && method === 'GET') return getAdminPayments(e);
  if (path.match(/admin\/payments\/[^/]+\/verify$/) && method === 'PUT') return verifyPayment(path, user);
  if (path === 'admin/merit-lists/generate' && method === 'POST') return generateMeritList(body, user);
  if (path === 'admin/merit-lists' && method === 'GET') return getMeritLists(e);
  if (path === 'admin/notifications' && method === 'GET') return getAdminNotifications();
  if (path === 'admin/notifications' && method === 'POST') return createNotification(body);
  if (path.match(/^admin\/reports\//) && method === 'GET') return getReport(path, e);
  if (path === 'admin/settings' && method === 'GET') return getSettings();
  if (path === 'admin/settings' && method === 'PUT') return updateSetting(body, user);
  if (path === 'admin/logs' && method === 'GET') return getLogs(e);
  return jsonResponse({ success: false, error: 'Not found' }, 404);
}

// ============================================================
// AUTH FUNCTIONS
// ============================================================

function login(body) {
  const { email, password } = body;
  const sheet = getSheet(SHEETS.USERS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];

  for (let i = 1; i < data.length; i++) {
    if (data[i][headers.indexOf('email')] === email && data[i][headers.indexOf('password')] === hashPassword(password)) {
      const user = {
        id: data[i][headers.indexOf('id')],
        email: data[i][headers.indexOf('email')],
        role: data[i][headers.indexOf('role')],
      };
      const token = createJWT(user);
      return jsonResponse({ success: true, data: { token, user } });
    }
  }
  return jsonResponse({ success: false, error: 'Invalid email or password' }, 401);
}

function register(body) {
  const { email, password, role } = body;
  const sheet = getSheet(SHEETS.USERS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];

  // Check if email exists
  for (let i = 1; i < data.length; i++) {
    if (data[i][headers.indexOf('email')] === email) {
      return jsonResponse({ success: false, error: 'Email already registered' }, 400);
    }
  }

  const id = generateId();
  const now = new Date().toISOString();
  sheet.appendRow([id, email, hashPassword(password), role || 'applicant', now, now, true]);

  const user = { id, email, role: role || 'applicant' };
  const token = createJWT(user);
  return jsonResponse({ success: true, data: { token, user } }, 201);
}

function forgotPassword(body) {
  // In production, send email with reset link
  return jsonResponse({ success: true, data: { message: 'Password reset email sent' } });
}

function resetPassword(body) {
  // In production, verify token and reset password
  return jsonResponse({ success: true, data: { message: 'Password reset successfully' } });
}

function verifyAuth(body) {
  return jsonResponse({ success: true, data: { valid: true } });
}

// ============================================================
// JWT FUNCTIONS
// ============================================================

function createJWT(payload) {
  const header = Utilities.base64EncodeWebSafe(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const claimSet = {
    ...payload,
    iat: now,
    exp: now + (CONFIG.JWT_EXPIRY_HOURS * 3600),
  };
  const claim = Utilities.base64EncodeWebSafe(JSON.stringify(claimSet));
  const signature = Utilities.computeHmacSha256Signature(header + '.' + claim, CONFIG.JWT_SECRET);
  const sig = Utilities.base64EncodeWebSafe(signature);
  return header + '.' + claim + '.' + sig;
}

function verifyJWT(token) {
  try {
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const signature = Utilities.computeHmacSha256Signature(parts[0] + '.' + parts[1], CONFIG.JWT_SECRET);
    const sig = Utilities.base64EncodeWebSafe(signature);
    if (sig !== parts[2]) return null;

    const claim = JSON.parse(Utilities.base64DecodeWebSafe(parts[1]));
    if (claim.exp < Math.floor(Date.now() / 1000)) return null;

    return { id: claim.id, email: claim.email, role: claim.role };
  } catch (e) {
    return null;
  }
}

// ============================================================
// APPLICANT FUNCTIONS
// ============================================================

function getProfile(user) {
  const sheet = getSheet(SHEETS.APPLICANTS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  for (let i = 1; i < data.length; i++) {
    if (data[i][headers.indexOf('userId')] === user.id) {
      const row = data[i];
      const profile = {};
      headers.forEach((h, idx) => { profile[h] = row[idx]; });
      return jsonResponse({ success: true, data: profile });
    }
  }
  return jsonResponse({ success: true, data: null });
}

function updateProfile(user, body) {
  const sheet = getSheet(SHEETS.APPLICANTS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];

  for (let i = 1; i < data.length; i++) {
    if (data[i][headers.indexOf('userId')] === user.id) {
      headers.forEach((h, idx) => {
        if (body[h] !== undefined) {
          sheet.getRange(i + 1, idx + 1).setValue(body[h]);
        }
      });
      sheet.getRange(i + 1, headers.indexOf('updatedAt') + 1).setValue(new Date().toISOString());
      return jsonResponse({ success: true, data: body });
    }
  }

  // Create new profile
  const id = generateId();
  const now = new Date().toISOString();
  const newRow = headers.map((h) => body[h] || (h === 'id' ? id : h === 'userId' ? user.id : h === 'email' ? user.email : h === 'createdAt' ? now : h === 'updatedAt' ? now : ''));
  sheet.appendRow(newRow);
  return jsonResponse({ success: true, data: { ...body, id, userId: user.id } }, 201);
}

function getApplications(user) {
  const sheet = getSheet(SHEETS.APPLICATIONS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const apps = [];
  for (let i = 1; i < data.length; i++) {
    if (data[i][headers.indexOf('applicantId')] === user.id) {
      const app = {};
      headers.forEach((h, idx) => { app[h] = data[i][idx]; });
      apps.push(app);
    }
  }
  return jsonResponse({ success: true, data: apps });
}

function createApplication(user, body) {
  const sheet = getSheet(SHEETS.APPLICATIONS);
  const headers = sheet.getDataRange().getValues()[0];
  const id = generateId();
  const now = new Date().toISOString();
  const appNum = 'ADM-' + new Date().getFullYear() + '-' + Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  const newRow = headers.map((h) =>
    body[h] || (h === 'id' ? id : h === 'applicantId' ? user.id : h === 'applicationNumber' ? appNum : h === 'status' ? 'draft' : h === 'createdAt' || h === 'updatedAt' ? now : '')
  );
  sheet.appendRow(newRow);
  return jsonResponse({ success: true, data: { ...body, id, applicantId: user.id, applicationNumber: appNum, status: 'draft' } }, 201);
}

function submitApplication(user, path) {
  const appId = path.split('/')[2];
  const sheet = getSheet(SHEETS.APPLICATIONS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  for (let i = 1; i < data.length; i++) {
    if (data[i][headers.indexOf('id')] === appId) {
      sheet.getRange(i + 1, headers.indexOf('status') + 1).setValue('submitted');
      sheet.getRange(i + 1, headers.indexOf('submittedAt') + 1).setValue(new Date().toISOString());
      sheet.getRange(i + 1, headers.indexOf('updatedAt') + 1).setValue(new Date().toISOString());
      return jsonResponse({ success: true, data: { id: appId, status: 'submitted' } });
    }
  }
  return jsonResponse({ success: false, error: 'Application not found' }, 404);
}

function getFeeChallan(user, path) {
  const appId = path.split('/')[2];
  const paymentsSheet = getSheet(SHEETS.PAYMENTS);
  const data = paymentsSheet.getDataRange().getValues();
  const headers = data[0];
  for (let i = 1; i < data.length; i++) {
    if (data[i][headers.indexOf('applicationId')] === appId) {
      const payment = {};
      headers.forEach((h, idx) => { payment[h] = data[i][idx]; });
      return jsonResponse({ success: true, data: payment });
    }
  }
  // Auto-generate challan
  const id = generateId();
  const now = new Date();
  const challanNum = 'CHL-' + now.getFullYear() + (now.getMonth() + 1).toString().padStart(2, '0') + '-' + Math.floor(Math.random() * 100000).toString().padStart(5, '0');
  const expiry = new Date(now.getTime() + CONFIG.CHALLAN_EXPIRY_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const newRow = [id, appId, user.id, challanNum, CONFIG.APP_FEE, CONFIG.BANK_NAME, CONFIG.BANK_ACCOUNT, 'pending', now.toISOString(), expiry, '', ''];
  paymentsSheet.appendRow(newRow);
  return jsonResponse({ success: true, data: { id, applicationId: appId, applicantId: user.id, challanNumber: challanNum, amount: CONFIG.APP_FEE, bankName: CONFIG.BANK_NAME, accountNumber: CONFIG.BANK_ACCOUNT, status: 'pending', createdAt: now.toISOString(), expiresAt: expiry } }, 201);
}

// ============================================================
// ADMIN FUNCTIONS
// ============================================================

function getDashboardStats() {
  const appsSheet = getSheet(SHEETS.APPLICATIONS);
  const usersSheet = getSheet(SHEETS.USERS);
  const paymentsSheet = getSheet(SHEETS.PAYMENTS);

  const totalApplicants = Math.max(0, usersSheet.getDataRange().getValues().length - 1);
  const totalApplications = Math.max(0, appsSheet.getDataRange().getValues().length - 1);

  let paidFees = 0;
  let revenue = 0;
  const payData = paymentsSheet.getDataRange().getValues();
  const payHeaders = payData[0];
  for (let i = 1; i < payData.length; i++) {
    if (payData[i][payHeaders.indexOf('status')] === 'paid') {
      paidFees++;
      revenue += Number(payData[i][payHeaders.indexOf('amount')]) || 0;
    }
  }

  return jsonResponse({
    success: true,
    data: {
      totalApplicants,
      totalApplications,
      pendingVerifications: 0,
      totalPrograms: 0,
      totalDepartments: 0,
      paidFees,
      meritListed: 0,
      admitted: 0,
      revenue,
    },
  });
}

function getAdminApplicants(e) {
  const sheet = getSheet(SHEETS.APPLICANTS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const applicants = [];
  for (let i = 1; i < data.length; i++) {
    const row = {};
    headers.forEach((h, idx) => { row[h] = data[i][idx]; });
    applicants.push(row);
  }
  return jsonResponse({ success: true, data: applicants });
}

function getAdminApplications(e) {
  const sheet = getSheet(SHEETS.APPLICATIONS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const apps = [];
  for (let i = 1; i < data.length; i++) {
    const row = {};
    headers.forEach((h, idx) => { row[h] = data[i][idx]; });
    apps.push(row);
  }
  return jsonResponse({ success: true, data: apps });
}

function updateApplicationStatus(path, body, user) {
  const parts = path.split('/');
  const appId = parts[2];
  const sheet = getSheet(SHEETS.APPLICATIONS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  for (let i = 1; i < data.length; i++) {
    if (data[i][headers.indexOf('id')] === appId) {
      sheet.getRange(i + 1, headers.indexOf('status') + 1).setValue(body.status);
      if (body.remarks) sheet.getRange(i + 1, headers.indexOf('remarks') + 1).setValue(body.remarks);
      sheet.getRange(i + 1, headers.indexOf('updatedAt') + 1).setValue(new Date().toISOString());
      return jsonResponse({ success: true, data: { id: appId, status: body.status } });
    }
  }
  return jsonResponse({ success: false, error: 'Application not found' }, 404);
}

function verifyDocument(path, body, user) {
  const parts = path.split('/');
  const docId = parts[4];
  const sheet = getSheet(SHEETS.DOCUMENTS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  for (let i = 1; i < data.length; i++) {
    if (data[i][headers.indexOf('id')] === docId) {
      sheet.getRange(i + 1, headers.indexOf('status') + 1).setValue(body.status);
      sheet.getRange(i + 1, headers.indexOf('verifiedAt') + 1).setValue(new Date().toISOString());
      sheet.getRange(i + 1, headers.indexOf('verifiedBy') + 1).setValue(user.id);
      if (body.remarks) sheet.getRange(i + 1, headers.indexOf('remarks') + 1).setValue(body.remarks);
      return jsonResponse({ success: true, data: { id: docId, status: body.status } });
    }
  }
  return jsonResponse({ success: false, error: 'Document not found' }, 404);
}

function verifyPayment(path, user) {
  const parts = path.split('/');
  const payId = parts[2];
  const sheet = getSheet(SHEETS.PAYMENTS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  for (let i = 1; i < data.length; i++) {
    if (data[i][headers.indexOf('id')] === payId) {
      sheet.getRange(i + 1, headers.indexOf('status') + 1).setValue('paid');
      sheet.getRange(i + 1, headers.indexOf('verifiedAt') + 1).setValue(new Date().toISOString());
      sheet.getRange(i + 1, headers.indexOf('verifiedBy') + 1).setValue(user.id);
      return jsonResponse({ success: true, data: { id: payId, status: 'paid' } });
    }
  }
  return jsonResponse({ success: false, error: 'Payment not found' }, 404);
}

function getPrograms() {
  const sheet = getSheet(SHEETS.PROGRAMS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const programs = [];
  for (let i = 1; i < data.length; i++) {
    const row = {};
    headers.forEach((h, idx) => { row[h] = data[i][idx]; });
    programs.push(row);
  }
  return jsonResponse({ success: true, data: programs });
}

function createProgram(body) {
  const sheet = getSheet(SHEETS.PROGRAMS);
  const headers = sheet.getDataRange().getValues()[0];
  const id = generateId();
  const now = new Date().toISOString();
  const newRow = headers.map((h) => body[h] || (h === 'id' ? id : h === 'createdAt' || h === 'updatedAt' ? now : h === 'isActive' ? true : ''));
  sheet.appendRow(newRow);
  return jsonResponse({ success: true, data: { ...body, id } }, 201);
}

function updateProgram(path, body) {
  const progId = path.split('/')[2];
  const sheet = getSheet(SHEETS.PROGRAMS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  for (let i = 1; i < data.length; i++) {
    if (data[i][headers.indexOf('id')] === progId) {
      headers.forEach((h, idx) => {
        if (body[h] !== undefined) sheet.getRange(i + 1, idx + 1).setValue(body[h]);
      });
      sheet.getRange(i + 1, headers.indexOf('updatedAt') + 1).setValue(new Date().toISOString());
      return jsonResponse({ success: true, data: body });
    }
  }
  return jsonResponse({ success: false, error: 'Program not found' }, 404);
}

function getDepartments() {
  const sheet = getSheet(SHEETS.DEPARTMENTS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const depts = [];
  for (let i = 1; i < data.length; i++) {
    const row = {};
    headers.forEach((h, idx) => { row[h] = data[i][idx]; });
    depts.push(row);
  }
  return jsonResponse({ success: true, data: depts });
}

function createDepartment(body) {
  const sheet = getSheet(SHEETS.DEPARTMENTS);
  const headers = sheet.getDataRange().getValues()[0];
  const id = generateId();
  const now = new Date().toISOString();
  const newRow = headers.map((h) => body[h] || (h === 'id' ? id : h === 'createdAt' || h === 'updatedAt' ? now : h === 'isActive' ? true : ''));
  sheet.appendRow(newRow);
  return jsonResponse({ success: true, data: { ...body, id } }, 201);
}

function updateDepartment(path, body) {
  const deptId = path.split('/')[2];
  const sheet = getSheet(SHEETS.DEPARTMENTS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  for (let i = 1; i < data.length; i++) {
    if (data[i][headers.indexOf('id')] === deptId) {
      headers.forEach((h, idx) => {
        if (body[h] !== undefined) sheet.getRange(i + 1, idx + 1).setValue(body[h]);
      });
      sheet.getRange(i + 1, headers.indexOf('updatedAt') + 1).setValue(new Date().toISOString());
      return jsonResponse({ success: true, data: body });
    }
  }
  return jsonResponse({ success: false, error: 'Department not found' }, 404);
}

function generateMeritList(body, user) {
  // In production, calculate merit based on qualifications and seat allocation
  return jsonResponse({ success: true, data: { message: 'Merit list generated', programId: body.programId, listNumber: body.listNumber } }, 201);
}

function getMeritLists(e) {
  const sheet = getSheet(SHEETS.MERIT_LISTS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const list = [];
  for (let i = 1; i < data.length; i++) {
    const row = {};
    headers.forEach((h, idx) => { row[h] = data[i][idx]; });
    list.push(row);
  }
  return jsonResponse({ success: true, data: list });
}

function getPublicMeritLists(programId) {
  return getMeritLists({ parameter: { programId } });
}

function getAnnouncements() {
  const sheet = getSheet(SHEETS.NOTIFICATIONS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const announcements = [];
  for (let i = 1; i < data.length; i++) {
    if (data[i][headers.indexOf('target')] === 'all' || data[i][headers.indexOf('target')] === 'applicants') {
      const row = {};
      headers.forEach((h, idx) => { row[h] = data[i][idx]; });
      announcements.push(row);
    }
  }
  return jsonResponse({ success: true, data: announcements });
}

function getFAQs() {
  return jsonResponse({
    success: true,
    data: [
      { question: 'How do I apply?', answer: 'Create an account and complete the online application form.' },
      { question: 'What documents are required?', answer: 'CNIC, educational certificates, domicile, and passport photo.' },
      { question: 'How is merit calculated?', answer: 'Based on previous qualification marks as per the admission policy.' },
    ],
  });
}

function submitContact(body) {
  logAction('CONTACT', `From: ${body.email}, Subject: ${body.subject}`, '');
  return jsonResponse({ success: true, data: { message: 'Message received. We will get back to you soon.' } });
}

function getAdminNotifications() {
  return getAnnouncements();
}

function createNotification(body) {
  const sheet = getSheet(SHEETS.NOTIFICATIONS);
  const headers = sheet.getDataRange().getValues()[0];
  const id = generateId();
  const now = new Date().toISOString();
  const newRow = headers.map((h) => body[h] || (h === 'id' ? id : h === 'createdAt' ? now : ''));
  sheet.appendRow(newRow);
  return jsonResponse({ success: true, data: { ...body, id } }, 201);
}

function getReport(path, e) {
  const reportType = path.split('/')[2];
  const format = e.parameter.format || 'csv';
  // In production, generate actual reports
  return jsonResponse({ success: true, data: { type: reportType, format, message: 'Report generated' } });
}

function getSettings() {
  const sheet = getSheet(SHEETS.SETTINGS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const settings = [];
  for (let i = 1; i < data.length; i++) {
    settings.push({ key: data[i][headers.indexOf('key')], value: data[i][headers.indexOf('value')] });
  }
  return jsonResponse({ success: true, data: settings });
}

function updateSetting(body, user) {
  const sheet = getSheet(SHEETS.SETTINGS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  for (let i = 1; i < data.length; i++) {
    if (data[i][headers.indexOf('key')] === body.key) {
      sheet.getRange(i + 1, headers.indexOf('value') + 1).setValue(body.value);
      sheet.getRange(i + 1, headers.indexOf('updatedAt') + 1).setValue(new Date().toISOString());
      return jsonResponse({ success: true, data: body });
    }
  }
  return jsonResponse({ success: false, error: 'Setting not found' }, 404);
}

function getLogs(e) {
  const sheet = getSheet(SHEETS.LOGS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const logs = [];
  for (let i = 1; i < data.length; i++) {
    const row = {};
    headers.forEach((h, idx) => { row[h] = data[i][idx]; });
    logs.push(row);
  }
  return jsonResponse({ success: true, data: logs.slice(-50) }); // Last 50 logs
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

function getSheet(name) {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    initializeSheetHeaders(sheet, name);
  }
  return sheet;
}

function initializeSheetHeaders(sheet, name) {
  const headerMap = {
    [SHEETS.USERS]: ['id', 'email', 'password', 'role', 'createdAt', 'updatedAt', 'isActive'],
    [SHEETS.APPLICANTS]: ['id', 'userId', 'firstName', 'lastName', 'cnic', 'dob', 'gender', 'phone', 'email', 'address', 'city', 'province', 'country', 'fatherName', 'fatherCnic', 'fatherPhone', 'fatherOccupation', 'domicile', 'religion', 'bloodGroup', 'disability', 'isProfileComplete', 'createdAt', 'updatedAt'],
    [SHEETS.PROGRAMS]: ['id', 'name', 'code', 'departmentId', 'level', 'duration', 'totalSeats', 'admissionFee', 'eligibility', 'admissionStartDate', 'admissionEndDate', 'shifts', 'status', 'meritCalculation', 'description', 'displayOrder', 'isActive', 'seats', 'fee', 'createdAt', 'updatedAt'],
    [SHEETS.DEPARTMENTS]: ['id', 'name', 'shortName', 'code', 'description', 'headName', 'headEmail', 'contactNumber', 'officeLocation', 'displayOrder', 'isActive', 'createdAt', 'updatedAt'],
    [SHEETS.APPLICATIONS]: ['id', 'applicantId', 'programId', 'departmentId', 'status', 'applicationNumber', 'shift', 'isSelfFinanced', 'meritScore', 'meritRank', 'remarks', 'submittedAt', 'createdAt', 'updatedAt'],
    [SHEETS.QUALIFICATIONS]: ['id', 'applicationId', 'degree', 'board', 'passingYear', 'obtainedMarks', 'totalMarks', 'percentage', 'grade'],
    [SHEETS.DOCUMENTS]: ['id', 'applicationId', 'documentType', 'fileName', 'fileUrl', 'fileSize', 'mimeType', 'uploadedAt', 'verifiedAt', 'verifiedBy', 'status', 'remarks'],
    [SHEETS.PAYMENTS]: ['id', 'applicationId', 'applicantId', 'challanNumber', 'amount', 'bankName', 'accountNumber', 'status', 'createdAt', 'expiresAt', 'paidAt', 'verifiedBy'],
    [SHEETS.MERIT_LISTS]: ['id', 'programId', 'applicantId', 'applicationId', 'meritScore', 'meritRank', 'listNumber', 'status', 'createdAt'],
    [SHEETS.NOTIFICATIONS]: ['id', 'title', 'message', 'type', 'target', 'isRead', 'link', 'createdAt'],
    [SHEETS.SETTINGS]: ['id', 'key', 'value', 'updatedAt'],
    [SHEETS.LOGS]: ['id', 'userId', 'action', 'details', 'ip', 'createdAt'],
  };
  const headers = headerMap[name] || ['id', 'data'];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
}

function generateId() {
  return Utilities.getUuid();
}

function hashPassword(password) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, password);
  return bytes.map((b) => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
}

function getHeaderToken(e) {
  // Try to get from Authorization header
  try {
    const authHeader = e.headers && e.headers.Authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }
  } catch (err) {
    // Ignore
  }
  return '';
}

function logAction(action, details, userId) {
  try {
    const sheet = getSheet(SHEETS.LOGS);
    const id = generateId();
    const now = new Date().toISOString();
    sheet.appendRow([id, userId || '', action, details, '', now]);
  } catch (e) {
    // Silently fail
  }
}

function jsonResponse(data, code) {
  const status = code || 200;
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// ============================================================
// SETUP FUNCTION
// ============================================================

function setup() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  Object.values(SHEETS).forEach((name) => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
      initializeSheetHeaders(sheet, name);
    }
  });

  // Add admin user
  const usersSheet = ss.getSheetByName(SHEETS.USERS);
  const existingData = usersSheet.getDataRange().getValues();
  let adminExists = false;
  for (let i = 1; i < existingData.length; i++) {
    if (existingData[i][1] === 'admin@salu.edu.pk') {
      adminExists = true;
      break;
    }
  }
  if (!adminExists) {
    usersSheet.appendRow([generateId(), 'admin@salu.edu.pk', hashPassword('admin123'), 'admin', new Date().toISOString(), new Date().toISOString(), true]);
  }

  Logger.log('Setup complete! All sheets initialized and admin user created.');
}
