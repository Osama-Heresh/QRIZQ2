/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  onSnapshot, 
  deleteDoc, 
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  DocumentSnapshot
} from 'firebase/firestore';
import { db } from './firebase';
import { 
  User, 
  Provider, 
  JobPost, 
  JobApplication, 
  Rating, 
  Complaint, 
  Sponsor, 
  AuditLog, 
  ClanName, 
  UserRole 
} from './types';
import { INITIAL_USERS, INITIAL_JOBS, INITIAL_COMPLAINTS, INITIAL_SPONSORS } from './data';

// Helper to determine if app is running in production mode
export function isProductionMode(): boolean {
  return ((import.meta as any).env?.VITE_APP_MODE === 'production');
}

/**
 * Handle and format Firestore errors for clean UX and security logging.
 */
export function handleFirestoreError(error: unknown, operation: string): string {
  const err = error as { code?: string; message?: string };
  console.error(`[Firestore Error - ${operation}]:`, err);
  
  if (err.code === 'permission-denied') {
    return 'ليس لديك الصلاحيات الكافية لتنفيذ هذا الإجراء وفقاً لقواعد الحوكمة العائلية.';
  }
  if (err.code === 'not-found') {
    return 'السجل المطلوب غير موجود في قاعدة البيانات.';
  }
  if (err.code === 'already-exists') {
    return 'هذا السجل مسجل بالفعل مسبقاً.';
  }
  if (err.code === 'unauthenticated') {
    return 'يجب تسجيل الدخول أولاً لتنفيذ هذه العملية.';
  }
  return 'تعذر الاتصال بقاعدة البيانات حالياً. يرجى المحاولة مرة أخرى.';
}

/**
 * Audit Logging Helper (auditLogs collection)
 */
