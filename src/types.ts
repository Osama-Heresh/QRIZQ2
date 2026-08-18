/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AppMode = 'demo' | 'production';

export type ClanName = 'نزال' | 'شريم' | 'داوود' | 'زيد';

export type UserRole = 'seeker' | 'provider' | 'supervisor' | 'admin';

export type UserStatus = 'pending' | 'approved' | 'rejected';

/**
 * Private member profile (stored in /users/{uid})
 */
export interface User {
  id: string;
  name: string;
  role: UserRole;
  clan: ClanName;
  family: string;
  phone: string;
  email: string;
  location: string;
  country?: string;
  status: UserStatus;
  approvedBy?: string; // UID of supervisor/admin who approved
  approvedAt?: string;
  createdAt: string;

  // Provider-specific metadata if role === 'provider'
  serviceTitle?: string;
  serviceCategory?: string;
  serviceDescription?: string;
  discountPercentage?: number;
  rating?: number;
  ratingCount?: number;
  votedUsers?: string[];
}

/**
 * Public provider record (stored in /providers/{providerId})
 */
export interface Provider {
  id: string;
  ownerUid: string;
  name: string;
  family?: string;
  clan: ClanName;
  businessName?: string;
  serviceTitle: string;
  serviceCategory: string;
  serviceDescription: string;
  location: string;
  country?: string;
  publicPhone?: string;
  publicWhatsApp?: string;
  discountPercentage?: number;
  rating?: number;
  ratingCount?: number;
  status: UserStatus;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

/**
 * Job vacancy record (stored in /jobs/{jobId})
 */
export interface JobPost {
  id: string;
  ownerUid?: string;
  publisherId: string;
  publisherName: string;
  publisherClan: ClanName;
  title: string;
  businessName: string;
  category: string;
  location: string;
  country?: string;
  salary?: string;
  requirements?: string[];
  description: string;
  phone: string;
  createdAt: string;
}

/**
 * Private candidate job application (stored in /jobApplications/{applicationId})
 */
export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  jobOwnerUid: string;
  applicantUid: string;
  applicantName: string;
  applicantPhone: string;
  applicantNotes?: string;
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
  createdAt: string;
}

/**
 * Verified user rating & review (stored in /ratings/{ratingId})
 */
export interface Rating {
  id: string;
  providerId: string;
  providerOwnerUid?: string;
  reviewerUid: string;
  reviewerName: string;
  rating: number;
  review?: string;
  createdAt: string;
}

export interface ClanSupervisorInfo {
  id: string;
  name: string;
  clanName: ClanName;
  phone: string;
  avatar: string;
}

export interface Complaint {
  id: string;
  name: string;
  phone: string;
  email: string;
  userId?: string;
  type: 'complaint' | 'suggestion';
  targetProviderId?: string;
  targetProviderName?: string;
  subject: string;
  content: string;
  createdAt: string;
  status: 'pending' | 'resolved';
  notes?: string;
}

export type SponsorTier = 'diamond' | 'platinum' | 'gold' | 'silver' | 'bronze';

export interface Sponsor {
  id: string;
  name: string;
  tier: SponsorTier;
  logoUrl: string;
  websiteUrl: string;
  status: 'active' | 'inactive';
  startDate: string;
  endDate: string;
  totalViews?: number;
  totalClicks?: number;
}

/**
 * Security & administrative audit log (stored in /auditLogs/{logId})
 */
export interface AuditLog {
  id: string;
  actorUid: string;
  actorName?: string;
  actorRole: string;
  action: string;
  targetId: string;
  targetType?: string;
  details?: string;
  timestamp: string;
}
