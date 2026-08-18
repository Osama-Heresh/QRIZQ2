/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendEmailVerification,
  updateProfile,
  reload,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { saveUserProfile } from '../dbService';
import { User, ClanName, UserRole } from '../types';
import { CLAN_NAMES, SERVICE_CATEGORIES, DECLARED_COUNTRIES } from '../data';
import { 
  Mail, 
  Lock, 
  User as UserIcon, 
  Phone, 
  MapPin, 
  Briefcase, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  ShieldAlert, 
  RefreshCw,
  Sparkles
} from 'lucide-react';

interface AuthCardProps {
  onSuccess: (user: User) => void;
}

export default function AuthCard({ onSuccess }: AuthCardProps) {
  const [activeMode, setActiveMode] = useState<'login' | 'register'>('login');
  
  // Inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [clan, setClan] = useState<ClanName>('شريم');
  const [family, setFamily] = useState('');
  const [country, setCountry] = useState('الأردن');
  const [location, setLocation] = useState('');
  const [role, setRole] = useState<'seeker' | 'provider'>('seeker');
  
  // Provider-specific details
  const [serviceTitle, setServiceTitle] = useState('');
  const [serviceCategory, setServiceCategory] = useState(SERVICE_CATEGORIES[0]);
  const [serviceDescription, setServiceDescription] = useState('');
  const [discountPercentage, setDiscountPercentage] = useState<number>(15);

  // States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [unverifiedUser, setUnverifiedUser] = useState<any>(null);

  // Sign In Process
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('يرجى كتابة البريد الإلكتروني وكلمة المرور.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const firebaseUser = userCredential.user;

      // Check verification status
      try {
        await reload(firebaseUser);
      } catch (e) {
        console.warn('Silent reload warning', e);
      }

      if (!firebaseUser.emailVerified) {
        setUnverifiedUser(firebaseUser);
        setError('حسابك يحتاج تفعيل البريد الإلكتروني. يرجى مراجعة بريدك والضغط على الرابط المرسل إليك لتأكيد الهوية.');
        setLoading(false);
        return;
      }

      // Fetch Firestore user profile
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (userDocSnap.exists()) {
        const userProfile = userDocSnap.data() as User;
        onSuccess(userProfile);
      }

      setSuccess('تم تسجيل الدخول بنجاح! جاري تحويلك...');
    } catch (err: any) {
      console.error('Login error:', err);
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('كلمة المرور أو البريد الإلكتروني غير صحيح.');
      } else if (err.code === 'auth/user-not-found') {
        setError('لا يوجد حساب مسجل بهذا البريد الإلكتروني.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('تم إيقاف المحاولات مؤقتاً لكثرة المحاولات الخاطئة. يرجى الانتظار والمحاولة لاحقاً.');
      } else {
        setError('خطأ في تسجيل الدخول: ' + (err.message || 'يرجى مراجعة البيانات.'));
      }
    } finally {
      setLoading(false);
    }
  };

  // Google Sign In Process
  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      const firebaseUser = result.user;
      
      // Fetch or create profile
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (userDocSnap.exists()) {
        onSuccess(userDocSnap.data() as User);
      } else {
        // Auto-provision initial pending profile
        const newProfile: User = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || 'عضو جديد',
          role: 'seeker',
          clan: 'شريم',
          family: 'شريم',
          phone: firebaseUser.phoneNumber || '079000000',
          email: firebaseUser.email || '',
          location: 'عمان - الأردن',
          country: 'الأردن',
          status: 'pending',
          createdAt: new Date().toISOString().split('T')[0]
        };
        await saveUserProfile(newProfile);
        onSuccess(newProfile);
      }

      setSuccess(`مرحباً بك يا ${firebaseUser.displayName || 'عضونا العزيز'}! تم تسجيل الدخول بنجاح.`);
    } catch (err: any) {
      console.error('Google Sign In Error:', err);
      if (err.code === 'auth/popup-blocked') {
        setError('تم حظر النافذة المنبثقة من قبل المتصفح. يرجى تفعيل النوافذ المنبثقة لهذا الموقع والمحاولة مجدداً.');
      } else if (err.code === 'auth/cancelled-popup-request' || err.code === 'auth/popup-closed-by-user') {
        setError('تم إلغاء عملية تسجيل الدخول.');
      } else {
        setError('حدث خطأ أثناء تسجيل الدخول بواسطة Google: ' + (err.message || String(err)));
      }
    } finally {
      setLoading(false);
    }
  };

  // Google Register Process (binding registration form data with authenticated Google account)
  const handleGoogleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !family.trim() || !location.trim()) {
      setError('يرجى أولاً كتابة الاسم الكامل، والعائلة، ورقم الهاتف، والمدينة، ثم الضغط على التسجيل عبر Google.');
      return;
    }

    if (role === 'provider' && (!serviceTitle.trim() || !serviceDescription.trim())) {
      setError('يرجى كتابة اسم وتفاصيل مصلحتك أو خدمتك المعروضة أولاً للقبول بالدليل.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      const firebaseUser = result.user;

      // Construct DB Profile using Google credentials combined with form fields
      const dbProfile: User = {
        id: firebaseUser.uid,
        name: name.trim() || firebaseUser.displayName || 'عضو جديد',
        role: role as UserRole,
        clan,
        family: family.trim(),
        phone: phone.trim(),
        email: firebaseUser.email || '',
        location: location.trim(),
        country,
        status: 'pending', // Starts pending! Requires clan supervisor approval
        createdAt: new Date().toISOString().split('T')[0],
        ...(role === 'provider' ? {
          serviceTitle: serviceTitle.trim(),
          serviceCategory,
          serviceDescription: serviceDescription.trim(),
          discountPercentage,
          rating: 5.0,
          ratingCount: 1,
          votedUsers: []
        } : {})
      };

      await saveUserProfile(dbProfile);
      onSuccess(dbProfile);
      setSuccess('تهانينا! تم تسجيل حسابك والدخول الآمن فوراً بواسطة Google بنجاح. سيتم تفعيل حسابك من مشرف الدليل في غضون لحظات.');
    } catch (err: any) {
      console.error('Google Register Error:', err);
      if (err.code === 'auth/popup-blocked') {
        setError('تم حظر النافذة المنبثقة من قبل المتصفح. يرجى تفعيل النوافذ المنبثقة لهذا الموقع والمحاولة مجدداً.');
      } else {
        setError('فشل التسجيل السريع بواسطة Google: ' + (err.message || String(err)));
      }
    } finally {
      setLoading(false);
    }
  };

  // Sign Up / Register Process with Email Verification
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password || !name.trim() || !phone.trim() || !family.trim() || !location.trim()) {
      setError('يرجى ملء كافة الحقول الأساسية المطلوبة.');
      return;
    }
    if (password.length < 6) {
      setError('يجب ألا تقل كلمة المرور عن 6 خانات لأمان حسابك.');
      return;
    }

    if (role === 'provider' && (!serviceTitle.trim() || !serviceDescription.trim())) {
      setError('يرجى كتابة تفاصيل ونشاط مصلحتك أو خدمتك المعروضة بالتفصيل.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // 1. Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const firebaseUser = userCredential.user;

      // 2. Set display name
      await updateProfile(firebaseUser, { displayName: name.trim() });

      // 3. Send Email Verification
      await sendEmailVerification(firebaseUser);

      // 4. Construct DB profile (Starts pending!)
      const dbProfile: User = {
        id: firebaseUser.uid,
        name: name.trim(),
        role: role as UserRole,
        clan,
        family: family.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        location: location.trim(),
        country,
        status: 'pending', // Pending supervisor approval
        createdAt: new Date().toISOString().split('T')[0],
        ...(role === 'provider' ? {
          serviceTitle: serviceTitle.trim(),
          serviceCategory,
          serviceDescription: serviceDescription.trim(),
          discountPercentage,
          rating: 5.0,
          ratingCount: 1,
          votedUsers: []
        } : {})
      };

      // 5. Store inside Firestore (NEVER storing password)
      await saveUserProfile(dbProfile);

      setUnverifiedUser(firebaseUser);
      setSuccess('تم إنشاء حسابك بنجاح! تم إرسال رسالة تفعيل هامة إلى بريدك الإلكتروني لتوثيقه، يرجى تفعيل الرابط ثم تسجيل الدخول.');
      setActiveMode('login');
    } catch (err: any) {
      console.error('Registration Error:', err);
      if (err.code === 'auth/email-already-in-use') {
        setError('البريد الإلكتروني هذا مستخدم بالفعل بحساب رسمي آخر. يرجى تسجيل الدخول.');
      } else if (err.code === 'auth/weak-password') {
        setError('كلمة المرور ضعيفة جداً. يرجى اختيار كلمة مرور أقوى.');
      } else {
        setError('فشل التسجيل: ' + (err.message || 'يرجى مراجعة البيانات.'));
      }
    } finally {
      setLoading(false);
    }
  };

  // Resend Verification Email
  const handleResendVerification = async () => {
    if (!unverifiedUser) return;
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await sendEmailVerification(unverifiedUser);
      setSuccess('تم إعادة إرسال رابط تفعيل البريد الإلكتروني بنجاح! افحص صندوق الوارد أو البريد المهمل (Spam).');
    } catch (err: any) {
      setError('فشل إعادة إرسال التفعيل: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Check state manually
  const checkVerificationStatus = async () => {
    if (!unverifiedUser) return;
    setLoading(true);
    try {
      await reload(unverifiedUser);
      if (unverifiedUser.emailVerified) {
        setSuccess('تهانينا! تم التحقق من بريدك الإلكتروني بنجاح.');
        setUnverifiedUser(null);
        setError('');
      } else {
        setError('البريد الإلكتروني لم يتم تفعليه بعد. يرجى الضغط على الرابط في رسالتك الواردة.');
      }
    } catch (err: any) {
      setError('خطأ أثناء فحص حالة البريد الإلكتروني: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-emerald-100 shadow-xl overflow-hidden max-w-2xl mx-auto text-right" id="auth-main-container" dir="rtl">
      
      {/* Tab Switch Headers */}
      <div className="bg-emerald-50/50 flex border-b border-emerald-100 font-bold text-sm">
        <button
          onClick={() => {
            setActiveMode('login');
            setError('');
            setSuccess('');
          }}
          className={`flex-1 py-4 text-center transition-all cursor-pointer ${
            activeMode === 'login' 
              ? 'bg-white text-emerald-800 border-b-2 border-emerald-600' 
              : 'text-gray-500 hover:text-emerald-700 hover:bg-emerald-50/30'
          }`}
          id="tab-login-btn"
        >
          🔑 تسجيل الدخول بالدليل
        </button>
        <button
          onClick={() => {
            setActiveMode('register');
            setError('');
            setSuccess('');
          }}
          className={`flex-1 py-4 text-center transition-all cursor-pointer ${
            activeMode === 'register' 
              ? 'bg-white text-emerald-800 border-b-2 border-emerald-600' 
              : 'text-gray-500 hover:text-emerald-700 hover:bg-emerald-50/30'
          }`}
          id="tab-register-btn"
        >
          📝 تسجيل حساب عائلي جديد
        </button>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        
        {/* Verification Alert state */}
        {unverifiedUser && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-amber-950">تفعيل بريد العضوية مطلوب</h4>
                <p className="text-xs text-slate-700 leading-relaxed mt-1">
                  لقد أرسلنا رسالة تحقق هامة لبريدك الإلكتروني <strong>({unverifiedUser.email})</strong>. يرجى فتح الرابط المعين هناك للمصادقة التامة، حتى يتم تحويل طلب انضمامك لمشرف حمولتك للقبول النهائي بالدليل.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                onClick={checkVerificationStatus}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                لقد أكملت التفعيل (تحديث الحالة)
              </button>
              <button
                onClick={handleResendVerification}
                className="bg-white hover:bg-gray-150 text-amber-900 border border-amber-300 font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer"
              >
                المطالبة بإرسال الرابط مجدداً
              </button>
            </div>
          </div>
        )}

        {/* Global Feedback Banner */}
        {error && (
          <div className="bg-red-50 border-r-4 border-red-500 rounded-xl p-4 text-red-950 flex gap-2.5 text-xs font-bold transition-all">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-emerald-50 border-r-4 border-emerald-500 rounded-xl p-4 text-emerald-950 flex gap-2.5 text-xs font-bold transition-all">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {/* Form Container */}
        {activeMode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <p className="text-xs text-gray-500 font-medium">
              إذا كنت مشتركاً مسجلاً في عائلة نزال، شريم، داوود أو زيد، تفضل بتأكيد حضورك لتتمكن من الوصول لجميع الامتيازات:
            </p>
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block mb-1">البريد الإلكتروني الموثق *</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs px-4 py-3 pl-10 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 text-right bg-gray-55 font-bold"
                  placeholder="name@example.com"
                  dir="ltr"
                  required
                />
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block mb-1">كلمة المرور الآمنة *</label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-xs px-4 py-3 pl-10 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 text-right bg-gray-55"
                  placeholder="••••••••"
                  dir="ltr"
                  required
                />
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm py-3.5 rounded-2xl transition-all shadow-md shadow-emerald-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>🔑 دخول آمن بمجتمع تآخي قلقيلية</>
              )}
            </button>

            <div className="relative my-4 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <span className="relative bg-white px-3 text-[11px] text-gray-500 font-bold">أو سجل دخولك سريعاً عبر</span>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 font-extrabold text-xs py-3.5 rounded-2xl transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-xs disabled:opacity-50"
              id="google-login-btn"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.86-3.577-7.86-8s3.53-8 7.86-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.102C18.29 1.838 15.535 1 12.24 1c-6.075 0-11 4.925-11 11s4.925 11 11 11c6.34 0 10.56-4.417 10.56-10.745 0-.726-.075-1.282-.175-1.78l-10.385.01z"
                />
              </svg>
              الدخول السريع بحساب Google المعتمد
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-5">
            <p className="text-xs text-gray-500 leading-relaxed font-semibold">
              سجل مجاناً بالدليل. سنقوم فور إكمال تأكيد بريدك الإلكتروني بتحويل ملفك إلى مشرف حمولتك ليصدق انتسابك للبلدة وعائلاتها العريقة!
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-700 block mb-1">الاسم الكامل (ثلاثي أو رباعي) *</label>
                <div className="relative">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full text-xs px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-gray-55 font-bold"
                    placeholder="شادي سليم نزار شريم"
                    required
                  />
                  <UserIcon className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-700 block mb-1">البريد الإلكتروني الحقيقي (للتفعيل) *</label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-xs px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-gray-55 font-bold"
                    placeholder="name@example.com"
                    dir="ltr"
                    required
                  />
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-700 block mb-1">كلمة مرور الحساب (6 خانات كحد أدنى) *</label>
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-xs px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-gray-55"
                    placeholder="••••••••"
                    dir="ltr"
                    required
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                </div>
              </div>

              {/* Phone number */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-700 block mb-1">رقم هاتف الاتصال والواتساب الفعال *</label>
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full text-xs px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-gray-55 font-bold"
                    placeholder="079XXXXXXXX"
                    dir="ltr"
                    required
                  />
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                </div>
              </div>

              {/* Clan Selection */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-700 block mb-1">الحمولة الشرعية التي تنتسب إليها *</label>
                <select
                  value={clan}
                  onChange={(e) => setClan(e.target.value as ClanName)}
                  className="w-full text-xs px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-gray-55 font-bold"
                >
                  {CLAN_NAMES.map(c => (
                    <option key={c} value={c}>حمولة {c}</option>
                  ))}
                </select>
              </div>

              {/* Sub-family / last name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-700 block mb-1">اسم الفخذ أو العائلية التفصيلية (الشهرة) *</label>
                <input
                  type="text"
                  value={family}
                  onChange={(e) => setFamily(e.target.value)}
                  className="w-full text-xs px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-gray-55 font-bold"
                  placeholder="آل عذبة / الحنتش"
                  required
                />
              </div>

              {/* Resident Country */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-700 block mb-1">بلد الإقامة الحالي *</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full text-xs px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-gray-55 font-bold"
                >
                  {DECLARED_COUNTRIES.map(ctry => (
                    <option key={ctry} value={ctry}>{ctry}</option>
                  ))}
                </select>
              </div>

              {/* Resident Location */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-700 block mb-1">المدينة أو موقع السكن *</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full text-xs px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-gray-55 font-semibold text-right"
                  placeholder="مثال: عمان - حي نزال، الزرقاء، إربد"
                  required
                />
              </div>
            </div>

            {/* Role Select tab */}
            <div className="space-y-2 border-t border-gray-100 pt-4">
              <label className="text-xs font-bold text-gray-700 block">نوع العضوية المطلوبة بالدليل العائلي:</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('seeker')}
                  className={`py-3 px-4 text-xs font-bold rounded-xl border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    role === 'seeker'
                      ? 'border-emerald-600 bg-emerald-50/50 text-emerald-800'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <UserIcon className="w-4 h-4 shrink-0" />
                  عضو مستفيد (طالب خصم وتكافل)
                </button>
                <button
                  type="button"
                  onClick={() => setRole('provider')}
                  className={`py-3 px-4 text-xs font-bold rounded-xl border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    role === 'provider'
                      ? 'border-emerald-600 bg-emerald-50/50 text-emerald-800'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Briefcase className="w-4 h-4 shrink-0" />
                  مقدم مصلحة / مهنة بخصومات
                </button>
              </div>
            </div>

            {/* Provider Section */}
            {role === 'provider' && (
              <div className="bg-emerald-50/30 p-4 border border-emerald-100 rounded-2xl space-y-4 animate-fade-in">
                <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-xs mb-1">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>تفاصيل المصلحة الحرفية أو الخدمة لتأهيلها بالدليل</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-gray-700 block">اللقب المهني أو اسم المحل/المنشأة *</label>
                    <input
                      type="text"
                      value={serviceTitle}
                      onChange={(e) => setServiceTitle(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-white"
                      placeholder="عيادة الدكتور شريف لطب الأسنان أو سوبرماركت الوداد"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-gray-700 block">تصنيف النشاط أو التخصص *</label>
                    <select
                      value={serviceCategory}
                      onChange={(e) => setServiceCategory(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-white font-semibold"
                    >
                      {SERVICE_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-700 block">وصف نشاط مصلحتك والخدمات المعروضة *</label>
                  <textarea
                    value={serviceDescription}
                    onChange={(e) => setServiceDescription(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-white min-h-[70px]"
                    placeholder="مثال: تقديم كافة أعمال وخدمات الصيانة والتشطيب بأعلى درجات الأمانة والإتقان..."
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[11px] font-bold text-gray-700">
                    <span>نسبة الخصم المقترحة لأبناء قلقيلية المعتمدين:</span>
                    <span className="text-emerald-700 text-xs font-black bg-emerald-50 px-2 py-0.5 rounded">{discountPercentage}%</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="70"
                    step="5"
                    value={discountPercentage}
                    onChange={(e) => setDiscountPercentage(parseInt(e.target.value))}
                    className="w-full accent-emerald-600 h-1.5 bg-gray-200 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm py-4 rounded-2xl transition-all shadow-md shadow-emerald-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>📝 تسجيل العضوية وإرسال رابط التفعيل</>
              )}
            </button>

            <div className="relative my-4 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <span className="relative bg-white px-3 text-[11px] text-gray-500 font-bold">أو تفضل بالتسجيل السريع الآمن</span>
            </div>

            <button
              type="button"
              onClick={handleGoogleRegister}
              disabled={loading}
              className="w-full bg-white hover:bg-emerald-50 text-emerald-800 border-2 border-emerald-500 font-extrabold text-xs py-3.5 rounded-2xl transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-xs disabled:opacity-50"
              id="google-register-btn"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.86-3.577-7.86-8s3.53-8 7.86-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.102C18.29 1.838 15.535 1 12.24 1c-6.075 0-11 4.925-11 11s4.925 11 11 11c6.34 0 10.56-4.417 10.56-10.745 0-.726-.075-1.282-.175-1.78l-10.385.01z"
                />
              </svg>
              تأكيد البيانات والتسجيل مباشرة عبر Google
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
