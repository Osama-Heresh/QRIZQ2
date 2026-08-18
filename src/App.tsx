/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import QuickRoleSwitcher from './components/QuickRoleSwitcher';
import RegistrationModal from './components/RegistrationModal';
import SearchDashboard from './components/SearchDashboard';
import SupervisorPanel from './components/SupervisorPanel';
import AdminDashboard from './components/AdminDashboard';
import JobBoard from './components/JobBoard';
import ComplaintsPage from './components/ComplaintsPage';

import { User, JobPost, ClanName, Complaint, UserRole, Sponsor, AppMode } from './types';
import { INITIAL_USERS, INITIAL_JOBS, INITIAL_COMPLAINTS, INITIAL_SPONSORS } from './data';
import { Heart, Landmark, Shield, Info, Sparkles, AlertTriangle } from 'lucide-react';

import { auth, db } from './firebase';
import { doc, getDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import {
  isProductionMode,
  seedDatabaseIfEmpty,
  listenToUsers,
  listenToApprovedProviders,
  listenToJobs,
  listenToComplaints,
  listenToSponsors,
  saveUserProfile,
  deleteUserProfile,
  saveJobPost,
  deleteJobPost,
  saveComplaintDoc,
  saveSponsor,
  deleteSponsor,
  submitRating,
  logAuditEvent
} from './dbService';

export default function App() {
  // Production vs Demo Environment is strictly determined by build/env
  const isProd = isProductionMode();
  const appMode: AppMode = isProd ? 'production' : 'demo';
  
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [publicProviders, setPublicProviders] = useState<User[]>([]);
  const [allJobs, setAllJobs] = useState<JobPost[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [dbError, setDbError] = useState<string | null>(null);
  
  const [activeTab, setActiveTab] = useState<'directory' | 'jobs' | 'supervisor' | 'admin' | 'complaints'>('directory');
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  // Initialize and synchronise with Firestore in Real-Time
  useEffect(() => {
    // 1. Listen to Firebase Authentication State
    const unsubscribeAuth = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          await firebaseUser.reload();
        } catch (e) {
          console.warn('Authentication reload check:', e);
        }

        if (firebaseUser.emailVerified) {
          const docRef = doc(db, 'users', firebaseUser.uid);
          const docSnap = await getDoc(docRef);
          
          if (docSnap.exists()) {
            setCurrentUser(docSnap.data() as User);
          } else {
            // Auto-provision initial pending profile
            const fallbackProfile: User = {
              id: firebaseUser.uid,
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'عضو جديد',
              role: 'seeker',
              clan: 'شريم',
              family: 'شريم',
              phone: '079000000',
              email: firebaseUser.email || '',
              location: 'عمان - الأردن',
              country: 'الأردن',
              status: 'pending',
              createdAt: new Date().toISOString().split('T')[0]
            };
            try {
              await saveUserProfile(fallbackProfile);
              setCurrentUser(fallbackProfile);
            } catch (err) {
              console.warn('Could not auto-provision profile:', err);
            }
          }
        } else {
          setCurrentUser(null);
        }
      } else {
        if (isProd) {
          setCurrentUser(null);
        }
      }
    });

    // 2. Listen to public approved providers directory
    const unsubscribeProviders = listenToApprovedProviders((provList) => {
      const converted: User[] = provList.map(p => ({
        id: p.id,
        name: p.name,
        role: 'provider' as const,
        clan: p.clan,
        family: p.family || p.name.split(' ').pop() || 'قلقيلية',
        phone: p.publicPhone || '',
        email: '',
        location: p.location,
        country: p.country,
        status: p.status,
        serviceTitle: p.serviceTitle,
        serviceCategory: p.serviceCategory,
        serviceDescription: p.serviceDescription,
        discountPercentage: p.discountPercentage,
        rating: p.rating,
        ratingCount: p.ratingCount,
        approvedBy: p.approvedBy,
        approvedAt: p.approvedAt,
        createdAt: p.createdAt
      }));
      setPublicProviders(converted);
    });

    // 3. Listen to public jobs collection
    const unsubscribeJobs = listenToJobs((jobs, err) => {
      if (err && isProd) setDbError(err);
      if (isProd) {
        setAllJobs(jobs);
      } else {
        setAllJobs(jobs.length > 0 ? jobs : INITIAL_JOBS);
      }
    });

    // 4. Listen to public sponsors collection
    const unsubscribeSponsors = listenToSponsors((sps, err) => {
      if (err && isProd) setDbError(err);
      if (isProd) {
        setSponsors(sps);
      } else {
        setSponsors(sps.length > 0 ? sps : INITIAL_SPONSORS);
      }
    });

    return () => {
      unsubscribeAuth();
      unsubscribeProviders();
      unsubscribeJobs();
      unsubscribeSponsors();
    };
  }, [isProd]);

  // Role-scoped collection listeners (users & complaints)
  useEffect(() => {
    let unsubscribeUsers: (() => void) | null = null;
    let unsubscribeComplaints: (() => void) | null = null;

    // Only subscribe to users collection if user has admin/supervisor privileges
    if (currentUser && (currentUser.role === 'admin' || currentUser.role === 'supervisor')) {
      unsubscribeUsers = listenToUsers(currentUser, (users, err) => {
        if (err && isProd) {
          setDbError(err);
        } else {
          setDbError(null);
        }

        if (isProd) {
          setAllUsers(users);
        } else {
          setAllUsers(users.length > 0 ? users : INITIAL_USERS);
        }
      });
    } else {
      // For unauthenticated/regular seekers in production, keep existing user profile if loaded
      if (currentUser) {
        setAllUsers([currentUser]);
      } else {
        setAllUsers(isProd ? [] : INITIAL_USERS);
      }
    }

    // Only subscribe to complaints if authenticated
    if (currentUser) {
      unsubscribeComplaints = listenToComplaints(currentUser, (complaintsList, err) => {
        if (err && isProd) setDbError(err);
        if (isProd) {
          setComplaints(complaintsList);
        } else {
          setComplaints(complaintsList.length > 0 ? complaintsList : INITIAL_COMPLAINTS);
        }
      });
    } else {
      setComplaints(isProd ? [] : INITIAL_COMPLAINTS);
    }

    return () => {
      if (unsubscribeUsers) unsubscribeUsers();
      if (unsubscribeComplaints) unsubscribeComplaints();
    };
  }, [isProd, currentUser?.id, currentUser?.role, currentUser?.clan]);

  // Synchronise currently logged-in user with their live DB profile
  useEffect(() => {
    if (!currentUser) return;
    const updated = allUsers.find((u) => u.id === currentUser.id);
    if (updated && JSON.stringify(updated) !== JSON.stringify(currentUser)) {
      setCurrentUser(updated);
    }
  }, [allUsers, currentUser]);

  // Sign out handler
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      setActiveTab('directory');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  // Submit Complaint / Suggestion
  const handleSubmitComplaint = async (newComplaint: Complaint) => {
    try {
      await saveComplaintDoc(newComplaint);
    } catch (e) {
      console.error('Firestore save complaint failure', e);
    }
  };

  // Resolve Complaint
  const handleResolveComplaint = async (complaintId: string, notes: string) => {
    const c = complaints.find(item => item.id === complaintId);
    if (!c) return;
    try {
      const updated = { ...c, status: 'resolved' as const, notes };
      await saveComplaintDoc(updated);
      if (currentUser) {
        await logAuditEvent({
          actorUid: currentUser.id,
          actorName: currentUser.name,
          actorRole: currentUser.role,
          action: 'resolve_complaint',
          targetId: complaintId,
          targetType: 'complaint',
          details: `معالجة الشكوى/المقترح [${c.subject}] وإضافة ملاحظات الإدارة`
        });
      }
    } catch (e) {
      console.error('Firestore resolve complaint failure', e);
    }
  };

  // Submit Registration Form
  const handleRegisterNewUser = async (newUser: User) => {
    try {
      await saveUserProfile(newUser, currentUser);
      if (!isProd) {
        setCurrentUser(newUser);
      }
    } catch (e) {
      console.error('Firestore save user profile error', e);
    }
  };

  // Approve Registered Applicant (by supervisor of their clan, or admin)
  const handleApproveUser = async (userId: string, supervisorId: string) => {
    const u = allUsers.find(item => item.id === userId);
    if (!u) return;
    try {
      const updated = {
        ...u,
        status: 'approved' as const,
        approvedBy: supervisorId,
        approvedAt: new Date().toISOString().split('T')[0]
      };
      await saveUserProfile(updated, currentUser);
      
      if (currentUser && currentUser.id === userId) {
        setCurrentUser(updated);
      }
    } catch (e) {
      console.error('Firestore approval process failure', e);
    }
  };

  // Rate a service provider using ratings collection
  const handleRateProvider = async (providerId: string, starRating: number) => {
    if (!currentUser) return;
    try {
      await submitRating({
        providerId,
        providerOwnerUid: providerId,
        reviewerUid: currentUser.id,
        reviewerName: currentUser.name,
        rating: starRating
      });
    } catch (e) {
      console.error('Error updating provider rating', e);
    }
  };

  // Reject / Suspend Registered Applicant
  const handleRejectUser = async (userId: string) => {
    const targetUser = allUsers.find(item => item.id === userId);
    if (!targetUser) return;

    try {
      if (targetUser.status === 'approved') {
        const updated = { ...targetUser, status: 'pending' as const, approvedBy: undefined, approvedAt: undefined };
        await saveUserProfile(updated, currentUser);
      } else {
        await deleteUserProfile(userId, currentUser);
      }
    } catch (e) {
      console.error('Error rejecting or resetting user profile', e);
    }
  };

  // Delete subscriber from database (Admin command)
  const handleDeleteUser = async (userId: string) => {
    try {
      await deleteUserProfile(userId, currentUser);
      if (currentUser && currentUser.id === userId) {
        setCurrentUser(null);
      }
    } catch (e) {
      console.error('Error deleting user profile', e);
    }
  };

  // Update registered user's role and clan (Admin command)
  const handleUpdateUserRole = async (userId: string, newRole: UserRole, newClan?: ClanName) => {
    const u = allUsers.find(item => item.id === userId);
    if (!u) return;
    try {
      const updated = {
        ...u,
        role: newRole,
        ...(newClan ? { clan: newClan } : {}),
        ...(newRole === 'supervisor' || newRole === 'admin' ? { status: 'approved' as const } : {})
      };
      await saveUserProfile(updated, currentUser);
      
      if (currentUser && currentUser.id === userId) {
        setCurrentUser(updated);
      }
    } catch (e) {
      console.error('Error updating user role details', e);
    }
  };

  // Post Job vacancy
  const handlePostJob = async (newJob: JobPost) => {
    try {
      await saveJobPost(newJob, currentUser);
    } catch (e) {
      console.error('Error saving job vacancy', e);
    }
  };

  // Delete Job vacancy
  const handleDeleteJob = async (jobId: string) => {
    try {
      await deleteJobPost(jobId, currentUser);
    } catch (e) {
      console.error('Error deleting job post', e);
    }
  };

  // Sponsors Persistence Handlers
  const handleSaveSponsor = async (sponsorData: Sponsor) => {
    try {
      await saveSponsor(sponsorData, currentUser);
    } catch (e) {
      console.error('Error saving sponsor details', e);
    }
  };

  const handleDeleteSponsor = async (sponsorId: string) => {
    try {
      await deleteSponsor(sponsorId, currentUser);
    } catch (e) {
      console.error('Error deleting sponsor campaign', e);
    }
  };

  // Count unresolved (pending) registrations for active supervisor's clan
  const getUnresolvedCount = () => {
    if (!currentUser) return 0;
    if (currentUser.role === 'admin') {
      return allUsers.filter(u => u.status === 'pending').length;
    }
    if (currentUser.role === 'supervisor') {
      return allUsers.filter(u => u.clan === currentUser.clan && u.status === 'pending').length;
    }
    return 0;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fbfdfc] selection:bg-emerald-100 selection:text-emerald-950 font-sans" dir="rtl">
      
      {/* Arabic Top Info Banner */}
      <div className="bg-emerald-900 text-emerald-100 py-1.5 px-4 text-xs font-medium text-center flex flex-wrap items-center justify-center gap-2 border-b border-emerald-850">
        <div className="flex items-center gap-1.5">
          <Landmark className="w-4 h-4 text-amber-300 shrink-0" />
          <span>بوابة تآخي قلقيلية وعوائلها بالأردن والشتات • معزز التكافل والتعاون المجتمعي</span>
        </div>

        {!isProd && (
          <span className="text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 bg-amber-400 text-amber-950 border border-amber-300 ms-3">
            <Sparkles className="w-3 h-3 text-amber-900" />
            وضع العرض التقديمي (Demo Mode)
          </span>
        )}
      </div>

      {/* Database Error Banner if any in Production */}
      {dbError && (
        <div className="bg-red-50 border-b border-red-200 text-red-900 px-4 py-2 text-xs font-bold flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{dbError}</span>
        </div>
      )}

      {/* Navigation Header */}
      <Navbar
        currentUser={currentUser}
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onOpenRegister={() => setShowRegisterModal(true)}
        unresolvedCount={getUnresolvedCount()}
        onSignOut={handleSignOut}
      />

      {/* Main Content Arena */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Pending profile reminder banner */}
        {currentUser && currentUser.status === 'pending' && (
          <div className="mb-6 bg-amber-50 border-r-4 border-amber-500 rounded-xl p-4 text-amber-900 shadow-xxs">
            <div className="flex gap-3">
              <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm">طلبك قيد التدقيق بحمولة {currentUser.clan}</h4>
                <p className="text-xs text-gray-600 mt-1">
                  رائع! لقد قمت بالتسجيل كـ ({currentUser.role === 'provider' ? 'مقدم خدمة' : 'طالب خدمة'}). الآن، مشرف الحمولة المسؤول سيتحقق من انتساب عائلتك الكريمة للتصديق التام.
                </p>
                {!isProd && (
                  <div className="mt-2 text-[10px] bg-white/40 border border-amber-200 rounded px-2.5 py-1 inline-block font-semibold">
                    💡 وضع العرض: استخدم محاكي الأدوار في الأسفل لتصبح المشرف العام أو مشرف حمولة {currentUser.clan} وتوافق على طلبك لتراه فوراً في الدليل!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab routed views */}
        {activeTab === 'directory' && (
          <SearchDashboard
            allUsers={
              currentUser && (currentUser.role === 'admin' || currentUser.role === 'supervisor')
                ? allUsers
                : (publicProviders.length > 0 ? publicProviders : allUsers)
            }
            currentUser={currentUser}
            sponsors={sponsors}
            onOpenRegister={() => setShowRegisterModal(true)}
            onRateProvider={handleRateProvider}
          />
        )}

        {activeTab === 'jobs' && (
          <JobBoard
            allJobs={allJobs}
            currentUser={currentUser}
            onPostJob={handlePostJob}
            onDeleteJob={handleDeleteJob}
          />
        )}

        {activeTab === 'supervisor' && (
          <SupervisorPanel
            currentUser={currentUser}
            allUsers={allUsers}
            onApproveUser={handleApproveUser}
            onRejectUser={handleRejectUser}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboard
            allUsers={allUsers}
            allJobs={allJobs}
            sponsors={sponsors}
            onDeleteUser={handleDeleteUser}
            onApproveUser={handleApproveUser}
            onUpdateUserRole={handleUpdateUserRole}
            onSaveSponsor={handleSaveSponsor}
            onDeleteSponsor={handleDeleteSponsor}
          />
        )}

        {activeTab === 'complaints' && (
          <ComplaintsPage
            currentUser={currentUser}
            allUsers={allUsers}
            complaints={complaints}
            onSubmitComplaint={handleSubmitComplaint}
            onResolveComplaint={handleResolveComplaint}
            setActiveTab={setActiveTab}
          />
        )}

      </main>

      {/* Footer Branding */}
      <footer className="bg-slate-900 border-t border-slate-850 mt-16 text-slate-400 py-10 text-xs text-center font-medium leading-relaxed">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex justify-center items-center gap-1.5 text-slate-100 font-bold text-sm">
            <Heart className="w-5 h-5 text-emerald-500 fill-emerald-500" />
            <span>بوابة تآخي قلقيلية وعوائلها (الوطن والشتات)</span>
          </div>
          <p className="max-w-xl mx-auto text-slate-400 font-normal">
            دليل تعاوني عائلي مستقل تم التفكير فيه وبناؤه لتفعيل روح المؤازرة والتبادل الخدمي بخصومات حقيقية لصالح أبناء عوائل قلقيلية في الأردن وفلسطين والشتات، تعزيزاً لأواصر صلة الأرحام والتكافل الصادق.
          </p>
          
          <div className="flex flex-wrap justify-center items-center gap-3.5 text-xs font-bold pt-3 pb-1 border-t border-slate-800 max-w-lg mx-auto pb-4">
            <button 
              onClick={() => {
                setActiveTab('directory');
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              className="text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              دليل الخدمات
            </button>
            <span className="text-slate-800">•</span>
            <button 
              onClick={() => {
                setActiveTab('jobs');
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              className="text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              فرص العمل لشبابنا
            </button>
            <span className="text-slate-800">•</span>
            <button 
              onClick={() => {
                setActiveTab('complaints');
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              className="text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1 bg-slate-800/40 px-3 py-1 rounded-lg border border-slate-755 cursor-pointer"
            >
              📢 مكتب الشكاوى والمقترحات
            </button>
          </div>

          <div className="flex justify-center gap-4 text-[10px] text-slate-500 font-bold pt-2">
            <span>نزال • شريم • داوود • زيد</span>
            <span>•</span>
            <span>كل الحقوق محفوظة لصحبة ومجالس قلقيلية © 2026</span>
          </div>
        </div>
      </footer>

      {/* Registration Popup Modal */}
      {showRegisterModal && (
        <RegistrationModal
          onClose={() => setShowRegisterModal(false)}
          onSubmit={handleRegisterNewUser}
        />
      )}

      {/* Role Swapper Widget (DEMO ONLY) */}
      {!isProd && (
        <QuickRoleSwitcher
          allUsers={allUsers}
          currentUser={currentUser}
          setCurrentUser={setCurrentUser}
          setActiveTab={setActiveTab}
          appMode={appMode}
        />
      )}

    </div>
  );
}