export async function logAuditEvent(audit: Omit<AuditLog, 'id' | 'timestamp'>) {
  try {
    const logId = `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const fullLog: AuditLog = {
      ...audit,
      id: logId,
      timestamp: new Date().toISOString()
    };
    await setDoc(doc(db, 'auditLogs', logId), fullLog);
  } catch (error) {
    console.warn('[Audit Log Error]:', error);
  }
}

/**
 * Helper to seed database ONLY in Demo Mode when empty.
 * In Production mode, this function is a NO-OP.
 */
export async function seedDatabaseIfEmpty() {
  if (isProductionMode()) {
    // Strictly forbidden in Production!
    return;
  }

  try {
    const usersSnapshot = await getDocs(collection(db, 'users'));
    const existingUserIds = new Set(usersSnapshot.docs.map(doc => doc.id));
    
    let seededCount = 0;
    for (const u of INITIAL_USERS) {
      if (!existingUserIds.has(u.id)) {
        await setDoc(doc(db, 'users', u.id), u);
        // Also seed provider doc if provider
        if (u.role === 'provider') {
          const providerDoc: Provider = {
            id: u.id,
            ownerUid: u.id,
            name: u.name,
            family: u.family,
            clan: u.clan,
            businessName: u.serviceTitle || u.name,
            serviceTitle: u.serviceTitle || 'خدمة متخصصة',
            serviceCategory: u.serviceCategory || 'أخرى',
            serviceDescription: u.serviceDescription || '',
            location: u.location,
            country: u.country || 'الأردن',
            publicPhone: u.phone,
            discountPercentage: u.discountPercentage || 15,
            rating: u.rating || 5,
            ratingCount: u.ratingCount || 1,
            status: u.status,
            createdAt: u.createdAt || new Date().toISOString().split('T')[0]
          };
          await setDoc(doc(db, 'providers', u.id), providerDoc);
        }
        seededCount++;
      }
    }
    
    // Seed missing jobs
    const jobsSnapshot = await getDocs(collection(db, 'jobs'));
    const existingJobIds = new Set(jobsSnapshot.docs.map(doc => doc.id));
    for (const j of INITIAL_JOBS) {
      if (!existingJobIds.has(j.id)) {
        await setDoc(doc(db, 'jobs', j.id), { ...j, ownerUid: j.publisherId });
      }
    }
    
    // Seed missing sponsors
    const sponsorsSnapshot = await getDocs(collection(db, 'sponsors'));
    const existingSponsorIds = new Set(sponsorsSnapshot.docs.map(doc => doc.id));
    for (const s of INITIAL_SPONSORS) {
      if (!existingSponsorIds.has(s.id)) {
        await setDoc(doc(db, 'sponsors', s.id), s);
      }
    }
  } catch (error) {
    console.warn('Demo seeding skipped or restricted by security rules:', error);
  }
}

/**
 * Force recreate all original demo data in Firestore (DEMO MODE ONLY).
 */
export async function forceRecreateDemoData() {
  if (isProductionMode()) {
    throw new Error('عملية إعادة حشو البيانات التجريبية محظورة تماماً في بيئة الإنتاج الفعلي (Production Mode).');
  }

  try {
    for (const u of INITIAL_USERS) {
      await setDoc(doc(db, 'users', u.id), u);
      if (u.role === 'provider') {
        const providerDoc: Provider = {
          id: u.id,
          ownerUid: u.id,
          name: u.name,
          family: u.family,
          clan: u.clan,
          businessName: u.serviceTitle || u.name,
          serviceTitle: u.serviceTitle || 'خدمة متخصصة',
          serviceCategory: u.serviceCategory || 'أخرى',
          serviceDescription: u.serviceDescription || '',
          location: u.location,
          country: u.country || 'الأردن',
          publicPhone: u.phone,
          discountPercentage: u.discountPercentage || 15,
          rating: u.rating || 5,
          ratingCount: u.ratingCount || 1,
          status: u.status,
          createdAt: u.createdAt || new Date().toISOString().split('T')[0]
        };
        await setDoc(doc(db, 'providers', u.id), providerDoc);
      }
    }
    for (const j of INITIAL_JOBS) {
      await setDoc(doc(db, 'jobs', j.id), { ...j, ownerUid: j.publisherId });
    }
    for (const c of INITIAL_COMPLAINTS) {
      await setDoc(doc(db, 'complaints', c.id), c);
    }
    for (const s of INITIAL_SPONSORS) {
      await setDoc(doc(db, 'sponsors', s.id), s);
    }
  } catch (error) {
    const msg = handleFirestoreError(error, 'forceRecreateDemoData');
    throw new Error(msg);
  }
}

// ===============================================================
// 1. Providers Directory Listeners & Queries
// ===============================================================

/**
 * Live synchronization of approved public providers
 */
export function listenToApprovedProviders(callback: (providers: Provider[], error?: string) => void) {
  const providersRef = collection(db, 'providers');
  const q = query(providersRef, where('status', '==', 'approved'));
  
  return onSnapshot(q, (snapshot) => {
    const list: Provider[] = [];
    snapshot.forEach((doc) => {
      list.push({ id: doc.id, ...doc.data() } as Provider);
    });
    callback(list);
  }, (err) => {
    console.warn('Error synchronizing approved providers:', err);
    callback([], isProductionMode() ? 'تعذر الاتصال بقاعدة البيانات حالياً. يرجى المحاولة مرة أخرى.' : undefined);
  });
}

/**
 * Paginated query for public providers
 */
export async function getApprovedProvidersPaginated(pageSize = 12, lastDoc?: DocumentSnapshot) {
  try {
    const providersRef = collection(db, 'providers');
    let q = query(providersRef, where('status', '==', 'approved'), limit(pageSize));
    if (lastDoc) {
      q = query(providersRef, where('status', '==', 'approved'), startAfter(lastDoc), limit(pageSize));
    }
    const snap = await getDocs(q);
    const list: Provider[] = [];
    snap.forEach(d => list.push({ id: d.id, ...d.data() } as Provider));
    return {
      providers: list,
      lastVisible: snap.docs[snap.docs.length - 1] || null
    };
  } catch (error) {
    const msg = handleFirestoreError(error, 'getApprovedProvidersPaginated');
    throw new Error(msg);
  }
}

// ===============================================================
// 2. Users (Private Profiles & Admin/Supervisor Queries)
// ===============================================================

/**
 * Live synchronization of users for admin or supervisor
 */
export function listenToUsers(
  currentUser: User | null,
  callback: (users: User[], error?: string) => void
) {
  const usersRef = collection(db, 'users');

  let q = query(usersRef);
  if (currentUser?.role === 'supervisor') {
    // Supervisor only queries their own clan members
    q = query(usersRef, where('clan', '==', currentUser.clan));
  }

  return onSnapshot(q, (snapshot) => {
    const users: User[] = [];
    snapshot.forEach((doc) => {
      users.push({ id: doc.id, ...doc.data() } as User);
    });
    callback(users);
  }, (err) => {
    console.warn('Error synchronizing users:', err);
    callback([], isProductionMode() ? 'تعذر الاتصال بسجل الأعضاء.' : undefined);
  });
}

/**
 * Save / update private user profile and sync public provider document if role is provider
 */
export async function saveUserProfile(user: User, actorUser?: User | null) {
  try {
    const sanitizedUser: Partial<User> = {
      id: user.id,
      name: user.name,
      role: user.role,
      clan: user.clan,
      family: user.family,
      phone: user.phone,
      email: user.email,
      location: user.location,
      country: user.country || 'الأردن',
      status: user.status,
      createdAt: user.createdAt || new Date().toISOString().split('T')[0]
    };

    if (user.approvedBy) sanitizedUser.approvedBy = user.approvedBy;
    if (user.approvedAt) sanitizedUser.approvedAt = user.approvedAt;
    if (user.serviceTitle) sanitizedUser.serviceTitle = user.serviceTitle;
    if (user.serviceCategory) sanitizedUser.serviceCategory = user.serviceCategory;
    if (user.serviceDescription) sanitizedUser.serviceDescription = user.serviceDescription;
    if (user.discountPercentage !== undefined) sanitizedUser.discountPercentage = user.discountPercentage;
    if (user.rating !== undefined) sanitizedUser.rating = user.rating;
    if (user.ratingCount !== undefined) sanitizedUser.ratingCount = user.ratingCount;
    if (user.votedUsers) sanitizedUser.votedUsers = user.votedUsers;

    // Save to private /users/{uid}
    await setDoc(doc(db, 'users', user.id), sanitizedUser, { merge: true });

    // If user is a provider, also sync to public /providers/{uid}
    if (user.role === 'provider' && user.serviceTitle) {
      const providerPayload: Provider = {
        id: user.id,
        ownerUid: user.id,
        name: user.name,
        family: user.family,
        clan: user.clan,
        businessName: user.serviceTitle || user.name,
        serviceTitle: user.serviceTitle || 'خدمة حرفية أو مهنية',
        serviceCategory: user.serviceCategory || 'أخرى',
        serviceDescription: user.serviceDescription || '',
        location: user.location,
        country: user.country || 'الأردن',
        publicPhone: user.phone,
        discountPercentage: user.discountPercentage || 15,
        rating: user.rating || 5.0,
        ratingCount: user.ratingCount || 1,
        status: user.status,
        approvedBy: user.approvedBy,
        approvedAt: user.approvedAt,
        createdAt: user.createdAt || new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString()
      };
      await setDoc(doc(db, 'providers', user.id), providerPayload, { merge: true });
    }

    // Audit log
    if (actorUser) {
      await logAuditEvent({
        actorUid: actorUser.id,
        actorName: actorUser.name,
        actorRole: actorUser.role,
        action: 'save_user_profile',
        targetId: user.id,
        targetType: 'user',
        details: `حفظ/تحديث ملف المستخدم [${user.name}] برتبة [${user.role}] وحالة [${user.status}]`
      });
    }
  } catch (error) {
    const msg = handleFirestoreError(error, 'saveUserProfile');
    throw new Error(msg);
  }
}

/**
 * Delete user profile and matching provider profile
 */
export async function deleteUserProfile(userId: string, actorUser?: User | null) {
  try {
    await deleteDoc(doc(db, 'users', userId));
    // Also attempt deleting provider profile if exists
    try {
      await deleteDoc(doc(db, 'providers', userId));
    } catch {
      // ignore
    }

    if (actorUser) {
      await logAuditEvent({
        actorUid: actorUser.id,
        actorName: actorUser.name,
        actorRole: actorUser.role,
        action: 'delete_user',
        targetId: userId,
        targetType: 'user',
        details: `حذف حساب المستخدم [${userId}] نهائياً من قبل الإدارة`
      });
    }
  } catch (error) {
    const msg = handleFirestoreError(error, 'deleteUserProfile');
    throw new Error(msg);
  }
}

// ===============================================================
// 3. Jobs Collection
// ===============================================================

export function listenToJobs(callback: (jobs: JobPost[], error?: string) => void) {
  const jobsRef = collection(db, 'jobs');
  const q = query(jobsRef, orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const jobs: JobPost[] = [];
    snapshot.forEach((doc) => {
      jobs.push({ id: doc.id, ...doc.data() } as JobPost);
    });
    callback(jobs);
  }, (error) => {
    console.warn('Error synchronizing jobs:', error);
    callback([], isProductionMode() ? 'تعذر الاتصال بفرص العمل.' : undefined);
  });
}

export async function saveJobPost(job: JobPost, actorUser?: User | null) {
  try {
    const payload = {
      ...job,
      ownerUid: job.ownerUid || job.publisherId || actorUser?.id
    };
    await setDoc(doc(db, 'jobs', job.id), payload, { merge: true });

    if (actorUser) {
      await logAuditEvent({
        actorUid: actorUser.id,
        actorName: actorUser.name,
        actorRole: actorUser.role,
        action: 'save_job_post',
        targetId: job.id,
        targetType: 'job',
        details: `نشر/تعديل فرصة عمل: [${job.title}] للمنشأة [${job.businessName}]`
      });
    }
  } catch (error) {
    const msg = handleFirestoreError(error, 'saveJobPost');
    throw new Error(msg);
  }
}

export async function deleteJobPost(jobId: string, actorUser?: User | null) {
  try {
    await deleteDoc(doc(db, 'jobs', jobId));

    if (actorUser) {
      await logAuditEvent({
        actorUid: actorUser.id,
        actorName: actorUser.name,
        actorRole: actorUser.role,
        action: 'delete_job_post',
        targetId: jobId,
        targetType: 'job',
        details: `حذف فرصة العمل [${jobId}]`
      });
    }
  } catch (error) {
    const msg = handleFirestoreError(error, 'deleteJobPost');
    throw new Error(msg);
  }
}

// ===============================================================
// 4. Job Applications Collection
// ===============================================================

export async function submitJobApplication(application: Omit<JobApplication, 'id' | 'createdAt' | 'status'>) {
  try {
    const appId = `app_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const fullApp: JobApplication = {
      ...application,
      id: appId,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'jobApplications', appId), fullApp);
    return appId;
  } catch (error) {
    const msg = handleFirestoreError(error, 'submitJobApplication');
    throw new Error(msg);
  }
}

