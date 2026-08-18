/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, AppMode } from '../types';
import { isProductionMode } from '../dbService';
import { Sparkles, Users, UserCheck, ShieldAlert, Award, ChevronLeft, ChevronRight } from 'lucide-react';

interface QuickRoleSwitcherProps {
  allUsers: User[];
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  setActiveTab: (tab: 'directory' | 'jobs' | 'supervisor' | 'admin' | 'complaints') => void;
  appMode: AppMode;
}

export default function QuickRoleSwitcher({
  allUsers,
  currentUser,
  setCurrentUser,
  setActiveTab,
  appMode
}: QuickRoleSwitcherProps) {
  const [isOpen, setIsOpen] = useState(true);

  // In production mode, completely exclude and do not render the component
  if (isProductionMode() || appMode === 'production') {
    return null;
  }

  // Demo mode representative roles for testing & presentations
  const representatives = [
    {
      id: 'guest',
      name: 'زائر / طالب خدمة عادي',
      desc: 'يتصفح الدليل والوظائف ويبحث عن الخدمات والخصومات.',
      icon: Users,
      color: 'bg-blue-50 text-blue-700 hover:bg-blue-100/50 border-blue-200',
      action: () => {
        setCurrentUser(null);
        setActiveTab('directory');
      }
    },
    {
      id: 'sup_shreim',
      name: 'الحاج أبو سليم (مشرف حمولة شريم)',
      desc: 'يوافق أو يرفض مقدمي الخدمات من حمولة شريم ويطلع على عوائله.',
      icon: UserCheck,
      color: 'bg-amber-55 text-amber-900 hover:bg-amber-100 border-amber-200',
      action: () => {
        const u = allUsers.find(x => x.id === 'sup_shreim') || null;
        setCurrentUser(u);
        setActiveTab('supervisor');
      }
    },
    {
      id: 'sup_nazzal',
      name: 'المختار أبو الوليد (مشرف حمولة نزال)',
      desc: 'مسؤول حمولة نزال وصاحب قرار التحقق من المتقدمين بالحمولة.',
      icon: UserCheck,
      color: 'bg-amber-55 text-amber-900 hover:bg-amber-100 border-amber-200',
      action: () => {
        const u = allUsers.find(x => x.id === 'sup_nazzal') || null;
        setCurrentUser(u);
        setActiveTab('supervisor');
      }
    },
    {
      id: 'prov_pending_1',
      name: 'باسل بصل (مقدم خدمة - قيد الانتظار)',
      desc: 'يسكن صويلح (حمولة نزال) سجل خدمة نجارة بانتظار موافقة المشرف.',
      icon: ShieldAlert,
      color: 'bg-purple-50 text-purple-700 hover:bg-purple-100 border-purple-200',
      action: () => {
        const u = allUsers.find(x => x.id === 'prov_pending_1') || null;
        setCurrentUser(u);
        setActiveTab('directory');
      }
    },
    {
      id: 'prov_1',
      name: 'د. ياسر شريم (مقدم خدمة معتمد)',
      desc: 'طبيب مسجل ومعزز بخصم 25% لأبناء بلدته.',
      icon: Award,
      color: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200',
      action: () => {
        const u = allUsers.find(x => x.id === 'prov_1') || null;
        setCurrentUser(u);
        setActiveTab('directory');
      }
    },
    {
      id: 'admin_sys',
      name: 'أسامة محمد الهرش (المشرف العام)',
      desc: 'المشرف العام: يرى لوحة الإحصائيات الكاملة وإدارة المشرفين والمنظومة.',
      icon: Sparkles,
      color: 'bg-rose-50 text-rose-800 hover:bg-rose-100 border-rose-200',
      action: () => {
        const u = allUsers.find(x => x.id === 'admin_sys') || null;
        setCurrentUser(u);
        setActiveTab('admin');
      }
    }
  ];

  return (
    <div className={`fixed bottom-4 left-4 z-50 transition-all duration-300 max-w-sm ${isOpen ? 'w-88' : 'w-12'}`} dir="rtl">
      
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute top-1/2 -translate-y-1/2 -right-4 bg-emerald-700 text-white p-1 rounded-full shadow-lg border border-emerald-600 focus:outline-hidden flex items-center justify-center hover:bg-emerald-800 transition-colors cursor-pointer"
        title={isOpen ? "إخفاء محاكي الأدوار" : "إظهار محاكي الأدوار"}
      >
        {isOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
      </button>

      {isOpen ? (
        <div className="bg-white rounded-2xl shadow-xl border-2 border-emerald-500 overflow-hidden text-right leading-relaxed animate-fade-in">
          {/* Header */}
          <div className="bg-emerald-600 px-4 py-3 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse fill-amber-300" />
              <h3 className="font-bold text-sm tracking-tight">محاكي الهوية والصلاحيات للعرض (Demo)</h3>
            </div>
            <span className="text-[10px] bg-emerald-800 text-emerald-200 px-2 py-0.5 rounded font-bold">
              وضع المحاكاة
            </span>
          </div>

          <div className="p-3 bg-emerald-50/50">
            <p className="text-[11px] text-emerald-800 font-medium mb-3">
              💡 وضع العرض التقديمي (Demo Mode): يتيح لك تجربة تدفق العمل والأدوار الأربعة بنقرة واحدة ومتابعة دورة حياة الموافقات فورياً:
            </p>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {representatives.map(rep => {
                const Icon = rep.icon;
                const isCurrent = (rep.id === 'guest' && !currentUser) || (currentUser && currentUser.id === rep.id);
                return (
                  <button
                    key={rep.id}
                    onClick={rep.action}
                    className={`w-full text-right p-2 rounded-xl text-xs border transition-all text-gray-700 flex flex-col gap-0.5 cursor-pointer ${rep.color} ${
                      isCurrent ? 'ring-2 ring-emerald-600 font-semibold shadow-xs' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-bold text-gray-900 flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        {rep.name}
                      </span>
                      {isCurrent && (
                        <span className="bg-emerald-600 text-white text-[9px] px-1.5 py-0.2 rounded-full font-bold">
                          نشط حالياً
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-500 font-medium">{rep.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
          
          <div className="bg-gray-50 px-4 py-2 text-[10px] text-gray-500 text-center font-medium border-t border-gray-100 flex items-center justify-between">
            <span>تآخي قلقيلية • نظام التكافل العائلي</span>
            <span className="text-emerald-700 font-bold">وضع العرض التقديمي</span>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-emerald-600 text-white w-12 h-12 rounded-full shadow-lg flex items-center justify-center hover:bg-emerald-700 focus:outline-hidden cursor-pointer"
          title="افتح محاكي الأدوار لمراجعة النظام"
        >
          <Sparkles className="w-6 h-6 animate-pulse text-amber-300" />
        </button>
      )}
    </div>
  );
}
