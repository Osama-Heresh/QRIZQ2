/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sponsor, SponsorTier } from '../types';
import { 
  Award, 
  Plus, 
  Trash2, 
  Edit, 
  Check, 
  Link as LinkIcon, 
  Image as ImageIcon, 
  ExternalLink,
  Calendar,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  Info
} from 'lucide-react';

interface SponsorManagerProps {
  sponsors: Sponsor[];
  onSaveSponsor: (sponsor: Sponsor) => void;
  onDeleteSponsor: (sponsorId: string) => void;
}

export default function SponsorManager({
  sponsors,
  onSaveSponsor,
  onDeleteSponsor
}: SponsorManagerProps) {
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingSponsor, setEditingSponsor] = useState<Sponsor | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [tier, setTier] = useState<SponsorTier>('diamond');
  const [logoUrl, setLogoUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('2026-12-31');

  // Interactive Brand Logotype Presets (to make it simple for the user to pick handsome placeholder logos immediately)
  const LOGO_PRESETS = [
    { name: 'عقارات وإنشاءات', url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=120&h=120&q=80' },
    { name: 'مجموعة الصايغ', url: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=120&h=120&q=80' },
    { name: 'مجمعات طبية', url: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=120&h=120&q=80' },
    { name: 'سوبرماركت وغذاء', url: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=120&h=120&q=80' },
    { name: 'حلويات ومخابز', url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=120&h=120&q=80' },
    { name: 'سيارات ونقل', url: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=120&h=120&q=80' },
  ];

  const resetForm = () => {
    setName('');
    setTier('diamond');
    setLogoUrl('');
    setWebsiteUrl('');
    setStatus('active');
    setStartDate(new Date().toISOString().split('T')[0]);
    setEndDate('2026-12-31');
    setIsAddingNew(false);
    setEditingSponsor(null);
  };

  const handleStartEdit = (s: Sponsor) => {
    setEditingSponsor(s);
    setName(s.name);
    setTier(s.tier);
    setLogoUrl(s.logoUrl);
    setWebsiteUrl(s.websiteUrl);
    setStatus(s.status);
    setStartDate(s.startDate);
    setEndDate(s.endDate);
    setIsAddingNew(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !websiteUrl) {
      alert('الرجاء إدخال اسم الراعي ورابط الموقع الإلكتروني.');
      return;
    }

    const finalLogo = logoUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=120&h=120&q=80';

    const sponsorData: Sponsor = {
      id: editingSponsor ? editingSponsor.id : `spons_${Date.now()}`,
      name,
      tier,
      logoUrl: finalLogo,
      websiteUrl,
      status,
      startDate,
      endDate,
      totalViews: editingSponsor ? (editingSponsor.totalViews || 0) : 0,
      totalClicks: editingSponsor ? (editingSponsor.totalClicks || 0) : 0
    };

    onSaveSponsor(sponsorData);
    resetForm();
  };

  const getTierBadge = (t: SponsorTier) => {
    switch (t) {
      case 'diamond':
        return <span className="bg-cyan-50 text-cyan-800 border border-cyan-200 text-[10px] font-black px-2.5 py-0.5 rounded-full">💎 راعي ماسي (100% دائماً)</span>;
      case 'platinum':
        return <span className="bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-black px-2.5 py-0.5 rounded-full">⭐ راعي بلاتيني (80% عرض)</span>;
      case 'gold':
        return <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-black px-2.5 py-0.5 rounded-full">🏆 راعي ذهبي (50% مناوبة)</span>;
      case 'silver':
        return <span className="bg-slate-100 text-slate-800 border border-gray-250 text-[10px] font-black px-2.5 py-0.5 rounded-full">🥈 راعي فضي (33% مناوبة)</span>;
      case 'bronze':
        return <span className="bg-orange-50 text-amber-800 border border-amber-200 text-[10px] font-black px-2.5 py-0.5 rounded-full">🥉 راعي برونزي (15% عرض)</span>;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-6 text-right" dir="rtl">
      
      {/* Box Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-4">
        <div>
          <h3 className="font-extrabold text-sm text-gray-950 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            لوحة الإشراف على رعاة وداعمي المنصة (بوابة التمويل المعمّم)
          </h3>
          <p className="text-[11px] text-gray-500 mt-1 font-medium">
            تكامل تكنولوجي لإشراك المقتدرين وأصحاب الأعمال برعايات تضمن استدامة المنصة وتكافل شباب قلقيلية.
          </p>
        </div>
        
        {!isAddingNew && !editingSponsor && (
          <button
            onClick={() => setIsAddingNew(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer transition-all"
            id="add-sponsor-btn"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة شريك راعي جديد</span>
          </button>
        )}
      </div>

      {/* Advisory Guidelines/Best Practices section */}
      <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 text-emerald-900 text-xs leading-relaxed space-y-2">
        <h4 className="font-bold flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          💡 دليل الممارسات الفضلى لإدارة الرعاية وتجربة المناوبة:
        </h4>
        <ul className="list-disc list-inside space-y-1 text-gray-650 text-[11px] font-semibold">
          <li>
            <strong className="text-emerald-950">التوزيع العادل (Weighted Rotation):</strong> بدلاً من حجب الرعاة يدوياً، يعتمد نظامنا التناوب الآلي المبني على الأوزان الرياضية. الراعي الماسي دائماً في الصدارة بظهور متواصل، بينما يحصل البلاتيني والذهبي والفضي والبرونزي على حصص متدرجة عند تحمّيل الصفحة.
          </li>
          <li>
            <strong className="text-emerald-950">النزاهة والتواصل:</strong> تأكد من وضع رابط صفحة ويب حقيقي وواضح للشركة (كموقع أو صفحة فيسبوك) لسهولة وصول الأعضاء للجهة المانحة.
          </li>
          <li>
            <strong className="text-emerald-950">مستويات الدعم المستهدفة:</strong> ننصح بتقديم حزمة الرعاية الماسية لكبار الوجهاء وأصحاب الشركات الوطنية، وبقية الرعايات لأصحاب المشاريع المتوسطة والصغيرة.
          </li>
        </ul>
      </div>

      {/* Sponsor Form (Addition / Editing) */}
      {(isAddingNew || editingSponsor) && (
        <form onSubmit={handleFormSubmit} className="bg-gray-50/80 border border-gray-150 p-5 rounded-xl space-y-4">
          <div className="border-b border-gray-200 pb-2 mb-3 flex justify-between items-center">
            <h4 className="text-xs font-extrabold text-gray-900">
              {editingSponsor ? `تعديل بيانات الراعي: [ ${name} ]` : 'تسجيل شريك راعي جديد'}
            </h4>
            <span className="text-[10px] bg-amber-50 text-amber-800 font-extrabold px-2 py-0.5 rounded border border-amber-200">صلاحية إدارية حصراً</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Sponsor Name */}
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-gray-700">اسم الراعي / الشركة الداعمة *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: شركة الصايغ، حلويات قلقيلية الفاخرة..."
                className="w-full text-xs px-3 py-2 border border-gray-200 rounded-xl bg-white"
              />
            </div>

            {/* Select Tier */}
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-gray-700">رتبة الرعاية الممنوحة والظهور *</label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as SponsorTier)}
                className="w-full text-xs px-3 py-2 border border-gray-200 rounded-xl bg-white font-bold text-gray-800"
              >
                <option value="diamond">💎 الراعي الماسي - ظهور دائم ومساحة ممتازة (100% ظهور)</option>
                <option value="platinum">⭐ الراعي البلاتيني - ظهور مكثف وعريض (80% ظهور)</option>
                <option value="gold">🏆 الراعي الذهبي - ظهور متناوب (50% من الزيارات)</option>
                <option value="silver">🥈 الراعي الفضي - ظهور وسيط (33% من الزيارات)</option>
                <option value="bronze">🥉 الراعي البرونزي - مساحة مخفضة مناوبة (15% من الزيارات)</option>
              </select>
            </div>

            {/* Logo Image URL */}
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-gray-700">عنوان صورة الشعار (اللوغو) *</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  required
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="ضع رابط صورة من الإنترنت للشعار..."
                  className="w-full text-xs px-3 py-2 border border-gray-200 rounded-xl bg-white font-mono"
                />
                <span className="p-2.5 bg-gray-200 text-gray-600 rounded-lg flex items-center justify-center shrink-0">
                  <ImageIcon className="w-4 h-4" />
                </span>
              </div>
              
              {/* Preset selectors */}
              <div className="pt-2">
                <p className="text-[10px] text-gray-450 font-bold mb-1">أو اختر من شعاراتنا الجاهزة السريعة للتجربة:</p>
                <div className="flex flex-wrap gap-1">
                  {LOGO_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => setLogoUrl(preset.url)}
                      className="text-[9px] bg-white hover:bg-emerald-50 hover:text-emerald-800 border border-gray-200 rounded-lg px-2 py-1 font-bold cursor-pointer transition-all"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Website Link */}
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-gray-700">رابط الموقع الإلكتروني والمقصد *</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  required
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full text-xs px-3 py-2 border border-gray-200 rounded-xl bg-white font-mono"
                />
                <span className="p-2.5 bg-gray-200 text-gray-600 rounded-lg flex items-center justify-center shrink-0">
                  <LinkIcon className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* Campaign Timing */}
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-gray-700">تاريخ بدء سريان الرعاية</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-gray-200 rounded-xl bg-white font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-gray-700">تاريخ انتهاء الرعاية</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-gray-200 rounded-xl bg-white font-semibold"
              />
            </div>

            {/* Sponsor Status toggle */}
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-gray-700">حالة الحملة الترويجية</label>
              <div className="flex items-center gap-3 mt-1.5">
                <button
                  type="button"
                  onClick={() => setStatus(status === 'active' ? 'inactive' : 'active')}
                  className="text-emerald-700 hover:text-emerald-800 flex items-center gap-1.5 font-bold text-xs cursor-pointer"
                >
                  {status === 'active' ? (
                    <>
                      <ToggleRight className="w-7 h-7 text-emerald-600" />
                      <span className="text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">حملة فعالة وظاهرة</span>
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="w-7 h-7 text-gray-400" />
                      <span className="text-gray-550 bg-gray-100 px-2 py-0.5 rounded">حملة مجمدة (مخفية)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-gray-150 pt-4 mt-2">
            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-150 hover:bg-gray-200 text-gray-750 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors"
            >
              إلغاء وتراجع
            </button>
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
            >
              <Check className="w-4 h-4" />
              <span>{editingSponsor ? 'حفظ التعديلات' : 'إدراج الحملة الإعلانية'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Sponsors Directory Table */}
      <div className="border border-gray-100 rounded-xl overflow-hidden">
        <div className="bg-gray-50/50 p-4 border-b border-gray-100 font-bold text-xs text-gray-800">
          💼 تفاصيل الرعاة الحاليين وإجماليات التفاعل المباشرة:
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="bg-gray-100/50 border-b border-gray-150 text-gray-500 font-bold">
                <th className="p-3">صورة وشعار الراعي</th>
                <th className="p-3">اسم الراعي والوجهة</th>
                <th className="p-3">الرتبة المعمدة</th>
                <th className="p-3">التوقيت والتاريخ</th>
                <th className="p-3">حسابات التفاعل</th>
                <th className="p-3">الحالة الوطنية</th>
                <th className="p-3 text-center">التحكم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 font-medium">
              {sponsors.length > 0 ? (
                sponsors.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50/40 transition-colors">
                    
                    {/* Logo */}
                    <td className="p-3">
                      <img 
                        src={s.logoUrl} 
                        alt={s.name} 
                        className="w-11 h-11 object-cover rounded-xl border border-gray-100 bg-white" 
                        referrerPolicy="no-referrer"
                      />
                    </td>

                    {/* Name and destination */}
                    <td className="p-3 text-right">
                      <div className="font-extrabold text-gray-900 text-xs">{s.name}</div>
                      <a 
                        href={s.websiteUrl} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-[10px] text-emerald-800 hover:underline flex items-center gap-1 mt-0.5 font-mono"
                      >
                        <ExternalLink className="w-3 h-3 text-emerald-600" />
                        {s.websiteUrl}
                      </a>
                    </td>

                    {/* Tier */}
                    <td className="p-3">
                      {getTierBadge(s.tier)}
                    </td>

                    {/* Timeline */}
                    <td className="p-3 font-semibold text-[10px] text-gray-450">
                      <div className="flex items-center gap-1 text-gray-800 font-bold">
                        <Calendar className="w-3.5 h-3.5 text-gray-450" />
                        <span>من: {s.startDate}</span>
                      </div>
                      <div className="mt-0.5 text-[9px] text-gray-505">إلى: {s.endDate}</div>
                    </td>

                    {/* Interaction statistics */}
                    <td className="p-3 text-[11px] font-bold">
                      <div className="text-blue-700">👀 {s.totalViews || 0} مشاهدة</div>
                      <div className="text-emerald-700 mt-0.5">🖱️ {s.totalClicks || 0} نقرة للرابط</div>
                    </td>

                    {/* Status */}
                    <td className="p-3">
                      {s.status === 'active' ? (
                        <span className="bg-emerald-100 text-emerald-850 font-bold text-[9px] px-2 py-0.5 rounded border border-emerald-200">نشط ومعلن</span>
                      ) : (
                        <span className="bg-gray-150 text-gray-650 font-bold text-[9px] px-2 py-0.5 rounded border border-gray-200">مجمد مؤقتاً</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleStartEdit(s)}
                          className="p-1.5 text-blue-700 hover:text-blue-800 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer border border-blue-105"
                          title="تعديل الحملة"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`هل تريد بالتأكيد إلغاء رعاية [${s.name}] وحذف الإعلان بالكامل؟`)) {
                              onDeleteSponsor(s.id);
                            }
                          }}
                          className="p-1.5 text-red-650 hover:text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition-colors cursor-pointer border border-red-105"
                          title="حذف الحملة"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400">
                    لا يوجد أي شركاء ترويجيين أو رعاة مدرجين حالياً.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