export function listenToJobApplications(
  userId: string, 
  userRole: UserRole, 
  callback: (apps: JobApplication[]) => void
) {
  const appsRef = collection(db, 'jobApplications');
  let q = query(appsRef, where('applicantUid', '==', userId));
  if (userRole === 'admin') {
    q = query(appsRef, orderBy('createdAt', 'desc'));
  }
  return onSnapshot(q, (snapshot) => {
    const list: JobApplication[] = [];
    snapshot.forEach(doc => list.push({ id: doc.id, ...doc.data() } as JobApplication));
    callback(list);
  }, (err) => {
    console.warn('Error synchronizing job applications:', err);
    callback([]);
  });
}

// ===============================================================
// 5. Ratings Collection
// ===============================================================

export async function submitRating(rating: Omit<Rating, 'id' | 'createdAt'>) {
  try {
    const ratingId = `rat_${rating.reviewerUid}_${rating.providerId}`;
    const fullRating: Rating = {
      ...rating,
      id: ratingId,
      createdAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'ratings', ratingId), fullRating, { merge: true });

    // Update aggregate on provider document if authorized
    try {
      const providerRef = doc(db, 'providers', rating.providerId);
      const provSnap = await getDoc(providerRef);
      if (provSnap.exists()) {
        const provData = provSnap.data() as Provider;
        const currentAvg = provData.rating || 5.0;
        const currentCount = provData.ratingCount || 1;
        const newCount = currentCount + 1;
        const newAvg = Math.round(((currentAvg * currentCount + rating.rating) / newCount) * 10) / 10;
        await updateDoc(providerRef, {
          rating: newAvg,
          ratingCount: newCount
        });
      }
    } catch {
      // Ignore rating aggregate update if restricted by rules
    }
  } catch (error) {
    const msg = handleFirestoreError(error, 'submitRating');
    throw new Error(msg);
  }
}

