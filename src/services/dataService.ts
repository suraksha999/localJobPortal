import {
  Application,
  ApplicationStatus,
  Certificate,
  Complaint,
  ContactSubmission,
  EmployerProfile,
  Job,
  JobStatus,
  NotificationItem,
  PortalMessage,
  Review,
  SavedJob,
  User,
  UserRole,
  VerificationStatus,
  WorkerProfile,
} from '../types';
import {
  demoHashPassword,
  INITIAL_APPLICATIONS,
  INITIAL_COMPLAINTS,
  INITIAL_EMPLOYERS,
  INITIAL_JOBS,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_REVIEWS,
  INITIAL_SAVED_JOBS,
  INITIAL_USERS,
  INITIAL_WORKERS,
} from '../data/seedData';
import { calculateJobMatch } from '../utils/matchingEngine';

/**
 * Modular Data Access Layer
 *
 * Currently executes in Local Demonstration Mode using localStorage persistence.
 * When VITE_API_BASE_URL is configured alongside the Flask backend (backend/app.py),
 * API calls can be routed to the REST backend without changing UI components.
 */

export const DATA_MODE = import.meta.env.VITE_API_BASE_URL
  ? 'Flask REST API Mode'
  : 'Local Demonstration Mode (localStorage)';

const STORAGE_KEY = 'kaamconnect_portal_db_v1';

export interface PortalDatabase {
  users: User[];
  workers: WorkerProfile[];
  employers: EmployerProfile[];
  jobs: Job[];
  applications: Application[];
  savedJobs: SavedJob[];
  reviews: Review[];
  notifications: NotificationItem[];
  complaints: Complaint[];
  messages: PortalMessage[];
  contactSubmissions: ContactSubmission[];
}

function getDefaultDb(): PortalDatabase {
  return {
    users: INITIAL_USERS,
    workers: INITIAL_WORKERS,
    employers: INITIAL_EMPLOYERS,
    jobs: INITIAL_JOBS,
    applications: INITIAL_APPLICATIONS,
    savedJobs: INITIAL_SAVED_JOBS,
    reviews: INITIAL_REVIEWS,
    notifications: INITIAL_NOTIFICATIONS,
    complaints: INITIAL_COMPLAINTS,
    messages: INITIAL_MESSAGES,
    contactSubmissions: [],
  };
}

export function loadDb(): PortalDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = getDefaultDb();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as PortalDatabase;
  } catch {
    return getDefaultDb();
  }
}

export function saveDb(db: PortalDatabase): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export function resetDemoDb(): PortalDatabase {
  const seed = getDefaultDb();
  saveDb(seed);
  return seed;
}

function genId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// --- AUTHENTICATION ---

export function authenticateUser(
  identifier: string,
  password: string,
  expectedRole?: UserRole
): { ok: true; user: User } | { ok: false; error: string } {
  const db = loadDb();
  const cleanId = identifier.trim().toLowerCase();
  const pwHash = demoHashPassword(password);

  const user = db.users.find(
    (u) => u.mobileNumber.toLowerCase() === cleanId || (u.email && u.email.toLowerCase() === cleanId)
  );

  if (!user || user.passwordHash !== pwHash) {
    return { ok: false, error: 'Invalid mobile/email or password.' };
  }
  if (!user.isActive) {
    return { ok: false, error: 'This account has been deactivated by an administrator.' };
  }
  if (expectedRole && user.role !== expectedRole) {
    return { ok: false, error: `Please use the ${user.role} login tab for this account.` };
  }
  return { ok: true, user };
}

export interface RegisterWorkerInput {
  fullName: string;
  mobileNumber: string;
  email?: string;
  password: string;
  state: string;
  district: string;
  cityVillage: string;
  workLocation: string;
  primarySkill: string;
  additionalSkills: string[];
  yearsExperience: number;
  expectedDailyWage: number;
  availabilityStatus: WorkerProfile['availabilityStatus'];
  profilePhoto?: string;
}

