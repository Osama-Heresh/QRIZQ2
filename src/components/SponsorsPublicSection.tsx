/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sponsor, SponsorTier } from '../types';
import { Award, ExternalLink, HelpCircle, Heart, RefreshCw, Sparkles, Building } from 'lucide-react';
import { incrementSponsorMetric } from '../dbService';

interface SponsorsPublicSectionProps {
  sponsors: Sponsor[];
}

export default function SponsorsPublicSection({ sponsors }: SponsorsPublicSectionProps) {
  const [visibleSponsors, setVisibleSponsors] = useState<Sponsor[]>([]);
  const [rotationKey, setRotationKey] = useState(0); // For manual or custom reshuffle/reload
  const trackedSponsorViews = React.useRef<Set<string>>(new Set());

  // Filter and compute rotation probabilities
  useEffect(() => {
    const activeList = sponsors.filter(s => s.status === 'active');
    
    // We compute visibility for each active sponsor based on its tier probability weights:
    const filtered = activeList.filter(s => {
      const rand = Math.random();
      switch (s.tier) {
        case 'diamond':
          return true; // Always 100% visible
        case 'platinum':
          return rand < 0.80; // 80% visible
        case 'gold':
          return rand < 0.50; // 50% visible (simulates month on / month off)
        case 'silver':
          return rand < 0.33; // 33% visible
        case 'bronze':
          return rand < 0.18; // 18% visible
        default:
          return true;
      }
    });

    setVisibleSponsors(filtered);

    // Track dynamic views/impressions on Firestore silently (only once per session per sponsor)
    filtered.forEach(s => {
      if (!trackedSponsorViews.current.has(s.id)) {
        trackedSponsorViews.current.add(s.id);
        incrementSponsorMetric(s.id, 'totalViews');
      }
    });

  }, [sponsors, rotationKey]);

  const handleSponsorClick = (sponsorId: string) => {
    // Record click silently in Firestore
    incrementSponsorMetric(sponsorId, 'totalClicks');
  };

  const getTierVisuals = (t: SponsorTier) => {
    switch (t) {
      case 'diamond':
        return {
          badge: 'الراعي الماسي 💎',
          badgeClass: 'bg-cyan-500/10 text-cyan-600 border border-cyan-400/25',
          cardClass: 'border-2 border-cyan-400 bg-gradient-to-br from-cyan-50/15 to-white shadow-md ring-2 ring-cyan-400/10 scale-[1.02]',
          label: 'رعاية ماسية مستمرة دائماً في الصدارة بدعم مستدام'
        };
      case 'platinum':
        return {
          badge: 'الراعي البلاتيني 🌟',
          badgeClass: 'bg-indigo-500/10 text-indigo-600 border border-indigo-400/20',
          cardClass: 'border border-indigo-300 bg-white hover:border-indigo-400 shadow-sm',
          label: 'رعاية بلاتينية دورية متكررة تدعم ديمومة المنصة'
        };
      case 'gold':
        return {
          badge: 'الراعي الذهبي 🏆',
          badgeClass: 'bg-amber-500/10 text-amber-700 border border-amber-400/20',
          cardClass: 'border border-amber-200 bg-white hover:border-amber-400 shadow-sm',
          label: 'رعاية ذهبية مناوبة (تظهر بنسبة 50% من الزيارات لتوفير النفقات)'
        };
      case 'silver':
        return {
          badge: 'الراعي الفضي 🥈',
          badgeClass: 'bg-slate-500/10 text-slate-700 border border-slate-300/20',
          cardClass: 'border border-slate-200 bg-white/95 hover:border-slate-300 shadow-sm',
          label: 'رعاية فضية مناوبة (تظهر بنسبة 33% من الزيارات بالدير)'
        };
      case 'bronze':
        return {
          badge: 'الراعي البرونزي 🥉',
          badgeClass: 'bg-orange-500/10 text-amber-800 border border-orange-400/15',
          cardClass: 'border border-orange-200 bg-white/90 hover:border-orange-300 shadow-sm',
          label: 'رعاية برونزية مناوبة مخفضة (تظهر بنسبة 18% من الزيارات)'
        };
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-emerald-100 shadow-xxs p-6 space-y-6 text-right" dir="rtl" id="sponsors-public">
      
      {/* Container Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-4">
        <div className="space-y-1">
          <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
            <Award className="w-5 h-5 text-amber-500" />
            شركاء استدامة منصة تآخي قلقيلية (رعاة التكافل الاجتماعي والوطني)
          </h3>
          <p className="text-[11px] text-gray-500 font-medium">
            تساهم هذه الدواوين والشركات بدعم مالي دوري يغطي مصاريف وسيرفرات البوابة لخدمة أبناء عائلاتنا بالأردن مجاناً.
          </p>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between">
          <button
            onClick={() => setRotationKey(prev => prev + 1)}
            className="flex items-center gap-1 bg-gray-50 hover:bg-gray-100 border border-gray-200 px-3 py-1.5 rounded-xl text-[10px] font-bold text-gray-700 cursor-pointer transition-all shadow-sm"
            title="تحديث قائمة التناوب (رؤية رعاة آخرين)"
          >
            <RefreshCw className="w-3.5 h-3.5 text-gray-500 shrink-0" />
            <span>تحديث التناوب الآلي 🔄</span>
          </button>
        </div>
      </div>

      {/* Grid of Sponsors */}
      {visibleSponsors.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleSponsors.map((s) => {
            const visual = getTierVisuals(s.tier);
            return (
              <a
                href={s.websiteUrl}
                target="_blank"
                rel="noreferrer"
                key={s.id}
                onClick={() => handleSponsorClick(s.id)}
                className={`p-4 rounded-2xl flex items-start gap-4 transition-all hover:shadow-xs group hover:-translate-y-0.5 ${visual.cardClass}`}
                title={visual.label}
              >
                {/* Logo space */}
                <div className="relative shrink-0">
                  <img
                    src={s.logoUrl}
                    alt={s.name}
                    className="w-16 h-16 object-cover rounded-xl border border-gray-200 bg-white bg-clip-border"
                    referrerPolicy="no-referrer"
                  />
                  {s.tier === 'diamond' && (
                    <span className="absolute -top-1 -right-1 bg-cyan-400 p-0.5 rounded-full text-white ring-2 ring-white">
                      <Sparkles className="w-2.5 h-2.5 text-white" />
                    </span>
                  )}
                </div>

                {/* Details layout */}
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`text-[9px] font-black px-2 py-0.2 rounded-full ${visual.badgeClass}`}>
                      {visual.badge}
                    </span>
                  </div>
                  
                  <h4 className="font-extrabold text-xs text-gray-900 group-hover:text-emerald-800 transition-colors leading-relaxed truncate">
                    {s.name}
                  </h4>
                  
                  <p className="text-[9px] text-gray-400 font-semibold flex items-center gap-1">
                    <span>اضغط لزيارة الموقع الرسمي للشركة المانحة</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-10 bg-gray-50 border border-dashed border-gray-200 rounded-xl text-xs text-gray-500">
          لا يظهر أي رعاة في هذا التناوب. اضغط على "تحديث التناوب الآلي" لرؤيتهم مجدداً.
        </div>
      )}

      {/* Support callout invite wrapper */}
      <div className="bg-gradient-to-r from-emerald-500/5 via-teal-500/5 to-transparent border border-emerald-500/10 rounded-xl p-4 flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
        <div className="space-y-1">
          <h4 className="font-bold text-emerald-950 flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-emerald-600 fill-emerald-600/20" />
            هل أنت صاحب ديوان، مضافة عريقة، أو شركة تجارية ترغب بدعمنا؟
          </h4>
          <p className="text-[11px] text-gray-500 font-medium">
            بصفتنا منصة عائلية مستقلة وغير ربحية، نعتمد كلياً على تبرعات ورعايات الشركاء لتأمين السيرفرات والتسويق والدعم التكافلي.
          </p>
        </div>

        <button
          onClick={() => {
            alert('أهلاً بك يا أصيل! الرجاء التقدم بمقترح دعم مالي عبر قسم "مكتب الشكاوى والمقترحات" بالضغط على الزر في أسفل الصفحة، وسيقوم الأستاذ أسامة محمد الهرش بالتواصل المباشر معك لتنسيق شعارك وتفعيله فوراً.');
          }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-4 py-2 rounded-lg cursor-pointer transition-colors shadow-xs shrink-0 text-[10px]"
          id="support-us-invite-btn"
        >
          🤝 انضم للرعاة الأفاضل وعزّز أثرك
        </button>
      </div>

    </div>
  );
}