// ===============================================================
// 6. Complaints Collection
// ===============================================================

export function listenToComplaints(
  currentUser: User | null,
  callback: (complaints: Complaint[], error?: string) => void
) {
  const complaintsRef = collection(db, 'complaints');
  let q = query(complaintsRef, orderBy('createdAt', 'desc'));
  
  // If not admin, restrict query to the user's own complaints
  if (currentUser && currentUser.role !== 'admin') {
    q = query(complaintsRef, where('userId', '==', currentUser.id), orderBy('createdAt', 'desc'));
  }

  return onSnapshot(q, (snapshot) => {
    const complaints: Complaint[] = [];
    snapshot.forEach((doc) => {
      complaints.push({ id: doc.id, ...doc.data() } as Complaint);
    });
    callback(complaints);
  }, (error) => {
    console.warn('Error synchronizing complaints:', error);
    callback([], isProductionMode() ? 'تعذر الاتصال بمكتب الشكاوى.' : undefined);
  });
}

export async function saveComplaintDoc(complaint: Complaint) {
  try {
    await setDoc(doc(db, 'complaints', complaint.id), complaint, { merge: true });
  } catch (error) {
    const msg = handleFirestoreError(error, 'saveComplaintDoc');
    throw new Error(msg);
  }
}

// ===============================================================
// 7. Sponsors Collection
// ===============================================================