export function registerWorker(
  input: RegisterWorkerInput
): { ok: true; user: User; worker: WorkerProfile } | { ok: false; error: string } {
  const db = loadDb();
  if (db.users.some((u) => u.mobileNumber === input.mobileNumber.trim())) {
    return { ok: false, error: 'A user with this mobile number is already registered.' };
  }
  if (input.email && db.users.some((u) => u.email?.toLowerCase() === input.email?.trim().toLowerCase())) {
    return { ok: false, error: 'A user with this email address is already registered.' };
  }

  const userId = genId('user-worker');
  const workerId = genId('worker');

  const newUser: User = {
    id: userId,
    role: 'worker',
    fullName: input.fullName.trim(),
    mobileNumber: input.mobileNumber.trim(),
    email: input.email?.trim() || undefined,
    passwordHash: demoHashPassword(input.password),
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  const newWorker: WorkerProfile = {
    id: workerId,
    userId,
    fullName: input.fullName.trim(),
    mobileNumber: input.mobileNumber.trim(),
    email: input.email?.trim() || undefined,
    state: input.state.trim(),
    district: input.district.trim(),
    cityVillage: input.cityVillage.trim(),
    workLocation: input.workLocation.trim(),
    latitude: 12.2958 + (Math.random() - 0.5) * 0.04,
    longitude: 76.6394 + (Math.random() - 0.5) * 0.04,
    primarySkill: input.primarySkill,
    additionalSkills: input.additionalSkills,
    yearsExperience: input.yearsExperience,
    expectedDailyWage: input.expectedDailyWage,
    availabilityStatus: input.availabilityStatus,
    profilePhoto: input.profilePhoto,
    workHistory: '',
    bio: '',
    certificates: [],
    averageRating: 0,
    totalReviews: 0,
  };

  db.users.push(newUser);
  db.workers.push(newWorker);
  db.notifications.unshift({
    id: genId('notif'),
    userId,
    title: 'Welcome to KaamConnect',
    message: 'Complete your work history and skill certificates to improve your job match visibility.',
    type: 'system',
    isRead: false,
    createdAt: new Date().toISOString(),
  });
  saveDb(db);
  return { ok: true, user: newUser, worker: newWorker };
}

export interface RegisterEmployerInput {
  companyName: string;
  contactPerson: string;
  mobileNumber: string;
  email: string;
  password: string;
  businessCategory: string;
  businessLocation: string;
  state: string;
  district: string;
  cityVillage: string;
  description: string;
}

export function registerEmployer(
  input: RegisterEmployerInput
): { ok: true; user: User; employer: EmployerProfile } | { ok: false; error: string } {
  const db = loadDb();
  if (db.users.some((u) => u.mobileNumber === input.mobileNumber.trim())) {
    return { ok: false, error: 'Mobile number is already registered.' };
  }
  if (db.users.some((u) => u.email?.toLowerCase() === input.email.trim().toLowerCase())) {
    return { ok: false, error: 'Email address is already registered.' };
  }

  const userId = genId('user-emp');
  const employerId = genId('emp');

  const newUser: User = {
    id: userId,
    role: 'employer',
    fullName: input.contactPerson.trim(),
    mobileNumber: input.mobileNumber.trim(),
    email: input.email.trim(),
    passwordHash: demoHashPassword(input.password),
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  const newEmployer: EmployerProfile = {
    id: employerId,
    userId,
    companyName: input.companyName.trim(),
    contactPerson: input.contactPerson.trim(),
    mobileNumber: input.mobileNumber.trim(),
    email: input.email.trim(),
    businessCategory: input.businessCategory.trim(),
    businessLocation: input.businessLocation.trim(),
    state: input.state.trim(),
    district: input.district.trim(),
    cityVillage: input.cityVillage.trim(),
    description: input.description.trim(),
    verificationStatus: 'Pending',
    averageRating: 0,
    totalReviews: 0,
  };

  db.users.push(newUser);
  db.employers.push(newEmployer);
  db.notifications.unshift({
    id: genId('notif'),
    userId,
    title: 'Employer Account Created',
    message: 'Your employer profile is pending administrator verification. You can start posting jobs immediately.',
    type: 'verification',
    isRead: false,
    createdAt: new Date().toISOString(),
  });
  saveDb(db);
  return { ok: true, user: newUser, employer: newEmployer };
}

// --- WORKER OPERATIONS ---

export function updateWorkerProfile(updated: WorkerProfile): WorkerProfile {
  const db = loadDb();
  db.workers = db.workers.map((w) => (w.id === updated.id ? updated : w));
  db.users = db.users.map((u) =>
    u.id === updated.userId ? { ...u, fullName: updated.fullName, email: updated.email } : u
  );
  saveDb(db);
  return updated;
}

export function addWorkerCertificate(
  workerId: string,
  cert: Omit<Certificate, 'id' | 'workerId' | 'verifiedStatus' | 'uploadedAt'>
): WorkerProfile | null {
  const db = loadDb();
  const worker = db.workers.find((w) => w.id === workerId);
  if (!worker) return null;
  const newCert: Certificate = {
    ...cert,
    id: genId('cert'),
    workerId,
    verifiedStatus: 'Pending',
    uploadedAt: new Date().toISOString(),
  };
  worker.certificates = [newCert, ...worker.certificates];
  saveDb(db);
  return worker;
}

// --- JOB OPERATIONS ---

export function createJob(
  employer: EmployerProfile,
  data: Omit<
    Job,
    'id' | 'employerId' | 'employerName' | 'employerVerified' | 'postedDate' | 'status' | 'latitude' | 'longitude'
  > & { latitude?: number; longitude?: number }
): Job {
  const db = loadDb();
  const newJob: Job = {
    ...data,
    id: genId('job'),
    employerId: employer.id,
    employerName: employer.companyName,
    employerVerified: employer.verificationStatus === 'Verified',
    latitude: data.latitude ?? 12.305 + (Math.random() - 0.5) * 0.06,
    longitude: data.longitude ?? 76.625 + (Math.random() - 0.5) * 0.06,
    postedDate: new Date().toISOString().slice(0, 10),
    status: 'Open',
  };
  db.jobs.unshift(newJob);
  saveDb(db);
  return newJob;
}

export function updateJob(employerId: string, updatedJob: Job): boolean {
  const db = loadDb();
  const existing = db.jobs.find((j) => j.id === updatedJob.id);
  if (!existing || existing.employerId !== employerId) return false;
  db.jobs = db.jobs.map((j) => (j.id === updatedJob.id ? updatedJob : j));
  saveDb(db);
  return true;
}

export function deleteJob(employerId: string, jobId: string): boolean {
  const db = loadDb();
  const existing = db.jobs.find((j) => j.id === jobId);
  if (!existing || existing.employerId !== employerId) return false;
  db.jobs = db.jobs.filter((j) => j.id !== jobId);
  db.applications = db.applications.filter((a) => a.jobId !== jobId);
  db.savedJobs = db.savedJobs.filter((s) => s.jobId !== jobId);
  saveDb(db);
  return true;
}

export function setJobStatus(employerId: string, jobId: string, status: JobStatus): boolean {
  const db = loadDb();
  const job = db.jobs.find((j) => j.id === jobId);
  if (!job || job.employerId !== employerId) return false;
  job.status = status;
  if (status === 'Completed') {
    db.applications.forEach((app) => {
      if (app.jobId === jobId && app.status === 'Accepted') {
        app.status = 'Completed';
        app.updatedAt = new Date().toISOString();
      }
    });
  }
  saveDb(db);
  return true;
}

// --- APPLICATIONS & SAVED JOBS ---

export function applyToJob(
  worker: WorkerProfile,
  job: Job,
  coverNote: string
): { ok: true; application: Application } | { ok: false; error: string } {
  const db = loadDb();
  const existing = db.applications.find(
    (a) => a.jobId === job.id && a.workerId === worker.id && a.status !== 'Withdrawn'
  );
  if (existing) {
    return { ok: false, error: 'You have already applied for this job.' };
  }
  if (job.status !== 'Open') {
    return { ok: false, error: 'This job is no longer accepting applications.' };
  }

  const match = calculateJobMatch(worker, job);
  const app: Application = {
    id: genId('app'),
    jobId: job.id,
    workerId: worker.id,
    status: 'Applied',
    matchScore: match.totalScore,
    coverNote: coverNote.trim(),
    appliedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.applications = db.applications.filter((a) => !(a.jobId === job.id && a.workerId === worker.id));
  db.applications.unshift(app);

  // Notify employer
  const employer = db.employers.find((e) => e.id === job.employerId);
  if (employer) {
    db.notifications.unshift({
      id: genId('notif'),
      userId: employer.userId,
      title: `New Application for ${job.title}`,
      message: `${worker.fullName} (${worker.primarySkill}, ${match.totalScore}% match) applied for ${job.title}.`,
      type: 'application',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  }

  // Notify worker
  db.notifications.unshift({
    id: genId('notif'),
    userId: worker.userId,
    title: `Application Sent: ${job.title}`,
    message: `Your application to ${job.employerName} was submitted (${match.totalScore}% skill match).`,
    type: 'application',
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  saveDb(db);
  return { ok: true, application: app };
}

export function updateApplicationStatus(
  employerId: string,
  applicationId: string,
  newStatus: ApplicationStatus
): boolean {
  const db = loadDb();
  const app = db.applications.find((a) => a.id === applicationId);
  if (!app) return false;
  const job = db.jobs.find((j) => j.id === app.jobId);
  if (!job || job.employerId !== employerId) return false;

  app.status = newStatus;
  app.updatedAt = new Date().toISOString();

  const worker = db.workers.find((w) => w.id === app.workerId);
  if (worker) {
    const typeMap: Record<string, NotificationItem['type']> = {
      Shortlisted: 'shortlist',
      Accepted: 'acceptance',
      Rejected: 'rejection',
    };
    db.notifications.unshift({
      id: genId('notif'),
      userId: worker.userId,
      title: `Application ${newStatus}: ${job.title}`,
      message: `${job.employerName} updated your application status to "${newStatus}".`,
      type: typeMap[newStatus] || 'system',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  }

  saveDb(db);
  return true;
}

export function withdrawApplication(workerId: string, applicationId: string): boolean {
  const db = loadDb();
  const app = db.applications.find((a) => a.id === applicationId && a.workerId === workerId);
  if (!app) return false;
  if (app.status === 'Accepted' || app.status === 'Completed') return false;
  app.status = 'Withdrawn';
  app.updatedAt = new Date().toISOString();
  saveDb(db);
  return true;
}

export function toggleSaveJob(workerId: string, jobId: string): boolean {
  const db = loadDb();
  const exists = db.savedJobs.find((s) => s.workerId === workerId && s.jobId === jobId);
  if (exists) {
    db.savedJobs = db.savedJobs.filter((s) => s.id !== exists.id);
    saveDb(db);
    return false;
  } else {
    db.savedJobs.unshift({
      id: genId('save'),
      workerId,
      jobId,
      savedAt: new Date().toISOString(),
    });
    saveDb(db);
    return true;
  }
}

// --- REVIEWS ---

export function submitReview(input: {
  jobId: string;
  reviewerUserId: string;
  reviewerName: string;
  reviewerRole: UserRole;
  revieweeUserId: string;
  rating: number;
  feedback: string;
}): { ok: true; review: Review } | { ok: false; error: string } {
  const db = loadDb();
  const job = db.jobs.find((j) => j.id === input.jobId);
  if (!job || job.status !== 'Completed') {
    return { ok: false, error: 'Reviews can only be submitted after the job is marked Completed.' };
  }

  const duplicate = db.reviews.find(
    (r) =>
      r.jobId === input.jobId &&
      r.reviewerUserId === input.reviewerUserId &&
      r.revieweeUserId === input.revieweeUserId
  );
  if (duplicate) {
    return { ok: false, error: 'You have already submitted a review for this completed job.' };
  }

  const review: Review = {
    id: genId('rev'),
    jobId: input.jobId,
    reviewerUserId: input.reviewerUserId,
    reviewerName: input.reviewerName,
    reviewerRole: input.reviewerRole,
    revieweeUserId: input.revieweeUserId,
    rating: Math.max(1, Math.min(5, input.rating)),
    feedback: input.feedback.trim(),
    createdAt: new Date().toISOString(),
  };

  db.reviews.unshift(review);

  // Recalculate reviewee average rating
  const userReviews = db.reviews.filter((r) => r.revieweeUserId === input.revieweeUserId);
  const avg =
    Math.round((userReviews.reduce((acc, r) => acc + r.rating, 0) / userReviews.length) * 10) / 10;

  db.workers = db.workers.map((w) =>
    w.userId === input.revieweeUserId ? { ...w, averageRating: avg, totalReviews: userReviews.length } : w
  );
  db.employers = db.employers.map((e) =>
    e.userId === input.revieweeUserId ? { ...e, averageRating: avg, totalReviews: userReviews.length } : e
  );

  saveDb(db);
  return { ok: true, review };
}

// --- NOTIFICATIONS, MESSAGES & COMPLAINTS ---

export function markNotificationsRead(userId: string): void {
  const db = loadDb();
  db.notifications = db.notifications.map((n) => (n.userId === userId ? { ...n, isRead: true } : n));
  saveDb(db);
}

export function sendPortalMessage(
  senderUserId: string,
  senderName: string,
  receiverUserId: string,
  content: string,
  jobId?: string
): PortalMessage {
  const db = loadDb();
  const msg: PortalMessage = {
    id: genId('msg'),
    senderUserId,
    senderName,
    receiverUserId,
    jobId,
    content: content.trim(),
    createdAt: new Date().toISOString(),
  };
  db.messages.push(msg);
  saveDb(db);
  return msg;
}

export function submitComplaint(
  reporterUserId: string,
  reporterName: string,
  subject: string,
  category: string,
  description: string,
  relatedJobId?: string
): Complaint {
  const db = loadDb();
  const complaint: Complaint = {
    id: genId('comp'),
    reporterUserId,
    reporterName,
    subject: subject.trim(),
    category,
    description: description.trim(),
    relatedJobId,
    status: 'Open',
    createdAt: new Date().toISOString(),
  };
  db.complaints.unshift(complaint);
  saveDb(db);
  return complaint;
}

export function submitContactForm(data: Omit<ContactSubmission, 'id' | 'createdAt'>): ContactSubmission {
  const db = loadDb();
  const entry: ContactSubmission = {
    ...data,
    id: genId('contact'),
    createdAt: new Date().toISOString(),
  };
  db.contactSubmissions.unshift(entry);
  saveDb(db);
  return entry;
}

// --- ADMIN ACTIONS (Role-Checked) ---

export function adminVerifyEmployer(
  adminUser: User,
  employerId: string,
  status: VerificationStatus
): boolean {
  if (adminUser.role !== 'admin') return false;
  const db = loadDb();
  const emp = db.employers.find((e) => e.id === employerId);
  if (!emp) return false;

  emp.verificationStatus = status;
  emp.verifiedAt = status === 'Verified' ? new Date().toISOString() : undefined;

  // Sync employerVerified flag on jobs
  db.jobs = db.jobs.map((j) =>
    j.employerId === employerId ? { ...j, employerVerified: status === 'Verified' } : j
  );

  db.notifications.unshift({
    id: genId('notif'),
    userId: emp.userId,
    title: `Employer Verification ${status}`,
    message:
      status === 'Verified'
        ? 'Your employer profile has been verified by KaamConnect Admin. Your job listings now carry the Verified badge.'
        : `Your verification status was updated to ${status}.`,
    type: 'verification',
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  saveDb(db);
  return true;
}

export function adminToggleUserActive(adminUser: User, targetUserId: string): boolean {
  if (adminUser.role !== 'admin' || adminUser.id === targetUserId) return false;
  const db = loadDb();
  const user = db.users.find((u) => u.id === targetUserId);
  if (!user) return false;
  user.isActive = !user.isActive;
  saveDb(db);
  return true;
}

export function adminModerateJob(adminUser: User, jobId: string, status: JobStatus): boolean {
  if (adminUser.role !== 'admin') return false;
  const db = loadDb();
  const job = db.jobs.find((j) => j.id === jobId);
  if (!job) return false;
  job.status = status;
  saveDb(db);
  return true;
}

export function adminUpdateComplaint(
  adminUser: User,
  complaintId: string,
  status: Complaint['status'],
  adminNotes: string
): boolean {
  if (adminUser.role !== 'admin') return false;
  const db = loadDb();
  const comp = db.complaints.find((c) => c.id === complaintId);
  if (!comp) return false;
  comp.status = status;
  comp.adminNotes = adminNotes;
  saveDb(db);
  return true;
}
