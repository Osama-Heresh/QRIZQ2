/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, ClanName } from '../types';
import { CLAN_NAMES, SERVICE_CATEGORIES, JORDAN_LOCATIONS, DECLARED_COUNTRIES } from '../data';
import { X, UserPlus, Heart, CheckCircle2, ShieldAlert } from 'lucide-react';

interface RegistrationModalProps {
  onClose: () => void;
  onSubmit: (newUser: User) => void;
}

export default function RegistrationModal({ onClose, onSubmit }: RegistrationModalProps) {
  const [role, setRole] = useState<'seeker' | 'provider'>('provider');
  const [name, setName] = useState('');
  const [clan, setClan] = useState<ClanName>('شريم');
  const [family, setFamily] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [country, setCountry] = useState('الأردن');
  
  // Provider-specific state
  const [serviceTitle, setServiceTitle] = useState('');
  const [serviceCategory, setServiceCategory] = useState(SERVICE_CATEGORIES[0]);
  const [serviceDescription, setServiceDescription] = useState('');
  const [discountPercentage, setDiscountPercentage] = useState<number>(15);

  const [isSuccess, setIsSuccess] = useState(false);
  const [assignedSupervisor, setAssignedSupervisor] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!name.trim() || !family.trim() || !phone.trim() || !email.trim()) {
      setErrorMessage('يرجى ملء كافة الحقول الأساسية المطلوبة.');
      return;
    }

    if (role === 'provider' && (!serviceTitle.trim() || !serviceDescription.trim())) {
      setErrorMessage('يرجى كتابة تفاصيل الخدمة أو المنتج الذي ترغب بتقديمه.');
      return;
    }

    // Determine supervisor name for feedback
    let supervisor = '';
    if (clan === 'شريم') supervisor = 'الحاج أبو سليم شريم';
    else if (clan === 'نزال') supervisor = 'المختار أبو الوليد نزال';
    else if (clan === 'داوود') supervisor = 'الشيخ أحمد عبد الرحيم داوود';
    else if (clan === 'زيد') supervisor = 'المهندس رياض زيد';
    setAssignedSupervisor(supervisor);

    const userObj: User = {
      id: 'usr_' + Date.now().toString(),
      name,
      role,
      clan,
      family,
      phone,
      email,
      location,
      country,
      status: 'pending', // Starts pending! Requires clan supervisor approval
      createdAt: new Date().toISOString().split('T')[0],
      ...(role === 'provider' ? {
        serviceTitle,
        serviceCategory,
        serviceDescription,
        discountPercentage
      } : {})
    };

    onSubmit(userObj);
    setIsSuccess(true);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2.5xl overflow-hidden text-right leading-relaxed border border-emerald-50 max-h-[92vh] flex flex-col animate-fade-in">
        
        {/* Header */}
        <div className="bg-emerald-600 px-6 py-4 text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2 rounded-lg">
              <UserPlus className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold">تسجيل عضوية جديدة في تآخي قلقيلية</h2>
              <p className="text-xs text-emerald-100 font-medium">خطوة واحدة نحو تفعيل التعاون المجتمعي</p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-colors cursor-pointer"
            id="register-close-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {isSuccess ? (
            <div className="text-center py-8 px-4 flex flex-col items-center gap-4">
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mb-2 animate-bounce">
                <CheckCircle2 className="w-14 h-14" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">تم إرسال طلب تفعيل العضوية في دليل التآخي بنجاح!</h3>
              <p className="text-gray-600 max-w-md mx-auto text-sm">
                مرحباً بك يا ابن العم والقرابة. نظراً لخصوصية هذا الدليل العائلي ولضمان المصداقية وصيانة الحقوق، تُعرض طلبات التسجيل على مشرف الحمولة المؤتمن للتحقق والقبول.
              </p>
              
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 w-full text-right my-4 flex items-start gap-3">
                <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-amber-800">المُشرف المسؤول عن طلبك حالياً:</h4>
                  <p className="text-sm font-bold text-gray-800 mt-1">{assignedSupervisor} (مشرف حمولة {clan})</p>
                  <p className="text-xs text-gray-500 mt-1">سيقوم بالتأكد من انتساب عائلة ({family}) للعموم والرد بالموافقة لتبدأ فوراً باستخدام الدليل ونشر الوظائف.</p>
                </div>
              </div>

              <div className="text-xs text-gray-400 font-medium bg-gray-50 px-3 py-2 rounded-lg">
                * يمكنك التنقل فورياً لمحاكاة دور المشرف عبر <span className="font-bold text-emerald-600">لوحة محاكاة الهوية</span> أسفل اليسار لرؤية وقبول طلبك مباشرة!
              </div>

              <button
                onClick={onClose}
                className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-8 rounded-xl transition-all cursor-pointer shadow-md"
              >
                حسناً، فهمت
              </button>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-4">
              {errorMessage && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-red-600" />
                  <span>{errorMessage}</span>
                </div>
              )}
              
              {/* Type Switcher */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-2">نوع العضوية المطلوبة بالدليل:</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('provider')}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      role === 'provider'
                        ? 'border-emerald-500 bg-emerald-50/50 text-emerald-800 font-bold shadow-xs'
                        : 'border-gray-200 text-gray-500 hover:bg-gray-55'
                    }`}
                  >
                    💼 مقدم خدمة / منتج
                    <span className="block text-[10px] text-gray-400 font-normal mt-1">طبيب، مهندس، نجار، بقالة، مصنع، إلخ</span>
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setRole('seeker')}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      role === 'seeker'
                        ? 'border-emerald-500 bg-emerald-50/50 text-emerald-800 font-bold shadow-xs'
                        : 'border-gray-200 text-gray-500 hover:bg-gray-55'
                    }`}
                  >
                    🤝 طالب خدمة / منتج
                    <span className="block text-[10px] text-gray-400 font-normal mt-1">يبحث عن عروض وفرص وخلفيات الحمايل</span>
                  </button>
                </div>
              </div>

              {/* Grid 1: Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">الاسم رباعي الكريّم:</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثال: يوسف محمود عيسى شريم"
                    className="w-full text-sm px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-hidden focus:border-emerald-500 bg-gray-50 focus:bg-white transition-all text-right"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">اسم العائلة الفرعية / الفخذ:</label>
                  <input
                    type="text"
                    required
                    value={family}
                    onChange={(e) => setFamily(e.target.value)}
                    placeholder="مثال: صوان، عذبة، ملحم، الجبالي"
                    className="w-full text-sm px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-hidden focus:border-emerald-500 bg-gray-50 focus:bg-white transition-all text-right"
                  />
                </div>
              </div>

              {/* Grid 2: Clan, Country & Location */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">الحمولة الكبرى:</label>
                  <select
                    value={clan}
                    onChange={(e) => setClan(e.target.value as ClanName)}
                    className="w-full text-sm px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-hidden focus:border-emerald-500 bg-emerald-50/20 font-semibold"
                  >
                    {CLAN_NAMES.map(c => (
                      <option key={c} value={c}>حمولة {c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">الدولة الحالية:</label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full text-sm px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-hidden focus:border-emerald-500 bg-emerald-50/15 font-semibold"
                  >
                    {DECLARED_COUNTRIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">المدينة أو الحي:</label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="مثال: عمان، الزرقاء، حي نزال"
                    className="w-full text-sm px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-hidden focus:border-emerald-500 bg-gray-55 font-semibold text-right"
                  />
                </div>
              </div>

              {/* Grid 3: Contact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">رقم الهاتف للتواصل (خلوي/واتساب):</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="مثال: 079XXXXXXXX"
                    className="w-full text-sm px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-hidden focus:border-emerald-500 bg-gray-50 focus:bg-white transition-all text-left"
                    dir="ltr"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">البريد الإلكتروني:</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    className="w-full text-sm px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-hidden focus:border-emerald-500 bg-gray-50 focus:bg-white transition-all text-left"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* PROVIDER FIELDS SECTION */}
              {role === 'provider' && (
                <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 space-y-3 animate-slide-down">
                  <h4 className="text-xs font-bold text-emerald-800 mb-1 border-b border-emerald-100 pb-2">تفاصيل الصنعة والمهنة والخصم العائلي:</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">المسمى التجاري / المهني للعمل:</label>
                      <input
                        type="text"
                        required
                        value={serviceTitle}
                        onChange={(e) => setServiceTitle(e.target.value)}
                        placeholder="مثال: ورشة الجبالي للمطابخ الحديثة"
                        className="w-full text-xs px-3 py-2 rounded-lg border border-gray-200 focus:outline-hidden focus:border-emerald-500 bg-white"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">تصنيف المصلحة/المنتج:</label>
                      <select
                        value={serviceCategory}
                        onChange={(e) => setServiceCategory(e.target.value)}
                        className="w-full text-xs px-3 py-2 rounded-lg border border-gray-200 focus:outline-hidden focus:border-emerald-500 bg-white font-medium"
                      >
                        {SERVICE_CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 mb-1">تفاصيل الخدمة/المنتج والخصم لأبناء قلقيلية:</label>
                    <textarea
                      required
                      value={serviceDescription}
                      onChange={(e) => setServiceDescription(e.target.value)}
                      placeholder="اشرح طبيعة عملك بالتفصيل لنعرضها بشكل مميز بالدليل، مثال: توفير كافة أعمال النجارة وصيانة المطابخ الخشبية بدقة عالية..."
                      rows={3}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-gray-200 focus:outline-hidden focus:border-emerald-500 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-emerald-800 flex justify-between items-center mb-1">
                      <span>نسبة الخصم الخاصة لأبناء قلقيلية الحاملين للعضوية المعتمدة:</span>
                      <span className="text-emerald-700 font-extrabold text-sm bg-white border border-emerald-200 px-2.5 py-0.5 rounded-lg">%{discountPercentage} خصم</span>
                    </label>
                    <input
                      type="range"
                      min={5}
                      max={75}
                      step={5}
                      value={discountPercentage}
                      onChange={(e) => setDiscountPercentage(parseInt(e.target.value))}
                      className="w-full accent-emerald-600 h-1.5 bg-gray-200 rounded-lg cursor-pointer"
                    />
                    <span className="text-[10px] text-gray-500 block text-center mt-1">* تلتزم بتقديم هذا الخصم لأي زبون يتحقق من أصله القلقيلي عبر الدليل العائلي.</span>
                  </div>
                </div>
              )}

              {/* Terms and conditions info */}
              <div className="text-[11px] text-gray-500 bg-gray-50 p-3 rounded-xl leading-relaxed border border-gray-100">
                ✔️ أقر بأن كافة البيانات المدخلة صحيحة، وأتعهد بالأمانة والتعاون التام مع أبناء قلقيلية في الأردن وخارجها، كما أفهم أن حقي في الاستفادة من الدليل مرهون فقط بموافقة مشرف حَمولتي الشرعي.
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-all shadow-md shadow-emerald-100 flex items-center justify-center gap-2 cursor-pointer"
                  id="register-submit-btn"
                >
                  <Heart className="w-5 h-5 fill-white/10" />
                  تقديم طلب الاشتراك في الدليل العائلي
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-xl transition-all cursor-pointer"
                >
                  إلغاء
                </button>
              </div>

            </form>
          )}
        </div>

      </div>
    </div>
  );
}
