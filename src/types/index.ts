export type UserRole = 'worker' | 'employer' | 'admin';

export type AvailabilityStatus =
  | 'Available Immediately'
  | 'Available This Week'
  | 'Busy / Engaged'
  | 'Part-Time Only';

export type JobAvailabilityRequirement = 'Immediate' | 'This Week' | 'Flexible';

export type JobType = 'Daily Wage' | 'Contract' | 'Full-Time Local' | 'Seasonal';

export type JobStatus = 'Open' | 'Filled' | 'Completed' | 'Removed';

export type ApplicationStatus =
  | 'Applied'
  | 'Under Review'
  | 'Shortlisted'
  | 'Accepted'
  | 'Rejected'
  | 'Completed'
  | 'Withdrawn';

export type VerificationStatus = 'Pending' | 'Verified' | 'Rejected';

export type Language = 'en' | 'kn';

export const JOB_CATEGORIES = [
  'Construction Worker',
  'Electrician',
  'Plumber',
  'Carpenter',
  'Painter',
  'Agricultural Worker',
  'Housekeeping',
  'Driver',
  'Delivery Worker',
  'Gardener',
  'Security Guard',
] as const;

export type JobCategory = (typeof JOB_CATEGORIES)[number];

export interface User {
  id: string;
  role: UserRole;
  fullName: string;
  mobileNumber: string;
  email?: string;
  passwordHash: string;
  isActive: boolean;
  createdAt: string;
}

export interface Certificate {
  id: string;
  workerId: string;
  title: string;
  issuingAuthority: string;
  issueYear: number;
  fileName: string;
  fileType: string;
  fileSizeKb: number;
  verifiedStatus: 'Pending' | 'Verified';
  uploadedAt: string;
}

export interface WorkerProfile {
  id: string;
  userId: string;
  fullName: string;
  mobileNumber: string;
  email?: string;
  state: string;
  district: string;
  cityVillage: string;
  workLocation: string;
  latitude?: number;
  longitude?: number;
  primarySkill: string;
  additionalSkills: string[];
  yearsExperience: number;
  expectedDailyWage: number;
  availabilityStatus: AvailabilityStatus;
  profilePhoto?: string;
  workHistory: string;
  bio: string;
  certificates: Certificate[];
  averageRating: number;
  totalReviews: number;
}

export interface EmployerProfile {
  id: string;
  userId: string;
  companyName: string;
  contactPerson: string;
  mobileNumber: string;
  email: string;
  businessCategory: string;
  businessLocation: string;
  state: string;
  district: string;
  cityVillage: string;
  description: string;
  verificationStatus: VerificationStatus;
  verifiedAt?: string;
  averageRating: number;
  totalReviews: number;
}

export interface Job {
  id: string;
  employerId: string;
  employerName: string;
  employerVerified: boolean;
  title: string;
  category: string;
  description: string;
  requiredSkills: string[];
  state: string;
  district: string;
  cityVillage: string;
  jobLocation: string;
  latitude: number;
  longitude: number;
  dailyWage: number;
  workingHours: string;
  experienceRequired: number;
  vacancies: number;
  jobDuration: string;
  jobType: JobType;
  requiredAvailability: JobAvailabilityRequirement;
  startDate: string;
  applicationDeadline: string;
  contactPhone: string;
  postedDate: string;
  status: JobStatus;
}

export interface Application {
  id: string;
  jobId: string;
  workerId: string;
  status: ApplicationStatus;
  matchScore: number;
  coverNote: string;
  appliedAt: string;
  updatedAt: string;
}

export interface SavedJob {
  id: string;
  workerId: string;
  jobId: string;
  savedAt: string;
}

export interface Review {
  id: string;
  jobId: string;
  reviewerUserId: string;
  reviewerName: string;
  reviewerRole: UserRole;
  revieweeUserId: string;
  rating: number;
  feedback: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'application' | 'shortlist' | 'acceptance' | 'rejection' | 'verification' | 'system';
  isRead: boolean;
  createdAt: string;
}

export interface Complaint {
  id: string;
  reporterUserId: string;
  reporterName: string;
  subject: string;
  category: string;
  description: string;
  relatedJobId?: string;
  status: 'Open' | 'Under Investigation' | 'Resolved' | 'Dismissed';
  adminNotes?: string;
  createdAt: string;
}

export interface PortalMessage {
  id: string;
  senderUserId: string;
  senderName: string;
  receiverUserId: string;
  jobId?: string;
  content: string;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface MatchBreakdown {
  skillScore: number;
  locationScore: number;
  experienceScore: number;
  availabilityScore: number;
}

export interface MatchResult {
  totalScore: number;
  tier: 'Excellent Match' | 'Good Match' | 'Partial Match';
  breakdown: MatchBreakdown;
  reasons: string[];
}
