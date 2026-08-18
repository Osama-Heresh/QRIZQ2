/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User, ClanName } from '../types';
import { ShieldCheck, Heart, User as UserIcon, Briefcase, Search, Settings, Star, Megaphone, LogOut } from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  activeTab: 'directory' | 'jobs' | 'supervisor' | 'admin' | 'complaints';
  setActiveTab: (tab: 'directory' | 'jobs' | 'supervisor' | 'admin' | 'complaints') => void;
  onOpenRegister: () => void;
  unresolvedCount: number; // for displaying badge on supervisor panel
  onSignOut?: () => void;
}

export default function Navbar({
  currentUser,
  activeTab,
  setActiveTab,
  onOpenRegister,
  unresolvedCount,
  onSignOut
}: NavbarProps) {
  
  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'المشرف العام';
      case 'supervisor': return 'مشرف الحمولة';
      case 'provider': return 'مقدم خدمة/منتج';
      case 'seeker': return 'عضو طالب خدمة';
      default: return 'زائر';
    }
  };

  const getClanLabel = (clan?: ClanName) => {
    if (!clan) return '';
    return `حمولة ${clan}`;
  };

  return (
    <header className="bg-white border-b border-emerald-100 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Logo & Platform Name */}
          <div className="flex items-center space-x-3 space-x-reverse cursor-pointer" onClick={() => setActiveTab('directory')}>
            <div className="bg-emerald-600 text-white p-2 text-center rounded-xl shadow-md shadow-emerald-200 flex items-center justify-center">
              <Heart className="w-5 h-5 fill-emerald-100 text-emerald-100" />
            </div>
            <div className="flex flex-col justify-center">
              <h1 className="text-lg md:text-xl font-extrabold text-gray-900 tracking-tight flex items-center gap-1.5 leading-none">
                تآخي قلقيلية
                <span className="text-[10px] md:text-xs bg-emerald-50 text-emerald-800 font-bold px-1.5 py-0.5 rounded-md border border-emerald-200 shrink-0">
                  الوطن والشتات
                </span>
              </h1>
              <p className="text-[10px] md:text-xs text-gray-500 font-semibold leading-none mt-1.5">رابطة التعاون والتكافل الاجتماعي</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex space-x-1 space-x-reverse text-sm font-medium">
            <button
              onClick={() => setActiveTab('directory')}
              className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                activeTab === 'directory'
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'text-gray-600 hover:text-emerald-700 hover:bg-emerald-50/50'
              }`}
              id="nav-directory-btn"
            >
              <Search className="w-4 h-4" />
              دليل الخدمات والمنتجات
            </button>
            
            <button
              onClick={() => setActiveTab('jobs')}
              className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                activeTab === 'jobs'
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'text-gray-600 hover:text-emerald-700 hover:bg-emerald-50/50'
              }`}
              id="nav-jobs-btn"
            >
              <Briefcase className="w-4 h-4" />
              خدمة التوظيف والفرص
            </button>

            <button
              onClick={() => setActiveTab('complaints')}
              className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                activeTab === 'complaints'
                  ? 'bg-emerald-50 text-emerald-800 font-bold'
                  : 'text-gray-600 hover:text-emerald-700 hover:bg-emerald-50/50'
              }`}
              id="nav-complaints-btn"
            >
              <Megaphone className="w-4 h-4 text-emerald-600 font-bold" />
              الشكاوى والمقترحات
            </button>

            {/* Supervisor panel tab (Only visible to Supervisors, or Admin) */}
            {(currentUser?.role === 'supervisor' || currentUser?.role === 'admin') && (
              <button
                onClick={() => setActiveTab('supervisor')}
                className={`px-4 py-2 rounded-lg transition-all relative flex items-center gap-2 ${
                  activeTab === 'supervisor'
                    ? 'bg-amber-50 text-amber-900 border border-amber-100'
                    : 'text-gray-600 hover:text-amber-700 hover:bg-amber-50/50'
                }`}
                id="nav-supervisor-btn"
              >
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                لوحة إشراف العائلات
                {unresolvedCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold animate-pulse">
                    {unresolvedCount}
                  </span>
                )}
              </button>
            )}

            {/* Admin dashboard tab (Only visible to Admin) */}
            {currentUser?.role === 'admin' && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                  activeTab === 'admin'
                    ? 'bg-gray-100 text-gray-900'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
                id="nav-admin-btn"
              >
                <Settings className="w-4 h-4 text-emerald-600" />
                اللوحة الإدارية العامة
              </button>
            )}
          </nav>

          {/* User Section & Mobile Registrations */}
          <div className="flex items-center space-x-4 space-x-reverse">
            {currentUser ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-3 bg-gray-55 p-1.5 pe-4 rounded-xl border border-gray-100 max-w-xs">
                  <div className="relative">
                    <div className="w-10 h-10 bg-gradient-to-tr from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-xs border border-white">
                      {currentUser.name[2] === ' ' ? currentUser.name.slice(0, 2) : currentUser.name.slice(0, 2)}
                    </div>
                    {currentUser.status === 'approved' ? (
                      <span className="absolute -bottom-1 -right-1 bg-emerald-500 border-2 border-white rounded-full w-4 h-4 flex items-center justify-center" title="عضوية نشطة معتمدة">
                        <span className="block w-1.5 h-1.5 bg-white rounded-full"></span>
                      </span>
                    ) : currentUser.status === 'pending' ? (
                      <span className="absolute -bottom-1 -right-1 bg-amber-500 border-2 border-white rounded-full w-4 h-4 flex items-center justify-center animate-pulse" title="قيد التدقيق العائلي">
                        <span className="block w-1.5 h-1.5 bg-white rounded-full"></span>
                      </span>
                    ) : null}
                  </div>
                  
                  <div className="hidden lg:block text-right">
                    <p className="text-xs font-semibold text-gray-800 leading-tight truncate">{currentUser.name}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[10px] text-emerald-800 bg-emerald-50 font-bold px-1.5 py-0.2 rounded">
                        {getRoleLabel(currentUser.role)}
                      </span>
                      <span className="text-[10px] text-gray-600 bg-gray-100 font-medium px-1.5 py-0.2 rounded">
                        {getClanLabel(currentUser.clan)}
                      </span>
                    </div>
                  </div>
                </div>

                {onSignOut && (
                  <button
                    onClick={onSignOut}
                    className="p-3 bg-red-50 hover:bg-red-100 text-red-650 rounded-xl transition-all border border-red-100 flex items-center justify-center cursor-pointer"
                    title="تسجيل الخروج من الدليل"
                    id="signout-nav-btn"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={onOpenRegister}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-all shadow-md shadow-emerald-200 flex items-center gap-2"
                id="header-register-btn"
              >
                <UserIcon className="w-4 h-4" />
                سجل معنا بالدليل
              </button>
            )}
          </div>

        </div>
      </div>
      
      {/* Mobile Tab bar - quick access */}
      <div className="md:hidden border-t border-gray-100 flex justify-around py-2.5 bg-gray-50 text-xs font-medium text-gray-600">
        <button
          onClick={() => setActiveTab('directory')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'directory' ? 'text-emerald-600 font-bold' : ''}`}
        >
          <Search className="w-5 h-5" />
          <span>الدليل</span>
        </button>
        <button
          onClick={() => setActiveTab('jobs')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'jobs' ? 'text-emerald-600 font-bold' : ''}`}
        >
          <Briefcase className="w-5 h-5" />
          <span>الوظائف</span>
        </button>
        <button
          onClick={() => setActiveTab('complaints')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'complaints' ? 'text-emerald-600 font-bold' : ''}`}
        >
          <Megaphone className="w-5 h-5" />
          <span>الشكاوى</span>
        </button>
        {(currentUser?.role === 'supervisor' || currentUser?.role === 'admin') && (
          <button
            onClick={() => setActiveTab('supervisor')}
            className={`flex flex-col items-center gap-1 transition-all relative ${activeTab === 'supervisor' ? 'text-amber-600 font-bold' : ''}`}
          >
            <ShieldCheck className="w-5 h-5" />
            <span>الإشراف</span>
            {unresolvedCount > 0 && (
              <span className="absolute top-0 right-3 bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {unresolvedCount}
              </span>
            )}
          </button>
        )}
        {currentUser?.role === 'admin' && (
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'admin' ? 'text-gray-900 font-bold' : ''}`}
          >
            <Settings className="w-5 h-5" />
            <span>المدير</span>
          </button>
        )}
      </div>
    </header>
  );
}