export function listenToSponsors(callback: (sponsors: Sponsor[], error?: string) => void) {
  const sponsorsRef = collection(db, 'sponsors');
  return onSnapshot(sponsorsRef, (snapshot) => {
    const sponsors: Sponsor[] = [];
    snapshot.forEach((doc) => {
      sponsors.push({ id: doc.id, ...doc.data() } as Sponsor);
    });
    callback(sponsors);
  }, (error) => {
    console.warn('Error synchronizing sponsors:', error);
    callback([], isProductionMode() ? 'تعذر الاتصال ببيانات الرعاة.' : undefined);
  });
}

export async function saveSponsor(sponsor: Sponsor, actorUser?: User | null) {
  try {
    await setDoc(doc(db, 'sponsors', sponsor.id), sponsor, { merge: true });

    if (actorUser) {
      await logAuditEvent({
        actorUid: actorUser.id,
        actorName: actorUser.name,
        actorRole: actorUser.role,
        action: 'save_sponsor',
        targetId: sponsor.id,
        targetType: 'sponsor',
        details: `إضافة/تحديث بيانات الراعي [${sponsor.name}] بفئة [${sponsor.tier}]`
      });
    }
  } catch (error) {
    const msg = handleFirestoreError(error, 'saveSponsor');
    throw new Error(msg);
  }
}

export async function deleteSponsor(sponsorId: string, actorUser?: User | null) {
  try {
    await deleteDoc(doc(db, 'sponsors', sponsorId));

    if (actorUser) {
      await logAuditEvent({
        actorUid: actorUser.id,
        actorName: actorUser.name,
        actorRole: actorUser.role,
        action: 'delete_sponsor',
        targetId: sponsorId,
        targetType: 'sponsor',
        details: `حذف حملة الراعي [${sponsorId}]`
      });
    }
  } catch (error) {
    const msg = handleFirestoreError(error, 'deleteSponsor');
    throw new Error(msg);
  }
}

export async function incrementSponsorMetric(sponsorId: string, metric: 'totalViews' | 'totalClicks') {
  const docRef = doc(db, 'sponsors', sponsorId);
  try {
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      const currentVal = data[metric] || 0;
      await updateDoc(docRef, { [metric]: currentVal + 1 });
    }
  } catch (error) {
    console.warn('Error updating sponsor metrics:', error);
  }
}
