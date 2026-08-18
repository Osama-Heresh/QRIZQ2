/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, JobPost, ClanName } from '../types';
import { JORDAN_LOCATIONS, SERVICE_CATEGORIES } from '../data';
import { Briefcase, MapPin, BadgePercent, Coins, HelpCircle, Phone, Clock, Plus, X, ListTodo, ClipboardList, CheckCircle2 } from 'lucide-react';

interface JobBoardProps {
  allJobs: JobPost[];
  currentUser: User | null;
  onPostJob: (newJob: JobPost) => void;
  onDeleteJob: (jobId: string) => void;
}

export default function JobBoard({
  allJobs,
  currentUser,
  onPostJob,
  onDeleteJob
}: JobBoardProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg(c => c === msg ? null : c);
    }, 4000);
  };

  // Form states
  const [title, setTitle] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState(SERVICE_CATEGORIES[0]);
  const [location, setLocation] = useState(JORDAN_LOCATIONS[0]);
  const [salary, setSalary] = useState('');
  const [description, setDescription] = useState('');
  const [requirementsText, setRequirementsText] = useState('');
  const [phone, setPhone] = useState(currentUser?.phone || '');

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !businessName.trim() || !description.trim() || !requirementsText.trim() || !phone.trim()) {
      showToast('الرجاء ملء الاختيارات الأساسية وكتابة مؤهلات وتفاصيل الوظيفة.');
      return;
    }

    // Split requirements by lines or commas
    const requirements = requirementsText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    const newJob: JobPost = {
      id: 'job_' + Date.now().toString(),
      publisherId: currentUser?.id || 'guest_publisher',
      publisherName: currentUser ? currentUser.name : 'فاعل خير (مجهول)',
      publisherClan: currentUser ? currentUser.clan : 'شريم', // Default fallbacks
      title,
      businessName,
      category,
      location,
      salary: salary.trim() ? salary : 'يُحدد عند المقابلة الكريمة',
      requirements: requirements.length > 0 ? requirements : ['حفظ الأمانة والأخلاق الصالحة', 'الالتزام بساعات العمل المتوافق عليها'],
      description,
      phone,
      createdAt: new Date().toISOString().split('T')[0]
    };

    onPostJob(newJob);
    setShowAddForm(false);
    showToast('🎉 تم نشر فرصة العمل بنجاح بالدليل التكافلي!');
    
    // Reset form
    setTitle('');
    setBusinessName('');
    setSalary('');
    setDescription('');
    setRequirementsText('');
  };

  const filteredJobs = allJobs.filter(job => {
    const matchesCategory = categoryFilter === 'all' || job.category === categoryFilter;
    const matchesLocation = locationFilter === 'all' || job.location === locationFilter;
    return matchesCategory && matchesLocation;
  });

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Intro Header Banner with "Post Job" action */}
      <div className="bg-gradient-to-r from-teal-700 to-emerald-800 rounded-3xl p-6 sm:p-10 text-white relative shadow-md">
        <div className="relative z-10 max-w-4xl">
          <span className="bg-teal-500/30 text-teal-100 font-bold text-xs px-3.5 py-1.5 rounded-full border border-teal-400/20 inline-flex items-center gap-1.5 mb-4">
            💼 تكفاين وتأهيل شباب المغتربين والوطن
          </span>
          <h2 className="text-2xl sm:text-3.5xl font-extrabold tracking-tight mb-3">
            بوابة التوظيف والعمل لأبناء قلقيلية (الوطن والشتات)
          </h2>
          <p className="text-slate-100 text-sm leading-relaxed mb-6">
            بوابة تيسر لأصحاب المصانع، الشركات والمحلات التجارية من أبناء عائلاتنا في كل مكان نشر الفرص الشاغرة لديهم، لإعطاء الأولوية في العمل لأبناء بلدة قلقيلية المغتربين لمساعدتهم في الرزق الكريم والتدريب الحرفي الصالح.
          </p>
          
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-extrabold px-6 py-3.5 rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 text-sm cursor-pointer"
          >
            <Plus className="w-5 h-5 text-gray-950" />
            أضف فرصة عمل شاغرة جديدة بالمنشأة
          </button>
        </div>
      </div>

      {/* Grid of Job Filters */}
      <div className="bg-white rounded-xl border border-gray-150 p-5 flex flex-wrap gap-4 justify-between items-center shadow-xxs">
        <div className="flex flex-wrap gap-3 items-center">
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-hidden focus:border-emerald-500 bg-gray-55 font-bold"
            >
              <option value="all">كل التخصصات والمصالح</option>
              {SERVICE_CATEGORIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-hidden focus:border-emerald-500 bg-gray-55"
            >
              <option value="all">جميع مدن ومواقع العمل (الكل)</option>
              {JORDAN_LOCATIONS.map(l => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
        </div>

        <p className="text-xs text-gray-500 font-semibold">
          يعرض الدليل حالياً <strong className="text-gray-900">{filteredJobs.length}</strong> فرصة شاغرة حقيقية مخصصة للرابطة.
        </p>
      </div>

      {/* JOB POSTINGS DISPLAY */}
      {filteredJobs.length > 0 ? (
        <div className="space-y-6">
          {filteredJobs.map(job => {
            const isOwner = currentUser && (job.publisherId === currentUser.id || currentUser.role === 'admin');
            return (
              <div 
                key={job.id} 
                className="bg-white rounded-2xl border border-gray-150 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                id={`job-card-${job.id}`}
              >
                {/* Job Title and main details */}
                <div className="p-6">
                  
                  {/* Category & Badge */}
                  <div className="flex justify-between items-center gap-4 mb-4">
                    <span className="bg-teal-50 text-teal-800 border border-teal-100 font-bold text-xs px-3 py-1 rounded-lg">
                      {job.category}
                    </span>
                    <span className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      نُشر في: {job.createdAt}
                    </span>
                  </div>

                  <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                    <div>
                      {/* Job title */}
                      <h3 className="text-lg font-black text-gray-900 leading-snug">
                        {job.title}
                      </h3>
                      {/* Business name */}
                      <p className="text-sm font-bold text-emerald-800 mt-1">
                        🏢 {job.businessName} (صاحب العمل: {job.publisherName})
                      </p>
                    </div>

                    {/* Salary Tag */}
                    <div className="bg-amber-100/60 font-semibold border border-amber-200 text-amber-900 px-4 py-2 rounded-xl text-xs flex items-center gap-2 self-start md:self-auto">
                      <Coins className="w-4 h-4 text-amber-700" />
                      <span>{job.salary}</span>
                    </div>
                  </div>

                  {/* Locations details */}
                  <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-gray-500 font-medium">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4 text-teal-600" />
                      {job.location}
                    </span>
                    <span>•</span>
                    <span>حمولة المنشأة: <strong className="text-gray-800">حمولة {job.publisherClan}</strong></span>
                  </div>

                  {/* Task description */}
                  <div className="mt-5">
                    <h4 className="text-xs font-bold text-gray-800 mb-2 flex items-center gap-1">
                      <ClipboardList className="w-4 h-4 text-emerald-600" />
                      تصنيف وطبيعة العمل:
                    </h4>
                    <p className="text-xs text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">
                      {job.description}
                    </p>
                  </div>

                  {/* Requirements List */}
                  <div className="mt-5">
                    <h4 className="text-xs font-bold text-gray-800 mb-2 flex items-center gap-1">
                      <ListTodo className="w-4 h-4 text-amber-600" />
                      المؤهلات والشروط العائلية المطلوبة:
                    </h4>
                    <ul className="text-xs text-gray-600 space-y-2 mt-2">
                      {job.requirements.map((req, idx) => (
                        <li key={idx} className="flex items-start gap-2 bg-white pr-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 fill-emerald-50" />
                          <span className="font-semibold">{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </div>

                {/* Footer and contact detail buttons */}
                <div className="bg-gray-50/80 border-t border-gray-150 px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                  
                  <p className="text-[11px] text-gray-500 font-medium">
                    للتقدم لهذه الوظيفة يرجى تعريف نفسك بنسبك وعائلتك ومكالمة الرقم مباشرة.
                  </p>

                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    {/* Delete capability if owner */}
                    {isOwner && (
                      <button
                        onClick={() => {
                          onDeleteJob(job.id);
                          showToast('تم حذف وسحب إعلان الوظيفة بنجاح.');
                        }}
                        className="bg-red-50 text-red-650 hover:bg-red-100 hover:text-red-700 p-2.5 rounded-xl border border-red-100 text-xs transition-all pointer cursor-pointer font-bold"
                      >
                        سحب الإعلان
                      </button>
                    )}

                    <a
                      href={`tel:${job.phone}`}
                      onClick={() => {
                        showToast(`رقم هاتف المنشأة [${job.businessName}] هو: ${job.phone} - يرجى إبلاغه بأنك مسجل بدليل التآخي.`);
                      }}
                      className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-6 py-3 rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Phone className="w-4 h-4" />
                      اتصل وتقدّم للعمل الآن
                    </a>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-500">
          <p className="text-base font-bold mb-1">لا تتوفر وظائف معلنة حالياً بهذا التخصص كعينة.</p>
          <p className="text-xs mb-4">هل تبحث عن موظف؟ أثبت التكافل العائلي وأضف وظيفة فوراً بالضغط أدناه.</p>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold py-2.5 px-6 rounded-xl transition-all"
          >
            اضف أول إعلان شاغر الآن
          </button>
        </div>
      )}

      {/* FLYOUT MODAL FORM: POST A JOB */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto" dir="rtl">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2.5xl overflow-hidden border border-emerald-50 max-h-[90vh] flex flex-col justify-between animate-fade-in text-right">
            
            {/* Header */}
            <div className="bg-emerald-600 px-6 py-4.5 text-white flex justify-between items-center text-right shrink-0">
              <div className="flex items-center gap-3">
                <Briefcase className="w-6 h-6 text-amber-300" />
                <div>
                  <h3 className="font-bold text-base leading-tight">إضافة إعلان توظيف جديد</h3>
                  <p className="text-xs text-emerald-100 mt-0.5">تبادل المنفعة وتوفير لقمة العيش الكريمة لأبناء بلدتك</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddForm(false)}
                className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-colors cursor-pointer animate-pulse"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateJob} className="p-6 overflow-y-auto space-y-4 text-right flex-1">
              
              {/* Row 1: Title & Business */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-750 mb-1">المسمى الوظيفي المطلوب:</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="مثال: معلم حدادة غرف وباب"
                    className="w-full text-xs px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-gray-50 focus:bg-white transition-all text-right"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-750 mb-1">اسم المحل / المنشأة:</label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="مثال: منجرة قلقيلية للأبواب"
                    className="w-full text-xs px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-gray-50 focus:bg-white transition-all text-right"
                  />
                </div>
              </div>

              {/* Row 2: Location & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-750 mb-1">تصنيف مصلحتك المهنية:</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-xs px-3 py-2.5 border border-gray-200 rounded-xl font-medium focus:outline-hidden focus:border-emerald-500 bg-white"
                  >
                    {SERVICE_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-750 mb-1">مكان العمل الفعلي بالأردن:</label>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full text-xs px-3 py-2.5 border border-gray-200 rounded-xl font-medium focus:outline-hidden focus:border-emerald-500 bg-white"
                  >
                    {JORDAN_LOCATIONS.map(loc => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 3: Salary & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-750 mb-1">الراتب الشهري المقدر (اختياري):</label>
                  <input
                    type="text"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="مثال: 350 دينار + ضمان"
                    className="w-full text-xs px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-gray-50 focus:bg-white transition-all text-right"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-750 mb-1">رقم جوال تواصل المتقدمين:</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="مثال: 0795551122"
                    className="w-full text-xs px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-gray-50 focus:bg-white transition-all text-left"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Description details */}
              <div>
                <label className="block text-xs font-bold text-gray-750 mb-1">وصف العمل وطبيعة المهام اليومية:</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="اشرح المطلوب والمسؤوليات لمصنعك أو ورشتك..."
                  className="w-full text-xs px-3.5 py-2 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 text-right bg-white"
                />
              </div>

              {/* Requirements area */}
              <div>
                <label className="block text-xs font-bold text-gray-750 mb-1">
                  المؤهلات والشروط المطلوبة (اكتب كل شرط في سطر مستقل):
                </label>
                <textarea
                  required
                  rows={3}
                  value={requirementsText}
                  onChange={(e) => setRequirementsText(e.target.value)}
                  placeholder="مثال:
- الأمانة والصدق الكامل في أخلاق العمل
- يفضل أن يسكن في منطقة الرصيفة لسهولة المواصلات
- خبرة سابقة في استخدام المقص الآلي"
                  className="w-full text-xs px-3.5 py-2 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 text-right bg-white"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-3">
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-3 rounded-xl transition-all shadow-md cursor-pointer"
                  id="job-submit-btn"
                >
                  نشر إعلان الفرصة الشاغرة
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs py-3 px-6 rounded-xl transition-all cursor-pointer"
                >
                  إلغاء
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 left-6 z-50 p-4 rounded-xl shadow-xl bg-slate-900 border border-slate-800 text-white flex items-center gap-3 max-w-md animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-xs font-bold leading-relaxed">{toastMsg}</p>
          <button
            onClick={() => setToastMsg(null)}
            className="text-slate-400 hover:text-white font-bold text-sm px-1 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

    </div>
  );
}
