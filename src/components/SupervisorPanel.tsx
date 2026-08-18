/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User, ClanName } from '../types';
import { ShieldCheck, UserCheck, UserX, Users, AlertTriangle, BadgePercent, Calendar, FileText } from 'lucide-react';
import { isProductionMode } from '../dbService';

interface SupervisorPanelProps {
  currentUser: User | null;
  allUsers: User[];
  onApproveUser: (userId: string, supervisorId: string) => void;
  onRejectUser: (userId: string) => void;
}

export default function SupervisorPanel({
  currentUser,
  allUsers,
  onApproveUser,
  onRejectUser
}: SupervisorPanelProps) {
  
  // Check if current user is indeed a supervisor or general admin
  const isAuthorized = currentUser?.role === 'supervisor' || currentUser?.role === 'admin';
  const isSuper = currentUser?.role === 'supervisor';

  // Determine specific clan to manage. If general admin, they can act as a super-supervisor or see all.
  const activeClan: ClanName | 'all' = isSuper ? currentUser.clan : 'all';

  // Filter users belonging to the supervisor's clan (or all if admin)
  const clanUsers = allUsers.filter(u => {
    if (activeClan === 'all') return u.role !== 'admin' && u.role !== 'supervisor'; // Admin sees seekers/providers
    return u.clan === activeClan && u.role !== 'supervisor'; // Supervisor sees their clan's seekers/providers
  });

  const pendingUsers = clanUsers.filter(u => u.status === 'pending');
  const approvedUsers = clanUsers.filter(u => u.status === 'approved');

  if (!isAuthorized) {
    return (
      <div className="bg-white rounded-2xl border border-red-100 p-8 max-w-2xl mx-auto text-center space-y-4 shadow-sm text-right" dir="rtl">
        <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
          <AlertTriangle className="w-10 h-10" />
        </div>
        <h3 className="text-xl font-bold text-gray-900">قسم مغلق - صلاحيات المشرفين فقط</h3>
        <p className="text-sm text-gray-600 leading-relaxed">
          عذراً يا ابن العم، هذا القسم مخصص بالكامل لـ <span className="font-bold text-emerald-700">مشرفي الحمايل الأربعة الكبار</span> (شريم، نزال، داوود، زيد) المؤهلين للتحقق من العائلات التابعة لحمولتهم والتصديق عليها.
        </p>
        {!isProductionMode() && (
          <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100 text-xs">
            💡 <span className="font-bold text-emerald-800">ملاحظة للمراجعة:</span> يمكنك الانتقال الفوري لدور المشرف عبر <span className="font-bold text-emerald-800">«لوحة محاكاة الهوية»</span> الموجودة باللون الأخضر أسفل يسار الشاشة لتجربة الموافقة والرفض ورؤية المنظومة كاملة!
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Supervisor Header Panel */}
      <div className="bg-white rounded-2xl border border-amber-100 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-amber-500" />
            <h2 className="text-xl font-extrabold text-gray-900">
              لوحة التدقيق العائلي والقبول لـ {activeClan === 'all' ? 'جميع العائلات' : `حمولة ${activeClan}`}
            </h2>
          </div>
          <p className="text-xs text-gray-500 mt-1 font-medium">
            بصفتك {isSuper ? `المسؤول المعتمد لحمولة ${activeClan}` : 'المشرف العام للبرنامج'}، قرارات الموافقة الخاصة بك هي التي تفعل الدليل وتصون ثقة وتماسك النظام.
          </p>
        </div>
        
        {/* supervisor info pill */}
        <div className="bg-amber-50 text-amber-900 px-4 py-2 rounded-xl text-xs font-semibold border border-amber-200">
          🔑 الحساب النشط: {currentUser?.name}
        </div>
      </div>

      {/* Grid of basic Clan status stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-100 flex items-center justify-between shadow-xxs">
          <div>
            <p className="text-xs text-gray-400 font-medium">إجمالي المسجلين بالحمولة</p>
            <h4 className="text-2xl font-black text-gray-800 mt-1">{clanUsers.length}</h4>
          </div>
          <div className="w-11 h-11 bg-slate-50 text-slate-600 rounded-lg flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-amber-100 flex items-center justify-between shadow-xxs">
          <div>
            <p className="text-xs text-amber-700 font-bold">بانتظار تصديقك (معلق)</p>
            <h4 className="text-2xl font-black text-amber-600 mt-1 animate-pulse">{pendingUsers.length}</h4>
          </div>
          <div className="w-11 h-11 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-emerald-100 flex items-center justify-between shadow-xxs">
          <div>
            <p className="text-xs text-emerald-700 font-bold">أعضاء معتمدين بالدليل</p>
            <h4 className="text-2xl font-black text-emerald-600 mt-1">{approvedUsers.length}</h4>
          </div>
          <div className="w-11 h-11 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* SECTION 1: Pending verifications */}
      <div className="bg-white rounded-2xl border border-amber-200 shadow-xs overflow-hidden">
        <div className="bg-gradient-to-l from-amber-500 to-amber-600 px-6 py-4 text-white flex justify-between items-center">
          <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
            ⚠️ طلبات انتساب معلقة بانتظار موافقتك العائلية ({pendingUsers.length})
          </h3>
          <span className="text-[10px] bg-white text-amber-900 font-extrabold px-2.5 py-0.5 rounded">
            تتطلب التحقق
          </span>
        </div>

        {pendingUsers.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {pendingUsers.map(user => {
              const isProvider = user.role === 'provider';
              return (
                <div key={user.id} className="p-6 hover:bg-amber-50/10 transition-all flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                  
                  {/* applicant profile */}
                  <div className="space-y-3 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-amber-100 text-amber-800 font-bold text-[10px] px-2 py-0.5 rounded">
                        {isProvider ? 'طلب مقدم خدمة/منتج' : 'طلب عضو طالب خدمة'}
                      </span>
                      <span className="bg-gray-100 text-gray-700 font-medium text-[10px] px-2 py-0.5 rounded">
                        عائلة: {user.family}
                      </span>
                      <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        سجل في: {user.createdAt}
                      </span>
                    </div>

                    <h4 className="text-base font-extrabold text-gray-900">{user.name}</h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-gray-600 font-medium">
                      <p>📱 الجوال: <span className="font-mono bg-gray-100 px-1 rounded">{user.phone}</span></p>
                      <p>📍 مكان العمل/السكن: <span className="text-gray-900">{user.location}</span></p>
                      <p>📧 البريد الإلكتروني: <span className="font-mono text-[11px]">{user.email}</span></p>
                      <p>⚔️ الحمولة المكتوبة: <span className="font-extrabold text-emerald-800">حمولة {user.clan}</span></p>
                    </div>

                    {/* If provider, display service proposal details */}
                    {isProvider && (
                      <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200/50 space-y-1.5 mt-2">
                        <div className="flex justify-between items-center">
                          <h5 className="text-xs font-bold text-amber-900">{user.serviceTitle}</h5>
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-md">
                            خصم مقترح: %{user.discountPercentage}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 font-medium leading-relaxed">{user.serviceDescription}</p>
                        <p className="text-[10px] text-gray-400 font-medium">* القسم المختار: ({user.serviceCategory})</p>
                      </div>
                    )}
                  </div>

                  {/* Actions buttons */}
                  <div className="flex gap-2.5 w-full lg:w-auto shrink-0 border-t lg:border-t-0 pt-4 lg:pt-0">
                    <button
                      onClick={() => onApproveUser(user.id, currentUser?.id || 'sys')}
                      className="flex-1 lg:flex-none bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-5 py-3 rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4" />
                      موافقة واعتماد بالدليل
                    </button>
                    
                    <button
                      onClick={() => onRejectUser(user.id)}
                      className="flex-1 lg:flex-none bg-white hover:bg-red-50 text-red-650 hover:text-red-700 border border-gray-200 font-bold text-xs px-4 py-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <UserX className="w-4 h-4" />
                      رفض الطلب
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500 text-xs">
            🎉 لا توجد طلبات انتساب معلقة حالياً لحمولة {activeClan === 'all' ? 'جميع العائلات' : activeClan}. كفة المسجلين تم تدقيقهم!
          </div>
        )}
      </div>

      {/* SECTION 2: Approved members */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xxs overflow-hidden">
        <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex justify-between items-center">
          <h3 className="font-bold text-sm text-gray-800">
            ✅ الأعضاء النشطون المعتمدون حالياً بالحمولة ({approvedUsers.length})
          </h3>
          <span className="text-[10px] bg-emerald-50 text-emerald-700 font-extrabold px-2.5 py-0.5 rounded border border-emerald-100">
            فائزون بالاعتماد
          </span>
        </div>

        {approvedUsers.length > 0 ? (
          <div className="divide-y divide-gray-100 text-xs">
            {approvedUsers.map(user => (
              <div key={user.id} className="p-5 flex flex-wrap justify-between items-center gap-4 hover:bg-slate-50/50">
                <div>
                  <h4 className="font-extrabold text-gray-900 text-sm flex items-center gap-1.5">
                    {user.name}
                    <span className="bg-emerald-50 text-emerald-800 text-[9px] font-bold px-1.5 py-0.2 rounded">
                      {user.role === 'provider' ? 'مقدم خدمة' : 'طالب خدمة'}
                    </span>
                  </h4>
                  <p className="text-gray-500 font-semibold mt-1">
                    عائلة: <span className="text-gray-800">{user.family}</span> | الجوال: <span className="text-gray-800">{user.phone}</span> | الموقع: {user.location}
                  </p>
                  {user.role === 'provider' && (
                    <p className="text-emerald-800 font-extrabold mt-1 text-[11px]">
                      مصلحة: {user.serviceTitle} (خصم %{user.discountPercentage})
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-gray-400 font-semibold text-left">
                    تم التدقيق والقبول بنجاح
                  </span>
                  
                  <button
                    onClick={() => {
                      if (confirm(`هل أنت متأكد من رغبتك في سحب الاعتماد وإرجاع المشترك [${user.name}] لحالة الانتظار؟`)) {
                        onRejectUser(user.id);
                      }
                    }}
                    className="text-[11px] text-red-500 hover:text-red-700 hover:bg-red-50 px-2.5 py-1.5 rounded-lg border border-red-50 transition-colors"
                  >
                    سحب الاعتماد
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 text-center text-gray-400 text-xs">
            لم يتم اعتماد أعضاء بعد. وافق على الطلبات المعلقة لتظهر هنا.
          </div>
        )}
      </div>

    </div>
  );
}
