/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Complaint } from '../types';
import { 
  Megaphone, 
  MessageSquare, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  Send, 
  Users, 
  HelpCircle, 
  Check, 
  PlusCircle, 
  Inbox, 
  Sparkles,
  Phone,
  Mail,
  User as UserIcon,
  Search,
  Filter
} from 'lucide-react';

interface ComplaintsPageProps {
  currentUser: User | null;
  allUsers: User[];
  complaints: Complaint[];
  onSubmitComplaint: (complaint: Complaint) => void;
  onResolveComplaint: (complaintId: string, notes: string) => void;
  setActiveTab: (tab: 'directory' | 'jobs' | 'supervisor' | 'admin' | 'complaints') => void;
}

export default function ComplaintsPage({
  currentUser,
  allUsers,
  complaints,
  onSubmitComplaint,
  onResolveComplaint,
  setActiveTab
}: ComplaintsPageProps) {
  // Tabs inside complaints page: 'submit' or 'track'
  const [panelTab, setPanelTab] = useState<'submit' | 'track'>(
    currentUser && (currentUser.role === 'admin' || currentUser.role === 'supervisor') ? 'track' : 'submit'
  );

  // Form states
  const [formType, setFormType] = useState<'complaint' | 'suggestion'>('complaint');
  const [fullName, setFullName] = useState(currentUser ? currentUser.name : '');
  const [phone, setPhone] = useState(currentUser ? currentUser.phone : '');
  const [email, setEmail] = useState(currentUser ? currentUser.email : '');
  const [targetProviderId, setTargetProviderId] = useState<string>('');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  
  // Resolution notes state for admin
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');

  // Search & Filter state for tracking list
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'complaint' | 'suggestion'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'resolved'>('all');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // List of approved providers to associate a complaint with
  const approvedProviders = allUsers.filter(u => u.role === 'provider' && u.status === 'approved');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !subject.trim() || !content.trim()) {
      setSuccessMessage('الرجاء تعبئة كافة الحقول المطلوبة بنجاح.');
      return;
    }

    const selectedProviderObj = approvedProviders.find(p => p.id === targetProviderId);

    const newComplaint: Complaint = {
      id: 'comp_' + Date.now(),
      name: fullName,
      phone,
      email,
      userId: currentUser?.id,
      type: formType,
      targetProviderId: targetProviderId || undefined,
      targetProviderName: selectedProviderObj ? selectedProviderObj.name : undefined,
      subject,
      content,
      createdAt: new Date().toISOString().split('T')[0],
      status: 'pending'
    };

    onSubmitComplaint(newComplaint);
    
    // Clear form except user info
    setSubject('');
    setContent('');
    setTargetProviderId('');
    
    setSuccessMessage(
      formType === 'complaint'
        ? 'تم استلام شكواكم بنجاح وسرية تامة. سيقوم مشرفو العائلات بمراجعتها والتواصل معكم فوراً.'
        : 'شكراً لمقترحكم البنّاء! نقدّر اهتمامكم بتطوير دليل وبوابة التآخي وسندرس المقترح مع وجهاء قلقيلية.'
    );

    // Auto navigate to tracking tab after submission
    setTimeout(() => {
      setSuccessMessage(null);
      setPanelTab('track');
    }, 4500);
  };

  const handleResolveSubmit = (id: string) => {
    if (!resolutionNotes.trim()) {
      setSuccessMessage('الرجاء كتابة إجراءات الحل أو ملاحظات التنسيق قبل الاعتماد المعالجة.');
      return;
    }
    onResolveComplaint(id, resolutionNotes);
    setResolvingId(null);
    setResolutionNotes('');
    setSuccessMessage('تم معالجة الحالة وتسجيل إجراءات التكافل بنجاح.');
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // Determine what complaints the current user can see
  // Admins & Supervisors can see all complaints. 
  // Regular users or guests see complaints matching their phone or email (local persistence track).
  const visibleComplaints = complaints.filter(comp => {
    // Permission check
    const isPrivileged = currentUser && (currentUser.role === 'admin' || currentUser.role === 'supervisor');
    
    const isOwner = currentUser 
      ? comp.phone === currentUser.phone || comp.email === currentUser.email
      : comp.phone === phone || comp.email === email; // try to match what they typed

    if (!isPrivileged && !isOwner) {
      return false;
    }

    // Filters
    const matchesSearch = 
      comp.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comp.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (comp.targetProviderName && comp.targetProviderName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesType = typeFilter === 'all' || comp.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || comp.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="space-y-6 text-right" dir="rtl" id="complaints-view-container">
      
      {/* Elegantly Crafted Hero Banner */}
      <div className="bg-white border border-emerald-100 rounded-2xl p-6 md:p-8 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-10 -mt-10 blur-xl"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-amber-55/5 rounded-full -ml-8 -mb-8 blur-lg"></div>

        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="bg-emerald-50 text-emerald-800 text-[11px] font-extrabold px-3 py-1 rounded-full border border-emerald-150 inline-flex items-center gap-1.5 shadow-3xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              صوتكم مسموع لخدمتكم
            </span>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">مكتب الشكاوى، الاقتراحات والاستفسارات التكافلية</h2>
            <p className="text-xs text-gray-500 font-medium max-w-2xl leading-relaxed">
              حرصاً من وجهاء ولجنة حمايل قلقيلية على تقديم أفضل مستويات الصدق والجودة والالتزام بالخصومات التضامنية المصدقة في دليلنا بالأردن، تم تفعيل هذا المكتب المباشر لتسجيل وتلقي كافة الشكاوى والمقترحات ومتابعتها وحلها بأسرع وقت وبسرية تامة.
            </p>
          </div>

          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => setPanelTab('submit')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                panelTab === 'submit'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-100'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <Megaphone className="w-4 h-4" />
              تقديم طلب جديد
            </button>
            <button
              onClick={() => setPanelTab('track')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 relative ${
                panelTab === 'track'
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-100'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <Inbox className="w-4 h-4" />
              {currentUser && (currentUser.role === 'admin' || currentUser.role === 'supervisor') ? 'وارد المشرف العام' : 'متابعة طلباتي السابقة'}
              {currentUser && (currentUser.role === 'admin' || currentUser.role === 'supervisor') && complaints.filter(c => c.status === 'pending').length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {complaints.filter(c => c.status === 'pending').length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Panel Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Tips Info Panel (Occupies 4 cols on large screen) */}
        <div className="lg:col-span-4 space-y-4 order-last lg:order-first">
          
          {/* Box 1: Why use this feature */}
          <div className="bg-emerald-950 text-emerald-100 rounded-2xl p-5 shadow-xs border border-emerald-800 space-y-4">
            <h3 className="font-extrabold text-sm flex items-center gap-2 text-white">
              <HelpCircle className="w-5 h-5 text-amber-400 shrink-0" />
              متى أرفع شكوى أو مقترح؟
            </h3>
            
            <ul className="space-y-3 text-xs text-emerald-250 leading-relaxed font-medium">
              <li className="flex items-start gap-2">
                <span className="text-amber-400 font-bold mt-0.5">•</span>
                <span>إذا لم يلتزم مقدم الخدمة بنسبة الخصم المحددة له في عوائل قلقيلية.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-400 font-bold mt-0.5">•</span>
                <span>إذا واجهت سوء معاملة أو تردي بجودة الخدمة الطبية أو الحرفية المعتمدة في دليل التآخي العائلي.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-400 font-bold mt-0.5">•</span>
                <span>عند الرغبة في تزكية أو اقتراح طبيب، مهندس، أو حرفي مميز من العائلة لينضم للدليل.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-400 font-bold mt-0.5">•</span>
                <span>إذا كان لديكم أفكار تطويرية لتنظيم معارض عائلية أو مبادرات تشغيلية لأبنائنا.</span>
              </li>
            </ul>

            <div className="pt-2 border-t border-emerald-900 text-[10px] text-emerald-300 font-semibold leading-relaxed">
              🔒 معايير الأمان المالي والاجتماعي: جميع البلاغات تشرف عليها لجان التحكيم المستقلة مباشرة ولا يتم مشاركتها مع مقدم الخدمة لحماية خصوصيتكم.
            </div>
          </div>

          {/* Box 2: Quick stats or banner to call */}
          <div className="bg-white border border-gray-150 rounded-xl p-5 text-right space-y-3 shadow-3xs">
            <h4 className="font-bold text-xs text-gray-800 border-b border-gray-100 pb-2">📞 تواصل هاتفي عاجل مع الإدارة:</h4>
            <p className="text-[11px] text-gray-500 font-medium leading-relaxed">
              إذا كانت هناك مشكلة معرقلة للغاية أو تستدعي تدخلاً سريعاً من أحد مشرفي حمولتك (نزال، شريم، داوود، زيد)، نرجو الاتصال بمدير السجلات والروابط:
            </p>
            <div className="bg-gray-50 hover:bg-gray-100 p-3 rounded-lg border border-gray-100 flex items-center justify-between transition-all cursor-pointer">
              <span className="text-xs font-bold text-gray-700">الأستاذ عماد الشريم (أبو أحمد)</span>
              <a href="tel:+962795552341" className="font-mono text-xs font-bold text-emerald-600 hover:underline">
                +962 7 9555 2341
              </a>
            </div>
          </div>
        </div>

        {/* Right Side: Primary work area (Occupies 8 cols) */}
        <div className="lg:col-span-8">
          
          {/* Success Banner */}
          {successMessage && (
            <div className="mb-6 bg-emerald-50 border-r-4 border-emerald-500 rounded-xl p-4 text-emerald-900 shadow-xxs animate-pulse">
              <div className="flex gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm">تم إرسال بلاغكم بنجاح!</h4>
                  <p className="text-xs mt-1 leading-relaxed">{successMessage}</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: SUBMIT NEW COMPLAINT/SUGGESTION */}
          {panelTab === 'submit' && (
            <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xxs">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-4 mb-5">
                <PlusCircle className="w-5 h-5 text-emerald-600" />
                <h3 className="font-extrabold text-sm text-gray-900">تعبئة نموذج التبليغ والتطوير</h3>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* 1. Request Type Select */}
                <div>
                  <label className="block text-xs font-bold text-gray-800 mb-2">نوع الطلب أو الإشعار:</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormType('complaint')}
                      className={`py-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                        formType === 'complaint'
                          ? 'border-red-500 bg-red-50/50 text-red-800 ring-2 ring-red-100'
                          : 'border-gray-250 bg-white text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <AlertCircle className="w-4 h-4 text-red-600 animate-bounce" />
                      <span>تقديم شكوى/بلاغ اعتراض</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormType('suggestion')}
                      className={`py-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                        formType === 'suggestion'
                          ? 'border-emerald-500 bg-emerald-50/50 text-emerald-900 ring-2 ring-emerald-100'
                          : 'border-gray-250 bg-white text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-600" />
                      <span>صياغة مقترح/فكرة تطويرية</span>
                    </button>
                  </div>
                </div>

                {/* 2. Submitter Personal Info */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                  
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-gray-700 flex items-center gap-1">
                      <UserIcon className="w-3 h-3 text-gray-400" />
                      اسم مقدم الطلب كامل: <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="الاسم الثلاثي أو الرباعي"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      disabled={!!currentUser}
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:border-emerald-500 bg-white disabled:bg-gray-100 disabled:text-gray-500 font-medium"
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-gray-700 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-gray-400" />
                      رقم التواصل الهاتفي: <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="07xxxxxxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      disabled={!!currentUser}
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:border-emerald-500 bg-white disabled:bg-gray-100 disabled:text-gray-500 font-mono font-medium"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-gray-700 flex items-center gap-1">
                      <Mail className="w-3 h-3 text-gray-400" />
                      البريد الإلكتروني (اختياري):
                    </label>
                    <input
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={!!currentUser}
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:border-emerald-500 bg-white disabled:bg-gray-100 disabled:text-gray-500 font-medium"
                    />
                  </div>

                </div>

                {/* 3. Provider target option (Complaints only) */}
                {formType === 'complaint' && (
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-gray-800">هل الشكوى تتعلق بمقدم خدمة أو جهة معينة بالدليل؟</label>
                    <select
                      value={targetProviderId}
                      onChange={(e) => setTargetProviderId(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-white font-medium"
                    >
                      <option value="">لا، بلاغ عام عن رابطة تآخي قلقيلية أو أمر آخر</option>
                      {approvedProviders.map((prov) => (
                        <option key={prov.id} value={prov.id}>
                          {prov.name} — عائلة {prov.family} ({prov.serviceTitle})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* 4. Subject */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-800">عنوان الطلب الرئيسي: <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: الخصم المتفق عليه لم يطبق بمركز الأسنان / فكرة لعمل لقاء توظيفي"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full text-xs px-3.5 py-2 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-white font-medium"
                  />
                </div>

                {/* 5. Message Content */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-800">التفاصيل الكاملة والقصاصة: <span className="text-red-500">*</span></label>
                  <textarea
                    required
                    rows={5}
                    placeholder="اكتب هنا تفاصيل الشكوى، التواريخ، أو الأفكار التطويرية بالتفصيل... نرجو كتابة التفاصيل بوضوح ليتسنى لنا المعالجة على وجه السرعة والعدالة."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full text-xs px-3.5 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-white font-medium leading-relaxed"
                  />
                </div>

                {/* 6. Form action button */}
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-3 rounded-xl transition-all shadow-md shadow-emerald-250 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  إرسال الطلب بشكل موثق وآمن
                </button>

              </form>
            </div>
          )}

          {/* TAB 2: TRACK / CONTROL COMPLAINTS */}
          {panelTab === 'track' && (
            <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xxs space-y-4">
              
              {/* Filter controls */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-emerald-600" />
                    <h3 className="font-extrabold text-sm text-gray-900">
                      {currentUser && (currentUser.role === 'admin' || currentUser.role === 'supervisor') 
                        ? 'إدارة وفرز الطلبات الواردة للمنصة' 
                        : 'تتبع ومراقبة طلباتكم المسجلة'}
                    </h3>
                  </div>
                  <span className="text-[10px] text-gray-450 font-bold bg-gray-50 px-2 py-0.5 rounded border border-gray-150">
                    تبويب فرز آمن
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="ابحث بمضمون الطلبات..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full text-[11px] px-3 py-2 border border-gray-250 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-white"
                    />
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>

                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value as any)}
                    className="text-[11px] px-2.5 py-2 border border-gray-250 rounded-xl bg-white font-bold text-gray-650"
                  >
                    <option value="all">كل التصنيفات (شكوى / مقترح)</option>
                    <option value="complaint">الشكاوى والبلاغات فقط</option>
                    <option value="suggestion">المقترحات والأفكار فقط</option>
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="text-[11px] px-2.5 py-2 border border-gray-250 rounded-xl bg-white font-bold text-gray-650"
                  >
                    <option value="all">كل الحالات (قيد المعالجة / تمت التسوية)</option>
                    <option value="pending">انتظار المراجعة (معلق)</option>
                    <option value="resolved">تمت التسوية بنجاح (مغلق)</option>
                  </select>
                </div>
              </div>

              {/* Grid or Empty view */}
              <div className="space-y-4">
                {visibleComplaints.length > 0 ? (
                  visibleComplaints.map((comp) => {
                    const isPending = comp.status === 'pending';
                    const isComplaint = comp.type === 'complaint';
                    const canModerate = currentUser && (currentUser.role === 'admin' || currentUser.role === 'supervisor');

                    return (
                      <div 
                        key={comp.id} 
                        className={`p-4 rounded-xl border transition-all space-y-3 ${
                          comp.status === 'resolved'
                            ? 'bg-emerald-50/10 border-emerald-100 hover:shadow-3xs'
                            : isComplaint
                              ? 'bg-red-50/5 border-red-100 hover:shadow-2xs'
                              : 'bg-amber-50/10 border-amber-100 hover:shadow-2xs'
                        }`}
                      >
                        {/* Header card info */}
                        <div className="flex flex-wrap justify-between items-start gap-2">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              {isComplaint ? (
                                <span className="bg-red-50 text-red-700 text-[10px] font-extrabold px-2 py-0.5 rounded border border-red-150">
                                  🚨 شكوى واعتراض
                                </span>
                              ) : (
                                <span className="bg-amber-50 text-amber-700 text-[10px] font-extrabold px-2 py-0.5 rounded border border-amber-150">
                                  💡 مقترح تطويري
                                </span>
                              )}
                              <h4 className="font-bold text-gray-900 text-sm">{comp.subject}</h4>
                            </div>
                            
                            <div className="text-[10px] text-gray-500 font-semibold flex items-center gap-2 flex-wrap">
                              <span>بواسطة: <strong>{comp.name}</strong></span>
                              <span>•</span>
                              <span>هاتف: <strong className="font-mono">{comp.phone}</strong></span>
                              <span>•</span>
                              <span>بتاريخ: {comp.createdAt}</span>
                              {comp.targetProviderName && (
                                <>
                                  <span>•</span>
                                  <span className="text-purple-700 bg-purple-50 px-1.5 py-0.2 rounded font-extrabold">
                                    المشكو بحقه: {comp.targetProviderName}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Status Badge */}
                          {comp.status === 'resolved' ? (
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2.5 py-1 rounded-xl flex items-center gap-1">
                              <Check className="w-3 h-3 text-emerald-700 font-black" />
                              تمت التسوية بنجاح
                            </span>
                          ) : (
                            <span className="bg-amber-150 text-amber-900 text-[10px] font-extrabold px-2.5 py-1 rounded-xl flex items-center gap-1 animate-pulse">
                              <Clock className="w-3 h-3 text-amber-800" />
                              انتظار المراجعة والحل
                            </span>
                          )}
                        </div>

                        {/* Content text */}
                        <p className="text-xs text-gray-700 leading-relaxed font-medium whitespace-pre-line bg-white/60 p-3 rounded-lg border border-gray-100">
                          {comp.content}
                        </p>

                        {/* If resolved: show treatment notes */}
                        {comp.notes && (
                          <div className="bg-emerald-50/75 border-r-4 border-emerald-500 rounded-lg p-3 text-emerald-950 text-xs">
                            <span className="font-extrabold block mb-1">✍️ إجراءات لجينة حمايل قلقيلية بالأردن:</span>
                            <p className="font-medium leading-relaxed text-emerald-900">{comp.notes}</p>
                          </div>
                        )}

                        {/* Admin resolution module */}
                        {canModerate && isPending && (
                          <div className="pt-2 border-t border-gray-100">
                            {resolvingId === comp.id ? (
                              <div className="space-y-2 bg-gray-50 p-3 rounded-lg border border-gray-200">
                                <label className="block text-[11px] font-bold text-gray-700">
                                  صياغة قرار التسوية وملاحم الإجراءات للتكافل:
                                </label>
                                <textarea
                                  rows={2}
                                  value={resolutionNotes}
                                  onChange={(e) => setResolutionNotes(e.target.value)}
                                  placeholder="كتب كيف تم التواصل وحل المسألة مع العضو ومزود الخدمة..."
                                  className="w-full text-xs p-2 border border-gray-200 rounded-lg bg-white"
                                />
                                <div className="flex gap-2 justify-end">
                                  <button
                                    onClick={() => setResolvingId(null)}
                                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-600 bg-white hover:bg-gray-55 font-bold"
                                  >
                                    إلغاء
                                  </button>
                                  <button
                                    onClick={() => handleResolveSubmit(comp.id)}
                                    className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold"
                                  >
                                    اعتماد الإجراء وإغلاق البلاغ
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setResolvingId(comp.id);
                                  setResolutionNotes(`تم مراجعة الشكوى من قبل لجنة الروابط، وتوافقنا مع مقدم الخدمة على تسوية الخلل المالي وإرضاء العضو بتقدير عائلي مناسب.`);
                                }}
                                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10px] font-bold px-3 py-1.5 rounded-lg border border-emerald-150 flex items-center gap-1 transition-all cursor-pointer"
                              >
                                ⚡ تفعيل معالجة وحل فوري
                              </button>
                            )}
                          </div>
                        )}

                      </div>
                    );
                  })
                ) : (
                  <div className="text-center p-12 bg-gray-50/50 border border-dashed border-gray-200 rounded-xl space-y-3">
                    <div className="text-gray-300 flex justify-center">
                      <Inbox className="w-12 h-12 stroke-1" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-gray-500 font-bold">لا تتوفر أي طلبات أو بلاغات مطابقة حالياً.</p>
                      <p className="text-[10px] text-gray-400">
                        {currentUser && (currentUser.role === 'admin' || currentUser.role === 'supervisor')
                          ? 'لم يسجل الزملاء أي بلاغات تقع ضمن هذا التبويب حالياً.'
                          : 'إذا أرسلت شكوى سابقة، يرجى كتابة البيانات الصحيحة في تبويب التقديم لتتبع حالتها.'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
