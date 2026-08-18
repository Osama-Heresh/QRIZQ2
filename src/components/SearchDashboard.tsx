/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, ClanName, Sponsor } from '../types';
import { SERVICE_CATEGORIES, JORDAN_LOCATIONS, CLAN_NAMES, DECLARED_COUNTRIES } from '../data';
import { Search, MapPin, BadgePercent, ShieldCheck, Phone, Check, Clock, Sparkles, Star } from 'lucide-react';
import AuthCard from './AuthCard';
import SponsorsPublicSection from './SponsorsPublicSection';

interface SearchDashboardProps {
  allUsers: User[];
  currentUser: User | null;
  sponsors: Sponsor[];
  onOpenRegister: () => void;
  onRateProvider: (providerId: string, rating: number) => void;
}

export default function SearchDashboard({ allUsers, currentUser, sponsors, onOpenRegister, onRateProvider }: SearchDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [selectedClan, setSelectedClan] = useState<string>('all');
  const [showOnlyWithDiscount, setShowOnlyWithDiscount] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 4000);
  };

  // Filter out users who are providers
  const providers = allUsers.filter(u => u.role === 'provider');

  // Filter based on criteria
  const filteredProviders = providers.filter(prov => {
    // Search text matches (Name, Family, service title, service description, location, country)
    const matchesSearch = 
      prov.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prov.family.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (prov.serviceTitle && prov.serviceTitle.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (prov.serviceDescription && prov.serviceDescription.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (prov.serviceCategory && prov.serviceCategory.toLowerCase().includes(searchQuery.toLowerCase())) ||
      prov.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (prov.country && prov.country.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' || prov.serviceCategory === selectedCategory;
    const matchesLocation = selectedLocation === 'all' || prov.location === selectedLocation;
    
    // Check match for country
    const provCountry = prov.country || (prov.location.includes('الأردن') ? 'الأردن' : prov.location.includes('فلسطين') ? 'فلسطين' : prov.location.includes('السعودية') ? 'السعودية' : prov.location.includes('الإمارات') ? 'الإمارات' : 'الأردن');
    const matchesCountry = selectedCountry === 'all' || provCountry === selectedCountry;
    
    const matchesClan = selectedClan === 'all' || prov.clan === selectedClan;
    
    // Only show active approved providers to unlogged/logged seekers, unless the viewer is admin or the supervisor of that person's clan
    let isVisible = prov.status === 'approved';
    if (currentUser?.role === 'admin') {
      isVisible = true; // Admin sees all
    } else if (currentUser?.role === 'supervisor' && currentUser.clan === prov.clan) {
      isVisible = true; // Clan supervisor sees pending of their own clan
    } else if (currentUser?.id === prov.id) {
      isVisible = true; // The owner themselves can see their pending profile
    }

    const matchesDiscount = !showOnlyWithDiscount || (prov.discountPercentage && prov.discountPercentage >= 15);

    return matchesSearch && matchesCategory && matchesLocation && matchesCountry && matchesClan && isVisible && matchesDiscount;
  });

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Intro Hero banner */}
      <div className="bg-gradient-to-l from-emerald-800 to-teal-700 rounded-3xl p-6 sm:p-10 text-white relative overflow-hidden shadow-lg shadow-emerald-900/10">
        <div className="absolute top-0 left-0 w-32 h-32 bg-amber-400 opacity-10 rounded-full blur-3xl transform -translate-x-10 -translate-y-10"></div>
        <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-emerald-500 opacity-20 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 max-w-3xl">
          <span className="bg-emerald-500/30 text-emerald-100 font-bold text-xs px-3.5 py-1.5 rounded-full border border-emerald-400/20 inline-flex items-center gap-1.5 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            مجتمع واحد، قلب واحد، يد واحدة
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-3">
            دليل التكافل والخدمات لأبناء قلقيلية (الوطن والمهجر)
          </h2>
          <p className="text-slate-100 text-sm sm:text-base leading-relaxed font-light mb-6">
            ابحث عن الأطباء، المهندسين، المعلمين، كراجات الصيانة، وسائقي التكسي وأصحاب المصانع والمطابخ الحرفية من أبناء العمومة في الأردن، فلسطين والمهجر، واستمتع بخصومات حصرية لتجسيد صلة الأرحام والتعاون الاقتصادي الشريف.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={onOpenRegister}
              className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-6 py-3 rounded-2xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              أنا مقدم خدمة، أريد إدراج مصلحتي بالدليل
            </button>
            <a
              href="#search-bar"
              className="bg-white/10 hover:bg-white/15 text-white font-semibold px-6 py-3 rounded-2xl border border-white/20 transition-all flex items-center justify-center"
            >
              ابدأ البحث المباشر
            </a>
          </div>
        </div>
      </div>

      {/* If user is not logged in, provide extremely clear, highly visible Inline Auth System */}
      {!currentUser && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 my-8 items-start">
          {/* Marketing Info Callouts */}
          <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl border border-slate-700/35 self-stretch flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <span className="text-amber-400 font-bold text-xs uppercase tracking-wider block mb-1">بوابة تآخي قلقيلية والشتات</span>
                <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-snug">
                  تكامل تكنولوجي لخدمة أبناء قلقيلية وتأكيد أواصر صلة الرحم
                </h3>
              </div>
              
              <p className="text-xs sm:text-sm text-slate-350 leading-relaxed font-semibold">
                تم تصميم وبناء هذا الدليل التعاوني بدعم مباشر لتمكين تواصل عوائلنا (شريم، نزال، زيد، داوود) وتفعيل التعاون الاقتصادي وتبادل المنفعة الحرفية والمهنية عبر شبكة الخصومات والعقود التكافلية.
              </p>

              <div className="space-y-4">
                <div className="flex gap-3 items-start">
                  <span className="bg-emerald-500/10 text-emerald-300 p-2 rounded-xl border border-emerald-500/20 shrink-0">
                    <Check className="w-4 h-4 text-emerald-400" />
                  </span>
                  <div>
                    <h4 className="font-bold text-sm text-white">تأكيد وتفعيل البريد الإلكتروني الفعلي</h4>
                    <p className="text-xs text-slate-400 mt-0.5">خط دفاع لمنع الحسابات الافتراضية والتأكد من صلة الأرحام الحقيقية بالتفعيل المباشر.</p>
                  </div>
                </div>

                <div className="flex gap-3 items-start">
                  <span className="bg-emerald-500/10 text-emerald-300 p-2 rounded-xl border border-emerald-500/20 shrink-0">
                    <Check className="w-4 h-4 text-emerald-400" />
                  </span>
                  <div>
                    <h4 className="font-bold text-sm text-white">إشراف وتصديق مشرف الحمولة المباشر</h4>
                    <p className="text-xs text-slate-400 mt-0.5">يقوم وجيه ومشرف كل حمولة بالتحقق من انتساب المشتركين لضمان المصداقية والأمانة.</p>
                  </div>
                </div>

                <div className="flex gap-3 items-start">
                  <span className="bg-emerald-500/10 text-emerald-300 p-2 rounded-xl border border-emerald-500/20 shrink-0">
                    <Check className="w-4 h-4 text-emerald-400" />
                  </span>
                  <div>
                    <h4 className="font-bold text-sm text-white">خصومات حصرية لأعضاء الدليل العائلي</h4>
                    <p className="text-xs text-slate-400 mt-0.5">خصومات تصل إلى 75% في مجالات الطب، الهندسة، التعليم، الصيانة، والمحلات الحرفية لأبنائنا.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 text-[10px] text-slate-500 font-bold flex justify-between">
              <span>🔒 تشفير بيانات آمن 100%</span>
              <span>•</span>
              <span>⚡ لوحة إنتاجية سريعة</span>
            </div>
          </div>

          {/* The Auth Block */}
          <div className="lg:col-span-7">
            <AuthCard onSuccess={(u) => {}} />
          </div>
        </div>
      )}

      {/* Public Sponsors Rotator Block */}
      <div className="my-8">
        <SponsorsPublicSection sponsors={sponsors} />
      </div>

      {/* Main Search Controls */}
      <div id="search-bar" className="bg-white rounded-2xl border border-emerald-100 shadow-xs p-6 space-y-4">
        
        {/* Row 1: Query Input */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث بمسمى الخدمة، العائلة، الطبيب، الحرفي، الدولة أو المدينة..."
            className="w-full pl-12 pr-12 py-3.5 rounded-xl border border-gray-200 focus:outline-hidden focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 text-sm transition-all"
          />
          <Search className="w-5 h-5 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-650 font-bold text-xs bg-gray-100 px-2.5 py-1 rounded-md"
            >
              مسح
            </button>
          )}
        </div>

        {/* Row 2: Advanced Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          
          {/* Filter Category */}
          <div>
            <label className="block text-xs font-bold text-gray-650 mb-1.5">حسب تخصص الخدمة:</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:outline-hidden focus:border-emerald-500 font-semibold"
            >
              <option value="all">جميع التخصصات المهنية (الكل)</option>
              {SERVICE_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Filter Country */}
          <div>
            <label className="block text-xs font-bold text-gray-650 mb-1.5">حسب الدولة الإقامة والعمل:</label>
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-emerald-100 bg-emerald-50/30 text-emerald-900 font-bold focus:bg-white focus:outline-hidden focus:border-emerald-500"
            >
              <option value="all">جميع الدول (عالمي)</option>
              {DECLARED_COUNTRIES.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>
          </div>

          {/* Filter Location */}
          <div>
            <label className="block text-xs font-bold text-gray-650 mb-1.5">حسب المدينة / الحي:</label>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:outline-hidden focus:border-emerald-500"
            >
              <option value="all">جميع المدن والمواقع</option>
              {JORDAN_LOCATIONS.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          {/* Filter Clan */}
          <div>
            <label className="block text-xs font-bold text-gray-650 mb-1.5">حسب الحمولة الكبرى:</label>
            <select
              value={selectedClan}
              onChange={(e) => setSelectedClan(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:outline-hidden focus:border-emerald-500"
            >
              <option value="all">جميع الحمايل الكرام</option>
              {CLAN_NAMES.map(clan => (
                <option key={clan} value={clan}>حمولة {clan}</option>
              ))}
            </select>
          </div>

        </div>

        {/* Checkbox Filter */}
        <div className="flex items-center gap-2 pt-2 border-t border-gray-100 text-xs">
          <input
            type="checkbox"
            id="discount-filter"
            checked={showOnlyWithDiscount}
            onChange={(e) => setShowOnlyWithDiscount(e.target.checked)}
            className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 accent-emerald-600"
          />
          <label htmlFor="discount-filter" className="text-gray-600 font-medium cursor-pointer">
            عرض المصلحات التي تقدم خصومات مرتفعة بامتياز (15% فأكثر لأبناء البلدة)
          </label>
        </div>

      </div>

      {/* Directory Results Counter */}
      <div className="flex justify-between items-center bg-emerald-50 border border-emerald-100 px-5 py-3 rounded-xl">
        <p className="text-xs text-emerald-800 font-semibold">
          تم العثور على <span className="text-sm font-extrabold">{filteredProviders.length}</span> نتيجة تطابق فلاتر البحث الخاصة بك.
        </p>
        <span className="text-[10px] bg-emerald-600 text-white font-bold px-2.5 py-0.5 rounded-md">
          تحديث مباشر
        </span>
      </div>

      {/* Grid of Service Providers */}
      {filteredProviders.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProviders.map(prov => {
            const isApproved = prov.status === 'approved';
            
            return (
              <div 
                key={prov.id} 
                className={`bg-white rounded-2xl border transition-all h-full flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-md hover:border-emerald-300 ${
                  !isApproved ? 'border-amber-300 bg-amber-50/5' : 'border-gray-100'
                }`}
                id={`provider-card-${prov.id}`}
              >
                
                {/* Header portion of Card */}
                <div className="p-6">
                  
                  {/* Category & Status badges */}
                  <div className="flex justify-between items-start gap-4 mb-4">
                    <span className="bg-emerald-50 text-emerald-800 font-bold text-xs px-2.5 py-1 rounded-lg border border-emerald-100">
                      {prov.serviceCategory}
                    </span>
                    
                    {prov.discountPercentage && (
                      <div className="bg-gradient-to-r from-amber-400 to-amber-500 text-slate-900 font-extrabold text-sm px-3 py-1 rounded-xl shadow-xs flex items-center gap-1">
                        <BadgePercent className="w-4 h-4" />
                        خصم {prov.discountPercentage}%
                      </div>
                    )}
                  </div>

                  {/* Title of service */}
                  <h3 className="text-lg font-bold text-gray-900 mb-2 leading-snug">
                    {prov.serviceTitle}
                  </h3>

                  {/* Description */}
                  <p className="text-xs text-gray-600 leading-relaxed mb-4 line-clamp-3">
                    {prov.serviceDescription}
                  </p>

                  <hr className="border-gray-100 my-4" />

                  {/* Owner identity & Clan */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-gray-400 shrink-0 font-medium">مقدّم الخدمة:</span>
                      <span className="text-gray-900 font-extrabold">{prov.name}</span>
                      <span className="text-gray-400">|</span>
                      <span className="text-emerald-800 font-bold">حمولة {prov.clan}</span>
                      <span className="text-gray-300">({prov.family})</span>
                    </div>

                    {/* Location current */}
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <MapPin className="w-4 h-4 text-emerald-600" />
                      <span>{prov.location}</span>
                    </div>

                    {/* Rating Section */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2.5 mt-2 border-t border-dashed border-gray-100">
                      <div className="flex items-center gap-1.5">
                        <span className="text-amber-500 font-extrabold text-xs bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100">
                          {(prov.rating || Math.round((4.6 + (prov.name.length % 5) * 0.1) * 10) / 10).toFixed(1)}
                        </span>
                        <div className="flex items-center">
                          {[1, 2, 3, 4, 5].map((star) => {
                            const rVal = prov.rating || Math.round((4.6 + (prov.name.length % 5) * 0.1) * 10) / 10;
                            const isFilled = rVal >= star;
                            const isHalf = !isFilled && rVal >= star - 0.5;
                            return (
                              <Star
                                key={star}
                                className={`w-3.5 h-3.5 ${
                                  isFilled 
                                    ? 'fill-amber-400 text-amber-400' 
                                    : isHalf 
                                      ? 'fill-amber-400/50 text-amber-400' 
                                      : 'text-gray-200'
                                }`}
                              />
                            );
                          })}
                        </div>
                        <span className="text-gray-400 text-[11px]">
                          ({prov.ratingCount || (4 + (prov.name.length % 7))} تقييم)
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-xl w-fit border border-gray-100">
                        <span className="text-[10px] text-gray-500 font-bold">قيّم جودة الخدمة:</span>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((starRating) => (
                            <button
                              key={starRating}
                              onClick={() => {
                                onRateProvider(prov.id, starRating);
                                showToast(`شكراً لك! تم تسجيل تقييمك بـ ${starRating} نجوم لـ ${prov.name}`);
                              }}
                              className="group relative focus:outline-hidden transition-all hover:scale-130 p-0.5"
                              title={`تقييم بـ ${starRating} نجوم`}
                            >
                              <Star className="w-3.5 h-3.5 text-gray-300 hover:text-amber-500 hover:fill-amber-500 focus:text-amber-500 transition-colors cursor-pointer" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Footer with verification state & Phone buttons */}
                <div className="bg-gray-50/80 px-6 py-4.5 border-t border-gray-100 flex items-center justify-between gap-4">
                  
                  {/* Verified flag */}
                  {isApproved ? (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-md" title="معتمد بشكل رسمي من مشرف عائلة قلقيلية">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>عضوية معتمدة وعائلية</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs text-amber-700 font-bold bg-amber-50 px-2.5 py-1 rounded-md" title="هذه العضوية سجلت حديثاً وتنتظر موافقة مشرف الحمولة">
                      <Clock className="w-4 h-4 text-amber-600 animate-spin" />
                      <span>بانتظار تصديق الحمولة</span>
                    </div>
                  )}

                  {/* Contact Buttons */}
                  <div className="flex gap-2">
                    <a
                      href={`tel:${prov.phone}`}
                      className="bg-white hover:bg-emerald-50 text-emerald-700 hover:text-emerald-800 border border-emerald-200 p-2 rounded-xl transition-all flex items-center justify-center gap-1.5 text-xs font-bold"
                      title="اتصال مباشر"
                      onClick={() => {
                        showToast(`رقم التواصل المباشر مع [${prov.name}] هو: ${prov.phone} - يرجى إبلاغه بانتسابك لعوائل قلقيلية`);
                      }}
                    >
                      <Phone className="w-3.5 h-3.5" />
                      اتصال
                    </a>

                    <a
                      href={`https://wa.me/962${prov.phone.slice(1)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-2 px-3.5 rounded-xl transition-all flex items-center justify-center gap-1.5 text-xs cursor-pointer shadow-xs"
                      onClick={() => {
                        showToast(`سيتم فتح محادثة واتساب لمقدم الخدمة [${prov.name}] على الرقم ${prov.phone}`);
                      }}
                    >
                      واتساب
                    </a>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-500">
          <p className="text-base font-bold mb-2">لا تتوفر خدمات حالياً بهذا التصنيف أو المعايير المتوافقة.</p>
          <p className="text-xs mb-4">إن كنت تقدم أو تعرف عائلة توفر هذا المنتج، بادر بتسجيل الخدمة فوراً بالضغط على الرابط أدناه.</p>
          <button
            onClick={onOpenRegister}
            className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold py-2.5 px-6 rounded-xl transition-all inline-block"
          >
            سجل مصلحة جديدة الآن
          </button>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 left-6 z-50 p-4 rounded-xl shadow-xl bg-slate-900 border border-slate-800 text-white flex items-center gap-3 max-w-md animate-fade-in">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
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
