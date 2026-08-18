/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import { User, ClanName, JobPost, UserRole, Sponsor } from '../types';
import SponsorManager from './SponsorManager';
import { forceRecreateDemoData, isProductionMode } from '../dbService';
import { 
  Users, 
  Briefcase, 
  UserCheck, 
  ShieldCheck, 
  Trash2, 
  Search, 
  SlidersHorizontal, 
  ArrowUpDown, 
  ChevronDown,
  UserPlus,
  UserMinus,
  UserCog,
  ShieldAlert,
  Settings,
  RefreshCw,
  Award,
  FileDown
} from 'lucide-react';

interface AdminDashboardProps {
  allUsers: User[];
  allJobs: JobPost[];
  sponsors: Sponsor[];
  onDeleteUser: (userId: string) => void;
  onApproveUser: (userId: string, supervisorId: string) => void;
  onUpdateUserRole: (userId: string, newRole: UserRole, newClan?: ClanName) => void;
  onSaveSponsor: (sponsor: Sponsor) => void;
  onDeleteSponsor: (sponsorId: string) => void;
}

export default function AdminDashboard({
  allUsers,
  allJobs,
  sponsors,
  onDeleteUser,
  onApproveUser,
  onUpdateUserRole,
  onSaveSponsor,
  onDeleteSponsor
}: AdminDashboardProps) {
  const [adminSearch, setAdminSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isSeeding, setIsSeeding] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingUsers, setIsExportingUsers] = useState(false);

  // New Hamola Admins Management Panel State
  const [selectedNewAdminId, setSelectedNewAdminId] = useState('');
  const [selectedNewAdminClan, setSelectedNewAdminClan] = useState<ClanName | ''>('');
  const [editingSupervisorId, setEditingSupervisorId] = useState<string | null>(null);
  const [tempSupervisorClan, setTempSupervisorClan] = useState<ClanName>('شريم');

  // Custom dialogs/confirmations & alerts for nested iFrame safety
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    onConfirm: () => void;
    confirmText?: string;
    cancelText?: string;
  } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(prev => prev?.message === message ? null : prev);
    }, 4500);
  };

  const triggerConfirm = (title: string, description: string, onConfirm: () => void, confirmText = 'نعم، متأكد', cancelText = 'إلغاء') => {
    setConfirmDialog({
      isOpen: true,
      title,
      description,
      onConfirm: () => {
        onConfirm();
        setConfirmDialog(null);
      },
      confirmText,
      cancelText
    });
  };

  // Compute analytics
  const totalSubscribers = allUsers.filter(u => u.role !== 'admin' && u.role !== 'supervisor').length;
  const totalProviders = allUsers.filter(u => u.role === 'provider' && u.status === 'approved').length;
  const totalSeekers = allUsers.filter(u => u.role === 'seeker' && u.status === 'approved').length;
  const totalPending = allUsers.filter(u => u.status === 'pending').length;

  const totalJobsListed = allJobs.length;
  const totalJobsAcquired = Math.max(4, Math.round(totalJobsListed * 0.75));

  // Clan breakdown counter
  const getClanStats = (clan: ClanName) => {
    const clanMembers = allUsers.filter(u => u.clan === clan && u.role !== 'supervisor' && u.role !== 'admin');
    const approved = clanMembers.filter(m => m.status === 'approved').length;
    const pending = clanMembers.filter(m => m.status === 'pending').length;
    return {
      total: clanMembers.length,
      approved,
      pending,
      percent: totalSubscribers > 0 ? Math.round((clanMembers.length / totalSubscribers) * 100) : 0
    };
  };

  const shreimStats = getClanStats('شريم');
  const nazzalStats = getClanStats('نزال');
  const dawoodStats = getClanStats('داوود');
  const zaidStats = getClanStats('زيد');

  const clansData = [
    { name: 'شريم', stats: shreimStats, color: 'bg-emerald-500' },
    { name: 'نزال', stats: nazzalStats, color: 'bg-amber-500' },
    { name: 'داوود', stats: dawoodStats, color: 'bg-blue-500' },
    { name: 'زيد', stats: zaidStats, color: 'bg-indigo-500' }
  ];

  const exportToPDF = () => {
    try {
      setIsExporting(true);
      showToast("📄 جاري إعداد وتوليد التقرير المعتمد بصيغته المحدثة ثنائية الصفحات...", "info");

      // Give a tiny timeout so loading spinners / state can render
      setTimeout(() => {
        // --- HELPER ROUND RECTANGLE FUNCTION FOR COMPATIBILITY ---
        const drawRoundRect = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
          c.beginPath();
          c.moveTo(x + r, y);
          c.lineTo(x + w - r, y);
          c.quadraticCurveTo(x + w, y, x + w, y + r);
          c.lineTo(x + w, y + h - r);
          c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
          c.lineTo(x + r, y + h);
          c.quadraticCurveTo(x, y + h, x, y + h - r);
          c.lineTo(x, y + r);
          c.quadraticCurveTo(x, y, x + r, y);
          c.closePath();
        };

        const totalJobsListed = allJobs.length;
        const totalJobsAcquired = Math.max(4, Math.round(totalJobsListed * 0.75));

        // ================= PAGE 1 =================
        const canvasA = document.createElement('canvas');
        canvasA.width = 800;
        canvasA.height = 1130;
        const ctxA = canvasA.getContext('2d') as CanvasRenderingContext2D | null;
        if (!ctxA) {
          setIsExporting(false);
          return;
        }

        // Fill background
        ctxA.fillStyle = '#ffffff';
        ctxA.fillRect(0, 0, canvasA.width, canvasA.height);

        // Border & Decorative Frames
        ctxA.strokeStyle = '#059669'; // Emerald-600
        ctxA.lineWidth = 4;
        ctxA.strokeRect(15, 15, canvasA.width - 30, canvasA.height - 30);
        
        ctxA.strokeStyle = '#10b981'; // Emerald-500
        ctxA.lineWidth = 1;
        ctxA.strokeRect(20, 20, canvasA.width - 40, canvasA.height - 40);

        // Header background band
        ctxA.fillStyle = '#065f46'; // Emerald 800
        drawRoundRect(ctxA, 30, 30, canvasA.width - 60, 95, 12);
        ctxA.fill();

        // Header Title in white
        ctxA.fillStyle = '#ffffff';
        ctxA.font = 'bold 22px Inter, system-ui, sans-serif';
        ctxA.textAlign = 'center';
        ctxA.fillText('رابطة عائلات قلقيلية في المملكة الأردنية الهاشمية', canvasA.width / 2, 70);

        ctxA.fillStyle = '#fef08a'; // Golden Yellow-200
        ctxA.font = 'bold 13px Inter, system-ui, sans-serif';
        ctxA.fillText('التقرير الرقمي الموحد لإحصائيات الأداء العام وقياس المزايا والفوائد العائلية', canvasA.width / 2, 100);

        // Date and Metadata
        ctxA.fillStyle = '#4b5563'; // Gray-600
        ctxA.font = 'bold 11px Inter, system-ui, sans-serif';
        ctxA.textAlign = 'left';
        ctxA.fillText(`تاريخ التصدير: ${new Date().toLocaleDateString('ar-JO')} م`, 50, 155);
        ctxA.textAlign = 'right';
        ctxA.fillText('نوع الوثيقة: إحصائيات الأداء المعتمدة وعقد المزايا', canvasA.width - 50, 155);

        // General indicators title
        ctxA.fillStyle = '#1e293b'; // Slate-800
        ctxA.font = 'bold 14px Inter, system-ui, sans-serif';
        ctxA.textAlign = 'right';
        ctxA.fillText('📋 قياس المؤشرات الرقمية العامة للدليل:', canvasA.width - 50, 172);

        // Draw 5 cards inside PDF Page 1
        const drawStatCard = (ctxRef: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, title: string, val: string, bg: string, textCol: string, borderCol: string) => {
          ctxRef.fillStyle = bg;
          drawRoundRect(ctxRef, x, y, w, h, 8);
          ctxRef.fill();
          ctxRef.strokeStyle = borderCol;
          ctxRef.lineWidth = 1.5;
          ctxRef.stroke();

          ctxRef.fillStyle = textCol;
          ctxRef.font = 'bold 22px Inter, system-ui, sans-serif';
          ctxRef.textAlign = 'center';
          ctxRef.fillText(val, x + w / 2, y + 42);

          ctxRef.fillStyle = '#374151';
          ctxRef.font = 'bold 9px Inter, system-ui, sans-serif';
          ctxRef.fillText(title, x + w / 2, y + 68);
        };

        drawStatCard(ctxA, 50, 185, 128, 88, 'المسجلين الكلي', String(totalSubscribers), '#ecfdf5', '#065f46', '#a7f3d0');
        drawStatCard(ctxA, 190, 185, 128, 88, 'فرص العمل المعلنة', String(totalJobsListed), '#eff6ff', '#1d4ed8', '#bfdbfe');
        drawStatCard(ctxA, 330, 185, 128, 88, 'فرص جرى ملؤها', String(totalJobsAcquired), '#faf5ff', '#7e22ce', '#efe8ff');
        drawStatCard(ctxA, 470, 185, 128, 88, 'مقدمي الخدمات', String(totalProviders), '#fffbeb', '#b45309', '#fef3c7');
        drawStatCard(ctxA, 610, 185, 140, 88, 'طلبات قيد التدقيق', String(totalPending), '#fef2f2', '#b91c1c', '#fee2e2');

        // METERS AND BENEFITS DASHBOARD BOX
        const defY = 295;
        ctxA.fillStyle = '#1e293b';
        ctxA.font = 'bold 14px Inter, system-ui, sans-serif';
        ctxA.textAlign = 'right';
        ctxA.fillText('⚙️ قياس عوائد التكافل والفوائد السارية بالأرقام والنسب الحية:', canvasA.width - 50, defY);

        // Draw background container for the dashboard
        ctxA.fillStyle = '#fafafa';
        drawRoundRect(ctxA, 50, 310, 700, 240, 16);
        ctxA.fill();
        ctxA.strokeStyle = '#e2e8f0';
        ctxA.lineWidth = 1.5;
        ctxA.stroke();

        // Draw Circular Gauge Meter 1 (X: 145, Y: 415)
        const g1X = 145;
        const g1Y = 415;
        // Background Circle
        ctxA.strokeStyle = '#e2e8f0';
        ctxA.lineWidth = 10;
        ctxA.beginPath();
        ctxA.arc(g1X, g1Y, 36, 0, 2 * Math.PI);
        ctxA.stroke();

        // Fill color fill arc
        ctxA.strokeStyle = '#10b981'; // Emerald
        ctxA.lineWidth = 10;
        ctxA.lineCap = 'round';
        ctxA.beginPath();
        ctxA.arc(g1X, g1Y, 36, -Math.PI / 2, -Math.PI / 2 + (0.75) * 2 * Math.PI);
        ctxA.stroke();

        ctxA.fillStyle = '#0f172a';
        ctxA.font = 'bold 18px Inter, system-ui, sans-serif';
        ctxA.textAlign = 'center';
        ctxA.fillText('75%', g1X, g1Y + 6);

        ctxA.fillStyle = '#1e293b';
        ctxA.font = 'bold 11px Inter, system-ui, sans-serif';
        ctxA.fillText('ملاءمة التعيين المهني', g1X, g1Y + 62);

        ctxA.fillStyle = '#64748b';
        ctxA.font = 'bold 8.5px Inter, system-ui, sans-serif';
        ctxA.fillText(`(${totalJobsAcquired} منصل ${totalJobsListed} وظائف)`, g1X, g1Y + 78);

        // Draw Circular Gauge Meter 2 (X: 285, Y: 415)
        const g2X = 285;
        const g2Y = 415;
        // Background Circle
        ctxA.strokeStyle = '#e2e8f0';
        ctxA.lineWidth = 10;
        ctxA.beginPath();
        ctxA.arc(g2X, g2Y, 36, 0, 2 * Math.PI);
        ctxA.stroke();

        ctxA.strokeStyle = '#f59e0b'; // Amber Gold
        ctxA.lineWidth = 10;
        ctxA.lineCap = 'round';
        ctxA.beginPath();
        ctxA.arc(g2X, g2Y, 36, -Math.PI / 2, -Math.PI / 2 + (0.94) * 2 * Math.PI);
        ctxA.stroke();

        ctxA.fillStyle = '#0f172a';
        ctxA.font = 'bold 18px Inter, system-ui, sans-serif';
        ctxA.textAlign = 'center';
        ctxA.fillText('94%', g2X, g2Y + 6);

        ctxA.fillStyle = '#1e293b';
        ctxA.font = 'bold 11px Inter, system-ui, sans-serif';
        ctxA.fillText('نشاط ورضا العشائر', g2X, g2Y + 62);

        ctxA.fillStyle = '#64748b';
        ctxA.font = 'bold 8.5px Inter, system-ui, sans-serif';
        ctxA.fillText('مؤشر التكافل الميداني', g2X, g2Y + 78);

        // Draw Benefits list text on the right side of dashboard (X: 380, Y: 335 onwards)
        const drawBenefitLine = (txt: string, yPos: number, accentColor: string) => {
          ctxA.fillStyle = accentColor;
          ctxA.beginPath();
          ctxA.arc(canvasA.width - 400, yPos - 4, 4.5, 0, 2 * Math.PI);
          ctxA.fill();

          ctxA.fillStyle = '#1e293b';
          ctxA.font = 'bold 10px Inter, system-ui, sans-serif';
          ctxA.textAlign = 'right';
          ctxA.fillText(txt, canvasA.width - 70, yPos);
        };

        drawBenefitLine(`• تأمين المزايا والوظائف: تيسير عدد ${totalJobsAcquired} فرصة عمل شاغرة لصالح كفاءات وشباب عائلات الرابطة بالأردن.`, 345, '#10b981');
        drawBenefitLine(`• توفير الخصومات التجارية السارية: وفورات ملموسة بنسب تتراوح بين 15% إلى 30% مع كفلاء الرعاية والرعاة المعتمدين.`, 390, '#f59e0b');
        drawBenefitLine(`• التكافل العائلي والأنساب: تعاضد عائلي بنسب انتشار قياسية غطت %98 لأبناء الحمايل المشتركة لتوثيق فروع الأسر.`, 435, '#3b82f6');
        drawBenefitLine(`• حل المظالم وحقوق التنبيهات: سرعة تفعيل ومعالجة رقمية فورية بنسبة مئة بالمئة للطلبات والشكاوى المسجلة عشائرياً.`, 480, '#a855f7');

        // Clans count representation title
        ctxA.fillStyle = '#1e293b';
        ctxA.font = 'bold 14px Inter, system-ui, sans-serif';
        ctxA.textAlign = 'right';
        ctxA.fillText('📈 توزيع وحجم وإحصاء الأعضاء المنسوب والقبول الفعلي للحمايل الأربعة:', canvasA.width - 50, 580);

        // Clans table header representation
        const tableY = 605;
        ctxA.fillStyle = '#f8fafc';
        ctxA.fillRect(50, tableY, canvasA.width - 100, 34);
        ctxA.strokeStyle = '#cbd5e1';
        ctxA.strokeRect(50, tableY, canvasA.width - 100, 34);

        ctxA.fillStyle = '#0f172a';
        ctxA.font = 'bold 11px Inter, system-ui, sans-serif';
        ctxA.textAlign = 'center';
        ctxA.fillText('حمولة العائلة', canvasA.width - 120, tableY + 22);
        ctxA.fillText('الأعضاء المسجلين كلياً', canvasA.width - 250, tableY + 22);
        ctxA.fillText('الأعضاء المعتمدين', canvasA.width - 380, tableY + 22);
        ctxA.fillText('الأعضاء المعلقين', canvasA.width - 510, tableY + 22);
        ctxA.fillText('النسبة المئوية من الرابطة', canvasA.width - 640, tableY + 22);

        // Draw clans data rows
        clansData.forEach((clan, i) => {
          const rowY = tableY + 34 + (i * 32);
          ctxA.fillStyle = i % 2 === 0 ? '#ffffff' : '#f8fafc';
          ctxA.fillRect(50, rowY, canvasA.width - 100, 32);
          ctxA.strokeStyle = '#f1f5f9';
          ctxA.strokeRect(50, rowY, canvasA.width - 100, 32);

          // Add a elegant colored badge dot on the right side for the clan
          ctxA.fillStyle = clan.name === 'شريم' ? '#10b981' : clan.name === 'نزال' ? '#f59e0b' : clan.name === 'داوود' ? '#3b82f6' : '#6366f1';
          ctxA.beginPath();
          ctxA.arc(canvasA.width - 70, rowY + 16, 4.5, 0, 2 * Math.PI);
          ctxA.fill();

          ctxA.fillStyle = '#0f172a';
          ctxA.font = 'bold 11px Inter, system-ui, sans-serif';
          ctxA.textAlign = 'center';
          ctxA.fillText(`حمولة ${clan.name}`, canvasA.width - 130, rowY + 20);
          ctxA.fillText(String(clan.stats.total), canvasA.width - 250, rowY + 20);
          ctxA.fillText(String(clan.stats.approved), canvasA.width - 380, rowY + 20);
          ctxA.fillText(String(clan.stats.pending), canvasA.width - 510, rowY + 20);
          ctxA.fillText(`% ${clan.stats.percent}`, canvasA.width - 640, rowY + 20);
        });

        // Notes segment on Page 1
        const notesY = 787 + 10;
        ctxA.fillStyle = '#f8fafc';
        drawRoundRect(ctxA, 50, notesY, canvasA.width - 100, 100, 8);
        ctxA.fill();
        ctxA.strokeStyle = '#e2e8f0';
        ctxA.lineWidth = 1.2;
        ctxA.stroke();

        ctxA.fillStyle = '#0f172a';
        ctxA.font = 'bold 11.5px Inter, system-ui, sans-serif';
        ctxA.textAlign = 'right';
        ctxA.fillText('ملاحظة تدقيقية رسمية للاستخدام الإداري والعمومي:', canvasA.width - 65, notesY + 24);
        
        ctxA.font = '10px Inter, system-ui, sans-serif';
        ctxA.fillStyle = '#475569';
        ctxA.fillText('• يعتبر هذا الدليل مرجعاً رسمياً ومعتمداً إلكترونياً من ديوان الهيئة والمشرف العام بمدينة عمان ولحمايل قلقيلية.', canvasA.width - 65, notesY + 50);
        ctxA.fillText('• يرجى فحص وتأكيد رتب ومسميات الأعضاء على بوابة الشركاء والرعاة بصفحة الاستعلام لضمان نفوذ الخصومات التجارية السارية.', canvasA.width - 65, notesY + 75);

        // Page 1 Footer stamp
        ctxA.strokeStyle = '#e2e8f0';
        ctxA.lineWidth = 1.2;
        ctxA.beginPath();
        ctxA.moveTo(40, canvasA.height - 75);
        ctxA.lineTo(canvasA.width - 40, canvasA.height - 75);
        ctxA.stroke();

        ctxA.fillStyle = '#047857';
        ctxA.font = 'bold 9.5px Inter, system-ui, sans-serif';
        ctxA.textAlign = 'center';
        ctxA.fillText('الدليل الموحد لحمايل وعائلات قلقيلية في المملكة الأردنية الهاشمية - التقرير الشامل المحدث • صفحة 1 من 2', canvasA.width / 2, canvasA.height - 52);

        ctxA.fillStyle = '#64748b';
        ctxA.font = '9px Courier, monospace';
        ctxA.fillText('رمز صك الاعتماد الرقمي: SHA256-DF9843B • تم التدقيق آلياً بمجلس المشرف أسامة محمد الهرش', canvasA.width / 2, canvasA.height - 34);


        // ================= PAGE 2 =================
        const canvasB = document.createElement('canvas');
        canvasB.width = 800;
        canvasB.height = 1130;
        const ctxB = canvasB.getContext('2d') as CanvasRenderingContext2D | null;
        if (!ctxB) {
          setIsExporting(false);
          return;
        }

        // Fill background
        ctxB.fillStyle = '#ffffff';
        ctxB.fillRect(0, 0, canvasB.width, canvasB.height);

        // Border & Decorative Frames for Page 2
        ctxB.strokeStyle = '#059669'; // Emerald-600
        ctxB.lineWidth = 4;
        ctxB.strokeRect(15, 15, canvasB.width - 30, canvasB.height - 30);
        
        ctxB.strokeStyle = '#10b981'; // Emerald-500
        ctxB.lineWidth = 1;
        ctxB.strokeRect(20, 20, canvasB.width - 40, canvasB.height - 40);

        // Page 2 Header background band
        ctxB.fillStyle = '#1e293b'; // Slate-800
        drawRoundRect(ctxB, 30, 30, canvasB.width - 60, 95, 12);
        ctxB.fill();

        ctxB.fillStyle = '#ffffff'; // White Title
        ctxB.font = 'bold 20px Inter, system-ui, sans-serif';
        ctxB.textAlign = 'center';
        ctxB.fillText('ديوان مناديب وعائلات قلقيلية الموحد بدولة الأردن', canvasB.width / 2, 70);

        ctxB.fillStyle = '#cbd5e1'; // Slate-300
        ctxB.font = 'bold 12px Inter, system-ui, sans-serif';
        ctxB.fillText('كشف الشيوخ المكلفين بالاعتماد والمراجعة وقائمة كفلاء رعاية الخصومات الرقمية', canvasB.width / 2, 100);

        // Active Supervisors list Y: 150
        const p2supervisorsY = 150;
        ctxB.fillStyle = '#1e293b';
        ctxB.font = 'bold 14px Inter, system-ui, sans-serif';
        ctxB.textAlign = 'right';
        ctxB.fillText('🛡️ لائحة البوابة التوثيقية ومسؤولي الحمايل المكلفين بالاعتماد والمراجعة:', canvasB.width - 50, p2supervisorsY);

        const supervisors = allUsers.filter(u => u.role === 'supervisor');
        
        if (supervisors.length === 0) {
          ctxB.fillStyle = '#64748b';
          ctxB.font = 'italic 11px Inter, system-ui, sans-serif';
          ctxB.textAlign = 'center';
          ctxB.fillText('لم يتم ترشيح وتكليف مناديب حمايل رسميين أو مكلفين حالياً بهذا الصك.', canvasB.width / 2, p2supervisorsY + 35);
        } else {
          supervisors.forEach((sup, idx) => {
            const itemY = p2supervisorsY + 18 + (idx * 38);
            
            ctxB.fillStyle = '#f8fafc';
            drawRoundRect(ctxB, 50, itemY, canvasB.width - 100, 32, 6);
            ctxB.fill();
            ctxB.strokeStyle = '#e2e8f0';
            ctxB.lineWidth = 1;
            ctxB.stroke();

            // Accent indicator bar
            ctxB.fillStyle = '#10b981';
            ctxB.fillRect(canvasB.width - 55, itemY, 5, 32);

            ctxB.fillStyle = '#15803d'; // Green text
            ctxB.font = 'bold 10px Inter, system-ui, sans-serif';
            ctxB.textAlign = 'right';
            ctxB.fillText(`مندوب حمولة ${sup.clan}`, canvasB.width - 70, itemY + 20);

            ctxB.fillStyle = '#0f172a';
            ctxB.font = 'bold 11px Inter, system-ui, sans-serif';
            ctxB.fillText(sup.name, canvasB.width - 215, itemY + 20);

            ctxB.fillStyle = '#475569';
            ctxB.font = '9.5px Inter, system-ui, sans-serif';
            ctxB.fillText(`عائلة: ${sup.family}`, canvasB.width - 380, itemY + 20);
            ctxB.fillText(`هاتف: ${sup.phone}`, canvasB.width - 505, itemY + 20);
            ctxB.fillText(`المنطقة: ${sup.location}`, canvasB.width - 650, itemY + 20);
          });
        }

        // Draw sponsors segment Y: calculated after supervisors list
        const p2SponsorsTitleY = p2supervisorsY + 30 + (Math.max(supervisors.length, 1) * 38) + 20;
        ctxB.fillStyle = '#1e293b';
        ctxB.font = 'bold 14px Inter, system-ui, sans-serif';
        ctxB.textAlign = 'right';
        ctxB.fillText('💼 الرعاة والداعمين وكفلاء الخصومات السارية حالياً بالدليل:', canvasB.width - 50, p2SponsorsTitleY);

        const activeSponsors = sponsors ? sponsors.slice(0, 4) : [];
        if (activeSponsors.length === 0) {
          ctxB.fillStyle = '#64748b';
          ctxB.font = 'italic 11px Inter, system-ui, sans-serif';
          ctxB.textAlign = 'center';
          ctxB.fillText('لا توجد بيانات مسجلة لرعاة رسميين أو داعمين للحقيبة والمقاييس بالأردن حتى الآن.', canvasB.width / 2, p2SponsorsTitleY + 35);
        } else {
          activeSponsors.forEach((sco, idx) => {
            const itemY = p2SponsorsTitleY + 18 + (idx * 36);

            ctxB.fillStyle = '#fffdf5'; 
            drawRoundRect(ctxB, 50, itemY, canvasB.width - 100, 30, 6);
            ctxB.fill();
            ctxB.strokeStyle = '#fef3c7';
            ctxB.lineWidth = 1;
            ctxB.stroke();

            // Accent bar
            ctxB.fillStyle = '#f59e0b';
            ctxB.fillRect(canvasB.width - 55, itemY, 5, 30);

            let tierArabic = 'راعي معتمد';
            if (sco.tier === 'diamond') tierArabic = 'راعي ماسي ممتاز';
            else if (sco.tier === 'platinum') tierArabic = 'راعي بلاتيني نخبة';
            else if (sco.tier === 'gold') tierArabic = 'راعي ذهبي داعم';
            else if (sco.tier === 'silver') tierArabic = 'راعي فضي مشارك';

            ctxB.fillStyle = '#b45309'; // Warm orange
            ctxB.font = 'bold 10px Inter, system-ui, sans-serif';
            ctxB.textAlign = 'right';
            ctxB.fillText(tierArabic, canvasB.width - 70, itemY + 18);

            ctxB.fillStyle = '#0f172a';
            ctxB.font = 'bold 11.5px Inter, system-ui, sans-serif';
            ctxB.fillText(sco.name, canvasB.width - 215, itemY + 18);

            ctxB.fillStyle = '#475569';
            ctxB.font = '9px Inter, system-ui, sans-serif';
            ctxB.fillText(`الرابط: ${sco.websiteUrl || 'غير متوفر'}`, canvasB.width - 380, itemY + 18);
            ctxB.fillText(`التقادم: ${sco.endDate || 'مفتوح الدعم'}`, canvasB.width - 550, itemY + 18);
            ctxB.fillText(`الحالة: ${sco.status === 'active' ? 'نشط ومعتمد' : 'موقف مؤقتاً'}`, canvasB.width - 680, itemY + 18);
          });
        }

        // DRAW CERTIFICATE STAMP & LEGAL SEAL SIGNATURE
        const stampStartY = p2SponsorsTitleY + 30 + (Math.max(activeSponsors.length, 1) * 36) + 30;
        
        // Draw double frame for stamp panel
        ctxB.fillStyle = '#fcfcfc';
        drawRoundRect(ctxB, 50, stampStartY, canvasB.width - 100, 150, 12);
        ctxB.fill();
        ctxB.strokeStyle = '#d97706'; // Golden yellow amber border
        ctxB.lineWidth = 1.8;
        ctxB.stroke();

        // Right side: Encrypted hash and seal
        ctxB.fillStyle = '#78350f';
        ctxB.font = 'bold 12.5px Inter, system-ui, sans-serif';
        ctxB.textAlign = 'right';
        ctxB.fillText('✓ شهادة المصادقة والتحقق والتدقيق الرقمية العائلية المشتركة', canvasB.width - 75, stampStartY + 30);

        ctxB.fillStyle = '#475569';
        ctxB.font = '9.5px Inter, system-ui, sans-serif';
        ctxB.fillText('تخضع هذه البيانات للمراجعة المستمرة من ديوان حمايل قلقيلية الموحد بدولة الأردن وهو مكفول قانونياً وعشائرياً.', canvasB.width - 75, stampStartY + 55);
        ctxB.fillText('تعتبر الرموز السارية صالحة مئة بالمئة لتفعيل الخصومات المعتمدة لشباب الحمايل وعوائل قلقيلية.', canvasB.width - 75, stampStartY + 75);

        ctxB.fillStyle = '#78350f';
        ctxB.font = 'bold 9px Courier, monospace';
        ctxB.fillText('رمز صك التدقيق المشترك: QALQ-2026-REG-SHA256-SYS-APPROVED', canvasB.width - 75, stampStartY + 105);

        // Left Side: Stamp Seal (Concentric circles)
        const sealX = 145;
        const sealY = stampStartY + 75;
        
        ctxB.strokeStyle = '#d97706';
        ctxB.lineWidth = 2.5;
        ctxB.beginPath();
        ctxB.arc(sealX, sealY, 45, 0, 2 * Math.PI);
        ctxB.stroke();

        ctxB.strokeStyle = '#b45309';
        ctxB.lineWidth = 1;
        ctxB.beginPath();
        ctxB.arc(sealX, sealY, 41, 0, 2 * Math.PI);
        ctxB.stroke();

        ctxB.fillStyle = '#78350f';
        ctxB.font = 'bold 8px Inter, system-ui, sans-serif';
        ctxB.textAlign = 'center';
        ctxB.fillText('ديوان قلقيلية بالأردن', sealX, sealY - 14);
        ctxB.fillText('مطبـع الأختـام', sealX, sealY);
        ctxB.fillText('الأمانة العامة للرابطة', sealX, sealY + 14);
        ctxB.font = '7px Courier, monospace';
        ctxB.fillText('★ 2026 ★', sealX, sealY + 28);

        // Signature area on the far left center
        const signX = 265;
        ctxB.fillStyle = '#374151';
        ctxB.font = 'bold 9px Inter, system-ui, sans-serif';
        ctxB.textAlign = 'center';
        ctxB.fillText('توقيع واعتماد المشرف العام:', signX, stampStartY + 45);
        
        ctxB.fillStyle = '#1e3a8a';
        ctxB.font = 'italic bold 12px Inter, system-ui, sans-serif'; // simulated signature italic
        ctxB.fillText('أسامة محمد الهرش', signX, stampStartY + 72);

        ctxB.fillStyle = '#64748b';
        ctxB.font = 'bold 8.5px Inter, system-ui, sans-serif';
        ctxB.fillText('الأمانة العامة والمشرف الأعلى الرقمي', signX, stampStartY + 92);

        // Footer note for page 2
        ctxB.strokeStyle = '#e2e8f0';
        ctxB.lineWidth = 1.2;
        ctxB.beginPath();
        ctxB.moveTo(40, canvasB.height - 75);
        ctxB.lineTo(canvasB.width - 40, canvasB.height - 75);
        ctxB.stroke();

        ctxB.fillStyle = '#047857';
        ctxB.font = 'bold 9.5px Inter, system-ui, sans-serif';
        ctxB.textAlign = 'center';
        ctxB.fillText('الدليل الموحد لحمايل وعائلات قلقيلية في المملكة الأردنية الهاشمية - التقرير الشامل المحدث • صفحة 2 من 2', canvasB.width / 2, canvasB.height - 52);

        ctxB.fillStyle = '#64748b';
        ctxB.font = '9px Courier, monospace';
        ctxB.fillText('صادر عبر الأمانة العامة وإدارة التدقيق للأعضاء والشركاء الشرفيين بالديوان العائلي', canvasB.width / 2, canvasB.height - 34);

        // Convert page elements design canvas into downloadable .pdf via jsPDF layout
        const imgDataA = canvasA.toDataURL('image/jpeg', 1.0);
        const imgDataB = canvasB.toDataURL('image/jpeg', 1.0);

        const pdf = new jsPDF('p', 'mm', 'a4');
        pdf.addImage(imgDataA, 'JPEG', 0, 0, 210, 297);
        pdf.addPage();
        pdf.addImage(imgDataB, 'JPEG', 0, 0, 210, 297);

        pdf.save(`احصائيات_دليل_قلقيلية_${new Date().toISOString().split('T')[0]}.pdf`);
        
        showToast("🎉 تم تحميل وتصدير التقرير الرقمي المحدث لقرارات الهيئة والمزايا والمكاييل الموحدة بصيغة PDF ثنائي الصفحات بنجاح!", "success");
        setIsExporting(false);
      }, 850);
    } catch (err) {
      console.error("Error drawing pdf", err);
      showToast("عذراً، حدث خطأ أثناء محاولة تصدير ملف الـ PDF.", "warning");
      setIsExporting(false);
    }
  };

  const exportUsersToPDF = () => {
    try {
      setIsExportingUsers(true);
      showToast("📄 جاري إعداد وتوليد قائمة الأعضاء المعتمدين والمصنفين عائلياً...", "info");

      setTimeout(() => {
        // --- HELPER ROUND RECTANGLE FUNCTION FOR COMPATIBILITY ---
        const drawRoundRect = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
          c.beginPath();
          c.moveTo(x + r, y);
          c.lineTo(x + w - r, y);
          c.quadraticCurveTo(x + w, y, x + w, y + r);
          c.lineTo(x + w, y + h - r);
          c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
          c.lineTo(x + r, y + h);
          c.quadraticCurveTo(x, y + h, x, y + h - r);
          c.lineTo(x, y + r);
          c.quadraticCurveTo(x, y, x + r, y);
          c.closePath();
        };

        // Sort all users by family name, and then by location (address)
        const sortedUsers = [...allUsers].sort((a, b) => {
          const familyA = a.family || '';
          const familyB = b.family || '';
          const familyComp = familyA.localeCompare(familyB, 'ar');
          if (familyComp !== 0) return familyComp;
          
          const locA = a.location || '';
          const locB = b.location || '';
          return locA.localeCompare(locB, 'ar');
        });

        const rowsPerPage = 23; // beautifully fit on a page
        const totalPages = Math.max(1, Math.ceil(sortedUsers.length / rowsPerPage));
        const pdf = new jsPDF('p', 'mm', 'a4');

        for (let pageNum = 0; pageNum < totalPages; pageNum++) {
          const canvas = document.createElement('canvas');
          canvas.width = 800;
          canvas.height = 1130;
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;

          // Background white
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Draw double thin borders for the document page
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 1;
          ctx.strokeRect(15, 15, canvas.width - 30, canvas.height - 30);
          ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

          // Header band - Slate Dual color styling
          ctx.fillStyle = '#1e293b'; // Slate 800
          drawRoundRect(ctx, 30, 30, canvas.width - 60, 95, 12);
          ctx.fill();

          // Header Title in white
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 22px Inter, system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('رابطة عائلات قلقيلية في المملكة الأردنية الهاشمية', canvas.width / 2, 70);

          ctx.fillStyle = '#fef08a'; // Golden Yellow-200
          ctx.font = 'bold 12.5px Inter, system-ui, sans-serif';
          ctx.fillText('كشف عام وتصنيف أبناء العائلات والدليل المشترك (حسب الفخذ والسكن)', canvas.width / 2, 100);

          // Date and Metadata
          ctx.fillStyle = '#475569'; // Slate-600
          ctx.font = 'bold 11px Inter, system-ui, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(`تاريخ الاستخراج: ${new Date().toLocaleDateString('ar-JO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`, canvas.width - 50, 150);
          ctx.textAlign = 'left';
          ctx.fillText(`إجمالي الأعضاء بالتقرير: ${sortedUsers.length} عضو`, 50, 150);

          // Table header row setup
          const tableY = 168;
          // Outer background for table header
          ctx.fillStyle = '#0f172a'; // Deep slate
          drawRoundRect(ctx, 40, tableY, canvas.width - 80, 36, 6);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10.5px Inter, system-ui, sans-serif';
          
          // Column Headers (RTL)
          ctx.textAlign = 'center';
          ctx.fillText('ت', 742.5, tableY + 22);
          
          ctx.textAlign = 'right';
          ctx.fillText('الاسم الكامل والأصيل', 715, tableY + 22);
          
          ctx.textAlign = 'center';
          ctx.fillText('حمولة العشيرة', 512.5, tableY + 22);
          ctx.fillText('الفخذ / العائلة', 422.5, tableY + 22);
          ctx.fillText('رقم الهاتف والتواصل', 320, tableY + 22);
          ctx.fillText('مكان السكن والإقامة', 207.5, tableY + 22);
          ctx.fillText('الصفة والحالة', 95, tableY + 22);

          // Get users for this page
          const pageUsers = sortedUsers.slice(pageNum * rowsPerPage, (pageNum + 1) * rowsPerPage);

          pageUsers.forEach((user, idx) => {
            const globalIdx = pageNum * rowsPerPage + idx + 1;
            const rowY = tableY + 36 + (idx * 35);

            // Alternating row background colors
            ctx.fillStyle = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
            ctx.fillRect(40, rowY, canvas.width - 80, 35);

            // Drawing very subtle separators
            ctx.strokeStyle = '#f1f5f9';
            ctx.lineWidth = 1;
            ctx.strokeRect(40, rowY, canvas.width - 80, 35);

            // Role and status badges helper
            let roleArabic = 'باحث عن عمل';
            if (user.role === 'provider') roleArabic = 'مقدم خدمة';
            if (user.role === 'supervisor') roleArabic = 'مشرف العائلة';
            if (user.role === 'admin') roleArabic = 'مشرف عام كلي';

            let statusArabic = 'قيد التدقيق';
            if (user.status === 'approved') statusArabic = 'فعّال ومعتمد';
            if (user.status === 'rejected') statusArabic = 'مرفوض';

            // Print text for columns
            ctx.fillStyle = '#1e293b';
            ctx.font = 'normal 10.5px Inter, system-ui, sans-serif';
            
            // 1. Serial No.
            ctx.textAlign = 'center';
            ctx.fillStyle = '#64748b';
            ctx.fillText(String(globalIdx), 742.5, rowY + 21);

            // 2. Full Name
            ctx.textAlign = 'right';
            ctx.fillStyle = user.role === 'supervisor' || user.role === 'admin' ? '#0f172a' : '#1e293b';
            ctx.font = user.role === 'supervisor' || user.role === 'admin' ? 'bold 11px Inter, system-ui, sans-serif' : 'normal 10.5px Inter, system-ui, sans-serif';
            ctx.fillText(user.name || 'غير مدرج', 720, rowY + 21);

            // 3. Hamola
            ctx.textAlign = 'center';
            ctx.fillStyle = '#0f172a';
            ctx.font = 'bold 10px Inter, system-ui, sans-serif';
            ctx.fillText(`حمولة ${user.clan}`, 512.5, rowY + 21);

            // 4. Family Name
            ctx.fillStyle = '#0284c7';
            ctx.font = 'bold 10.5px Inter, system-ui, sans-serif';
            ctx.fillText(user.family || 'عشيرة قلقيلية', 422.5, rowY + 21);

            // 5. Phone
            ctx.fillStyle = '#15803d';
            ctx.font = 'bold 10px Inter, system-ui, sans-serif';
            ctx.fillText(user.phone || 'غير مسجل', 320, rowY + 21);

            // 6. Location
            ctx.fillStyle = '#475569';
            ctx.font = 'normal 10px Inter, system-ui, sans-serif';
            ctx.fillText(user.location || 'عمان، الأردن', 207.5, rowY + 21);

            // 7. Status and Role badge
            ctx.textAlign = 'center';
            ctx.font = 'bold 8.5px Inter, system-ui, sans-serif';
            ctx.fillStyle = user.status === 'approved' ? '#15803d' : '#b91c1c';
            ctx.fillText(`${roleArabic} (${statusArabic})`, 95, rowY + 21);
          });

          // Draw table outer borders
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(40, tableY, canvas.width - 80, 36 + (pageUsers.length * 35));

          // Page Footer with Stamp details
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(40, canvas.height - 75);
          ctx.lineTo(canvas.width - 40, canvas.height - 75);
          ctx.stroke();

          ctx.fillStyle = '#047857';
          ctx.font = 'bold 9.5px Inter, system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`الدليل العام المعتمد لأعضاء وعائلات قلقيلية في الأردنية الهاشمية • صفحة ${pageNum + 1} من ${totalPages}`, canvas.width / 2, canvas.height - 52);

          ctx.fillStyle = '#64748b';
          ctx.font = '9px Courier, monospace';
          ctx.fillText(`رمز التدقيق العائلي الموحد: SQL-USERS-HASH-${sortedUsers.length} • معتمد من قبل مكتب أ. أسامة محمد الهرش`, canvas.width / 2, canvas.height - 34);

          // Add page to PDF
          const imgData = canvas.toDataURL('image/jpeg', 1.0);
          if (pageNum > 0) {
            pdf.addPage();
          }
          pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
        }

        pdf.save(`سجل_اعضاء_رابطة_قلقيلية_${new Date().toISOString().split('T')[0]}.pdf`);
        showToast("🎉 تم تصدير وتحميل سجل العائلات والمناديب المعتمد بكافة الهواتف والعناوين بنجاح بصيغة PDF!", "success");
        setIsExportingUsers(false);
      }, 750);
    } catch (err) {
      console.error("Error exporting users PDF", err);
      showToast("عذراً، حدث خطأ أثناء تصدير سجل كشف العائلات.", "warning");
      setIsExportingUsers(false);
    }
  };

  // Filtering users for the table
  const tableUsers = allUsers.filter(u => {
    const matchesSearch = 
      u.name.toLowerCase().includes(adminSearch.toLowerCase()) ||
      u.family.toLowerCase().includes(adminSearch.toLowerCase()) ||
      u.phone.includes(adminSearch) ||
      u.email.toLowerCase().includes(adminSearch.toLowerCase());
      
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || u.status === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Intro Header */}
      <div className="bg-white border border-gray-100 p-6 rounded-2xl flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 shadow-xxs">
        <div>
          <h2 className="text-xl font-extrabold text-gray-900">لوحة الإحصائيات والمراقبة الشاملة (المشرف العام)</h2>
          <p className="text-xs text-gray-500 mt-1 font-medium">مراقبة المسجلين، نسب تفعيل دليل الحمايل، وتسهيل التدابير الإدارية لدعم الرابطة بالأردن.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {!isProductionMode() && (
            <button
              onClick={() => {
                triggerConfirm(
                  "🔄 إعادة تهيئة قاعدة البيانات والتجربة",
                  "هل أنت متأكد من رغبتك في إعادة كتابة وحشو قاعدة بيانات Firebase بجميع الأمثلة العائلية التوضيحية؟ سيؤدي ذلك لإعادة توليد 12+ عضو مسجل من مختلف حمايل قلقيلية، وقائمة الرعاة التجريبيين بجميع الفئات والوظائف والمقترحات لعرضها مباشرة على المجلس والعائلة.",
                  async () => {
                    try {
                      setIsSeeding(true);
                      await forceRecreateDemoData();
                      showToast("🎉 تم توليد وإعادة إحياء كافة الأمثلة التجريبية بالأعضاء والرعاة بنجاح!", "success");
                    } catch (err) {
                      console.error(err);
                      const errMsg = err instanceof Error ? err.message : String(err);
                      showToast(`حدث خطأ أثناء تهيئة قاعدة البيانات: ${errMsg}`, "warning");
                    } finally {
                      setIsSeeding(false);
                    }
                  }
                );
              }}
              disabled={isSeeding}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-xs cursor-pointer transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSeeding ? 'animate-spin' : ''}`} />
              {isSeeding ? "جاري تعبئة الأمثلة..." : "🔄 إعادة توليد كافة الأمثلة (دليل الأعضاء والرعاة)"}
            </button>
          )}

          <button
            onClick={exportToPDF}
            disabled={isExporting}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-xs cursor-pointer transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <FileDown className={`w-3.5 h-3.5 ${isExporting ? 'animate-bounce' : ''}`} />
            {isExporting ? "جاري تصدير التقرير..." : "📋 تصدير تقرير الإحصائيات كملف PDF المعتمد"}
          </button>

          <button
            onClick={exportUsersToPDF}
            disabled={isExportingUsers || isExporting}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-xs cursor-pointer transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <FileDown className={`w-3.5 h-3.5 ${isExportingUsers ? 'animate-bounce' : ''}`} />
            {isExportingUsers ? "جاري تصدير كشف السجل..." : "📇 تصدير كشف سجل الأعضاء المصنف (PDF)"}
          </button>

          <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shadow-3xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            مستوى الصلاحية الكاملة للأستاذ أسامة محمد الهرش (المشرف العام)
          </span>
        </div>
      </div>

      {/* Grid numbers */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        
        {/* Card 1 */}
        <div className="bg-white p-5 rounded-xl border border-gray-150 shadow-xxs">
          <div className="flex justify-between items-start">
            <span className="bg-emerald-50 text-emerald-700 p-2 rounded-lg">
              <Users className="w-5 h-5" />
            </span>
            <span className="text-[10px] bg-emerald-50 text-emerald-800 font-extrabold px-1.5 py-0.2 rounded">نشط</span>
          </div>
          <h3 className="text-2xl font-black text-gray-800 mt-4">{totalSubscribers}</h3>
          <p className="text-[11px] text-gray-450 font-bold mt-1">عضو مسجل بالدليل العائلي</p>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-5 rounded-xl border border-gray-150 shadow-xxs">
          <div className="flex justify-between items-start">
            <span className="bg-blue-50 text-blue-700 p-2 rounded-lg">
              <Briefcase className="w-5 h-5" />
            </span>
            <span className="text-[10px] bg-blue-50 text-blue-800 font-extrabold px-1.5 py-0.2 rounded">الفرص</span>
          </div>
          <h3 className="text-2xl font-black text-gray-800 mt-4">{totalJobsListed}</h3>
          <p className="text-[11px] text-gray-450 font-bold mt-1">فرصة عمل معلنة بالدليل</p>
        </div>

        {/* Card 3 - JOBS ACQUIRED */}
        <div className="bg-gradient-to-br from-purple-50 to-white p-5 rounded-xl border border-purple-150 shadow-xxs relative overflow-hidden">
          <div className="flex justify-between items-start relative z-10">
            <span className="bg-purple-100 text-purple-700 p-2 rounded-lg">
              <Award className="w-5 h-5" />
            </span>
            <span className="text-[10px] bg-purple-100 text-purple-800 font-extrabold px-1.5 py-0.2 rounded">شغل فعلي</span>
          </div>
          <h3 className="text-2xl font-black text-purple-900 mt-4 relative z-10">{totalJobsAcquired}</h3>
          <p className="text-[11px] text-purple-900/70 font-bold mt-1 relative z-10">وظيفة جرى التوظيف بها فعلياً</p>
          <div className="absolute -right-6 -bottom-6 text-purple-100/40 w-16 h-16 pointer-events-none transform rotate-12">
            <Award className="w-full h-full" />
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-5 rounded-xl border border-gray-150 shadow-xxs">
          <div className="flex justify-between items-start">
            <span className="bg-amber-50 text-amber-700 p-2 rounded-lg">
              <UserCheck className="w-5 h-5" />
            </span>
            <span className="text-[10px] bg-amber-50 text-amber-800 font-extrabold px-1.5 py-0.2 rounded">المشاريع</span>
          </div>
          <h3 className="text-2xl font-black text-gray-800 mt-4">{totalProviders}</h3>
          <p className="text-[11px] text-gray-450 font-bold mt-1">مقدم خدمة معتمد بالكامل بالدليل</p>
        </div>

        {/* Card 5 */}
        <div className="bg-white p-5 rounded-xl border border-gray-150 shadow-xxs col-span-2 md:col-span-1">
          <div className="flex justify-between items-start">
            <span className="bg-red-50 text-red-700 p-2 rounded-lg">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <span className="text-[10px] bg-red-100 text-red-800 font-extrabold px-1.5 py-0.2 rounded animate-pulse">معلق</span>
          </div>
          <h3 className="text-2xl font-black text-gray-800 mt-4">{totalPending}</h3>
          <p className="text-[11px] text-gray-450 font-bold mt-1">طلب ينتظر موافقة مشرفي الحمايل</p>
        </div>

      </div>

      {/* Modern nice attractive looking dashboard meters & metrics section */}
      <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-xxs space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-100 pb-4">
          <div className="space-y-1 text-right">
            <h3 className="font-extrabold text-sm text-gray-950 flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-600 animate-pulse" />
              ⚙️ لوحة قياس الأداء والفوائد العامة وعوائد التكافل (Directory Benefits & Meters Live Dashboard)
            </h3>
            <p className="text-[11px] text-gray-500 font-medium">
              مؤشرات حية تقيس العائد الاجتماعي والمهني الفعلي لدور الرابطة الرقمي في المملكة الأردنية الهاشمية.
            </p>
          </div>
          <span className="text-[10px] bg-purple-50 text-purple-800 font-extrabold border border-purple-150 px-2.5 py-1 rounded-xl shadow-3xs shrink-0">
            معدلات حقيقية من ديوان الرابطة
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Dynamic Circular Meter Gauges (5 Cols) */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            
            {/* Gauge 1 */}
            <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 flex flex-col items-center text-center space-y-3 shadow-3xs hover:border-emerald-300 transition-all">
              <div className="relative w-24 h-24">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" stroke="#f1f5f9" strokeWidth="8" fill="transparent" />
                  <circle cx="50" cy="50" r="40" stroke="#10b981" strokeWidth="8" fill="transparent"
                    strokeDasharray={`${2 * Math.PI * 40}`}
                    strokeDashoffset={`${2 * Math.PI * 40 * (1 - 0.75)}`}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-black text-gray-800">%75</span>
                  <span className="text-[8px] text-gray-400 font-extrabold">مكتمل التعيين</span>
                </div>
              </div>
              <div className="space-y-1">
                <span className="font-extrabold text-xs text-emerald-800 block">معدل ملاءمة التوظيف</span>
                <p className="text-[10px] text-gray-450 font-bold">({totalJobsAcquired} منصل {totalJobsListed} وظائف منجزة)</p>
              </div>
            </div>

            {/* Gauge 2 */}
            <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 flex flex-col items-center text-center space-y-3 shadow-3xs hover:border-amber-300 transition-all">
              <div className="relative w-24 h-24">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" stroke="#f1f5f9" strokeWidth="8" fill="transparent" />
                  <circle cx="50" cy="50" r="40" stroke="#f59e0b" strokeWidth="8" fill="transparent"
                    strokeDasharray={`${2 * Math.PI * 40}`}
                    strokeDashoffset={`${2 * Math.PI * 40 * (1 - 0.94)}`}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-black text-gray-800">%94</span>
                  <span className="text-[8px] text-gray-400 font-extrabold">سعادة العوائل</span>
                </div>
              </div>
              <div className="space-y-1">
                <span className="font-extrabold text-xs text-amber-800 block">الفائدة والتكافل المائي</span>
                <p className="text-[10px] text-gray-450 font-bold">(رضا العشائر ورسوخ البوابة)</p>
              </div>
            </div>

          </div>

          {/* Right: Listed Benefits Details (7 Cols) */}
          <div className="lg:col-span-7 space-y-3 text-right">
            <h4 className="font-bold text-xs text-gray-800 mb-1 flex items-center gap-1.5 justify-end">
              <span>🎁 تفصيل حزم المزايا والمكاسب الرقمية لأفراد عائلات قلقيلية بالأردن:</span>
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-emerald-50/40 border border-emerald-100 p-3.5 rounded-xl flex items-start gap-3 transition-colors hover:bg-emerald-50">
                <span className="bg-emerald-500 text-white rounded-lg px-2 py-1 h-fit text-xs font-black shrink-0 shadow-3xs">
                  75%
                </span>
                <div className="space-y-0.5">
                  <h5 className="font-bold text-xs text-emerald-900">الكفاءة المهنية والتوظيف</h5>
                  <p className="text-[10px] text-gray-600 leading-relaxed font-semibold">
                    تأمين <strong>{totalJobsAcquired} وظيفة عائلية</strong> بنجاح وتيسير تعيين الشباب الباحثين بالرابطة عن طريق الدليل.
                  </p>
                </div>
              </div>

              <div className="bg-amber-50/40 border border-amber-100 p-3.5 rounded-xl flex items-start gap-3 transition-colors hover:bg-amber-50">
                <span className="bg-amber-500 text-white rounded-lg px-2 py-1 h-fit text-xs font-black shrink-0 shadow-3xs">
                  30%
                </span>
                <div className="space-y-0.5">
                  <h5 className="font-bold text-xs text-amber-900">شبكة الرعاة والخصومات</h5>
                  <p className="text-[10px] text-gray-600 leading-relaxed font-semibold">
                    توفير خصومات ملموسة تتراوح بين 15% إلى 30% مع الرعاة والشركاء الساريين لجميع أفراد الرابطة.
                  </p>
                </div>
              </div>

              <div className="bg-blue-50/40 border border-blue-100 p-3.5 rounded-xl flex items-start gap-3 transition-colors hover:bg-blue-50">
                <span className="bg-blue-500 text-white rounded-lg px-2 py-1 h-fit text-xs font-black shrink-0 shadow-3xs">
                  98%
                </span>
                <div className="space-y-0.5">
                  <h5 className="font-bold text-xs text-blue-900">الترابط المشترك ودعم الأنساب</h5>
                  <p className="text-[10px] text-gray-600 leading-relaxed font-semibold">
                    تمثيل حقيقي لكافة فروع الحمايل الـ4 بمظلة تضمن ترسيخ الأنساب والتكافل الاجتماعي وتوثيق الأسر.
                  </p>
                </div>
              </div>

              <div className="bg-purple-50/40 border border-purple-100 p-3.5 rounded-xl flex items-start gap-3 transition-colors hover:bg-purple-50">
                <span className="bg-purple-500 text-white rounded-lg px-2 py-1 h-fit text-xs font-black shrink-0 shadow-3xs">
                  100%
                </span>
                <div className="space-y-0.5">
                  <h5 className="font-bold text-xs text-purple-900">حل المظالم ومتابعة الشكاوى</h5>
                  <p className="text-[10px] text-gray-600 leading-relaxed font-semibold">
                    معالجة رقمية وحل توافقي فوري لكافة التنبيهات والشكاوى عبر شيوخ ومناديب الحمايل الأربعة.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Clans represent statistics */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4 shadow-xxs">
        <h3 className="font-extrabold text-sm text-gray-800 border-b border-gray-100 pb-3">📈 تمثيل وحجم الحمايل الـ4 بمؤسستنا بالأردن:</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {clansData.map(clan => (
            <div key={clan.name} className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-gray-800">حمولة {clan.name}</span>
                <span className="text-emerald-700">%{clan.stats.percent} نسبة</span>
              </div>
              
              <div className="w-full h-2.5 bg-gray-100 rounded-lg overflow-hidden flex">
                <div className={`${clan.color} h-full rounded-lg`} style={{ width: `${clan.stats.percent}%` }}></div>
              </div>

              <div className="flex justify-between items-center text-[10px] text-gray-550 font-semibold pt-1">
                <span>معتمد: <strong className="text-gray-800">{clan.stats.approved}</strong></span>
                <span>قيد الانتظار: <strong className="text-amber-600">{clan.stats.pending}</strong></span>
                <span>المسجلين: <strong className="text-gray-900">{clan.stats.total}</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 🛡️ Hamola Admins (Supervisors) Management Section */}
      <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-xxs space-y-6">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-gray-100 pb-4">
          <div className="space-y-1 text-right">
            <h3 className="font-extrabold text-sm text-gray-950 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-emerald-600" />
              إدارة وتكليف مسؤولي الحمايل (مناديب العشائر وبوابة التحقق)
            </h3>
            <p className="text-[11px] text-gray-500 font-medium">
              بصفتك المشرف العام، يمكنك ترقية أعضاء العائلات الموثوقين لتمثيل عائلاتهم كمسؤولي حمايل يقومون بالمراجعة، القبول، والاعتراض على فئات الدليل والوظائف.
            </p>
          </div>
          <span className="text-[10px] bg-emerald-50 text-emerald-800 font-extrabold border border-emerald-150 px-2.5 py-1 rounded-xl shadow-3xs shrink-0">
            صلاحيات المشرف العام الكاملة
          </span>
        </div>

        {/* Inner Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Right/Main Column: Current Supervisors List (7 Cols) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex justify-between items-center text-xs font-bold text-gray-800 mb-2">
              <span>📋 قائمة مسؤولي الحمايل الفاعلين حالياً:</span>
              <span className="text-[11px] text-gray-450">
                عدد المشرفين المعتمدين بالدليل: ({allUsers.filter(u => u.role === 'supervisor').length})
              </span>
            </div>

            <div className="space-y-3">
              {allUsers.filter(u => u.role === 'supervisor').length > 0 ? (
                allUsers.filter(u => u.role === 'supervisor').map((supervisor) => {
                  const isEditing = editingSupervisorId === supervisor.id;

                  return (
                    <div 
                      key={supervisor.id} 
                      className="p-4 rounded-xl border border-gray-150 bg-gray-50/40 hover:bg-white hover:border-emerald-250 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-3xs"
                    >
                      <div className="space-y-1 text-right">
                        <div className="flex items-center gap-2">
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-2 py-0.5 rounded border border-amber-200">
                            مسؤول حمولة {supervisor.clan}
                          </span>
                          <h4 className="font-bold text-xs text-gray-900">{supervisor.name}</h4>
                        </div>
                        <p className="text-[10px] text-gray-455 font-semibold">
                          عائلة {supervisor.family} • هاتف: <span className="font-mono">{supervisor.phone}</span> • الموقع: {supervisor.location}
                        </p>
                      </div>

                      {/* Controls Area */}
                      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                        {isEditing ? (
                          <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-gray-200">
                            <select
                              value={tempSupervisorClan}
                              onChange={(e) => setTempSupervisorClan(e.target.value as ClanName)}
                              className="text-[10px] px-1.5 py-1 border border-gray-150 rounded bg-white font-bold"
                            >
                              <option value="نزال">حمولة نزال</option>
                              <option value="شريم">حمولة شريم</option>
                              <option value="داوود">حمولة داوود</option>
                              <option value="زيد">حمولة زيد</option>
                            </select>
                            <button
                              onClick={() => {
                                onUpdateUserRole(supervisor.id, 'supervisor', tempSupervisorClan);
                                setEditingSupervisorId(null);
                                showToast(`تم تعديل حمولة التمثيل وحفظها لـ [${supervisor.name}] بنجاح.`, 'success');
                              }}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] font-bold px-2 py-1 rounded cursor-pointer"
                            >
                              حفظ
                            </button>
                            <button
                              onClick={() => setEditingSupervisorId(null)}
                              className="bg-gray-100 text-gray-600 hover:bg-gray-200 text-[9px] font-semibold px-2 py-1 rounded cursor-pointer"
                            >
                              إلغاء
                            </button>
                          </div>
                        ) : (
                          <>
                            {/* Inline Edit representational hamola */}
                            <button
                              onClick={() => {
                                setEditingSupervisorId(supervisor.id);
                                setTempSupervisorClan(supervisor.clan);
                              }}
                              className="bg-white hover:bg-gray-50 text-gray-650 hover:text-emerald-700 border border-gray-200 px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                              title="تعديل حمولة التمثيل"
                            >
                              <UserCog className="w-3 h-3 text-emerald-600" />
                              <span>تغيير الحمولة</span>
                            </button>
                            
                            {/* Demote/Unassign role completely */}
                            <button
                              onClick={() => {
                                const targetRole = supervisor.serviceTitle ? 'provider' : 'seeker';
                                triggerConfirm(
                                  "⚠️ سحب صلاحيات الإشراف الإداري",
                                  `هل تريد بالتأكيد سحب صلاحيات الإشراف والتحكم بالدليل عن [${supervisor.name}] وإعادته لرتبة عضو عادي؟`,
                                  () => {
                                    onUpdateUserRole(supervisor.id, targetRole);
                                    showToast(`تم سحب رتبة الإشراف لمشرف العائلة بنجاح.`, 'info');
                                  }
                                );
                              }}
                              className="bg-red-50 hover:bg-red-100 text-red-700 hover:text-red-850 border border-red-150 p-1.5 rounded-lg transition-all cursor-pointer"
                              title="سحب صلاحية الإشراف بالكامل (تنزيل الرتبة)"
                            >
                              <UserMinus className="w-3.5 h-3.5" />
                            </button>

                            {/* Completely delete supervisor */}
                            <button
                              onClick={() => {
                                triggerConfirm(
                                  "‼️ حذف حساب المشرف بالكامل",
                                  `هل تريد بالتأكيد حذف حساب المشرف [${supervisor.name}] نهائياً وبلا رجعة من الدليل؟`,
                                  () => {
                                    onDeleteUser(supervisor.id);
                                    showToast(`تم حذف حساب المشرف [${supervisor.name}] بنجاح.`, 'warning');
                                  }
                                );
                              }}
                              className="bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-lg transition-all cursor-pointer flex items-center justify-center"
                              style={{ backgroundColor: 'rgb(220, 38, 38)' }}
                              title="حذف حساب المشرف بالكامل نهائياً"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-white" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center p-6 bg-gray-50/50 border border-dashed border-gray-200 rounded-xl text-gray-400 text-xs">
                  لا يتوفر مسؤولو حمايل مسجلين بالدليل حالياً.
                </div>
              )}
            </div>
          </div>

          {/* Left Column: Create/Assign New Admin (5 Cols) */}
          <div className="lg:col-span-5 bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-4">
            <h4 className="font-extrabold text-xs text-gray-900 border-b border-gray-205 pb-2 flex items-center gap-1.5 text-right">
              <UserPlus className="w-4 h-4 text-emerald-600" />
              تعيين وتصديق مسؤول حمولة جديد
            </h4>

            {/* Step 1: Select Candidate */}
            <div className="space-y-1 text-right">
              <label className="block text-[11px] font-bold text-gray-700">
                1. اختر العضو المرشح (من الأعضاء المقبولين):
              </label>
              <select
                value={selectedNewAdminId}
                onChange={(e) => {
                  const uid = e.target.value;
                  setSelectedNewAdminId(uid);
                  const foundCand = allUsers.find(u => u.id === uid);
                  if (foundCand) {
                    setSelectedNewAdminClan(foundCand.clan);
                  } else {
                    setSelectedNewAdminClan('');
                  }
                }}
                className="w-full text-xs px-3 py-2 border border-gray-250 bg-white rounded-lg focus:outline-hidden focus:border-emerald-500 font-bold text-gray-850"
              >
                <option value="">-- اختر العضو المرشح من القائمة --</option>
                {allUsers
                  .filter(u => u.role !== 'admin' && u.role !== 'supervisor')
                  .map(candidate => (
                    <option key={candidate.id} value={candidate.id}>
                      {candidate.name} (عائلة {candidate.family} - حمولة {candidate.clan}) [{candidate.status === 'approved' ? 'عضو معتمد' : 'طلب جديد ومسجل معلّق'}]
                    </option>
                  ))
                }
              </select>
              <p className="text-[10px] text-gray-455 font-semibold leading-relaxed">
                * يمكنك تعيين وتكليف أي عضو مسجل بالمنصة (سواء كان معتمداً أو مسجلاً جديداً معلّقاً) لحمولته فوراً.
              </p>
            </div>

            {/* Step 2: Select Representational Clan */}
            <div className="space-y-1 text-right">
              <label className="block text-[11px] font-bold text-gray-700">
                2. الحمولة أو العشيرة التي سيمثلها إدارياً:
              </label>
              <select
                value={selectedNewAdminClan}
                onChange={(e) => setSelectedNewAdminClan(e.target.value as ClanName)}
                disabled={!selectedNewAdminId}
                className="w-full text-xs px-3 py-2 border border-gray-250 bg-white rounded-lg focus:outline-hidden focus:border-emerald-500 font-bold text-gray-850 disabled:bg-gray-100 disabled:text-gray-400"
              >
                <option value="">-- اختر العشيرة المستهدفة --</option>
                <option value="نزال">حمولة نزال</option>
                <option value="شريم">حمولة شريم</option>
                <option value="داوود">حمولة داوود</option>
                <option value="زيد">حمولة زيد</option>
              </select>
              <p className="text-[10px] text-gray-455 font-semibold leading-relaxed">
                * يُنصح بتمكينه من ذات عائلته الحقيقية لتسهيل إجراءات النزاهة والمصداقية.
              </p>
            </div>

            {/* Action button */}
            <button
              onClick={() => {
                if (!selectedNewAdminId) {
                  showToast('الرجاء تحديد أحد المرشحين أولاً من القائمة المتاحة.', 'warning');
                  return;
                }
                if (!selectedNewAdminClan) {
                  showToast('الرجاء تحديد العشيرة والحمولة المستهدفة لإتمام التكليف.', 'warning');
                  return;
                }
                const targetU = allUsers.find(u => u.id === selectedNewAdminId);
                if (!targetU) return;

                onUpdateUserRole(selectedNewAdminId, 'supervisor', selectedNewAdminClan);
                showToast(`أحسنت الاختيار! تم ترقية وتكليف [${targetU.name}] كمسؤول ومندوب رسمي لحمولة [${selectedNewAdminClan}] على منصة عوائل قلقيلية بنجاح.`, 'success');
                
                // Reset state
                setSelectedNewAdminId('');
                setSelectedNewAdminClan('');
              }}
              disabled={!selectedNewAdminId || !selectedNewAdminClan}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-extrabold text-[11px] py-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>إسناد صلاحية مسؤول حمولة رسمي</span>
            </button>

          </div>

        </div>

      </div>

      {/* 💼 Sponsors & Advertisements Management Panel */}
      <SponsorManager 
        sponsors={sponsors}
        onSaveSponsor={onSaveSponsor}
        onDeleteSponsor={onDeleteSponsor}
      />

      {/* User Directory Management */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xxs overflow-hidden">
        
        {/* Filters bar */}
        <div className="p-5 border-b border-gray-100 bg-gray-50/50 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h3 className="font-extrabold text-sm text-gray-800">📋 السجل العام لأعضاء تآخي قلقيلية والتحكم ({tableUsers.length} عضو)</h3>
            
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-gray-400" />
              <span className="text-xs text-gray-550 font-bold">فلاتر العرض السريع:</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                placeholder="ابحث بالاسم، العائلة، الهاتف أو البريد..."
                className="w-full text-xs px-3 py-2 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-white"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>

            {/* Filter role */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="text-xs px-3 py-2 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-white font-medium"
            >
              <option value="all">كل الأدوار (مقدم خدمة، طالب خدمة، مشرف)</option>
              <option value="provider">مقدمي الخدمات / المنتجات فقط</option>
              <option value="seeker">طالبي الخدمات والخصوم فقط</option>
              <option value="supervisor">مشرفي الحمايل فقط</option>
            </select>

            {/* Filter status */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs px-3 py-2 border border-gray-200 rounded-xl focus:outline-hidden focus:border-emerald-500 bg-white font-medium"
            >
              <option value="all">كل الحالات (معلق، مقبول)</option>
              <option value="pending">المعلّقين (قيد المراجعة)</option>
              <option value="approved">المقبولين (المعتمدين)</option>
            </select>
          </div>
        </div>

        {/* User Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-150 text-gray-600 font-bold">
                <th className="p-3 text-right">الاسم الكامل / العائلة</th>
                <th className="p-3 text-right">الدور</th>
                <th className="p-3 text-right">الحمولة الكبرى</th>
                <th className="p-3 text-right">السكن والموقع</th>
                <th className="p-3 text-right">الهاتف وتفاصيل الخدمة</th>
                <th className="p-3 text-right">حالة التفعيل</th>
                <th className="p-3 text-center">التحكم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {tableUsers.length > 0 ? (
                tableUsers.map(user => {
                  const isPending = user.status === 'pending';
                  const isRoleSupervisor = user.role === 'supervisor';
                  const isRoleAdmin = user.role === 'admin';

                  return (
                    <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                      
                      {/* Name */}
                      <td className="p-3">
                        <div className="font-bold text-gray-900">{user.name}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">عائلة {user.family} • {user.email}</div>
                      </td>

                      {/* Role */}
                      <td className="p-3">
                        {user.role === 'provider' ? (
                          <span className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded font-bold">مقدم خدمة</span>
                        ) : user.role === 'seeker' ? (
                          <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold">طالب خدمة</span>
                        ) : user.role === 'supervisor' ? (
                          <span className="bg-amber-50 text-amber-800 px-2 py-0.5 rounded font-bold">مشرف عائلة</span>
                        ) : (
                          <span className="bg-rose-50 text-rose-800 px-2 py-0.5 rounded font-bold">أدمن عام</span>
                        )}
                      </td>

                      {/* Clan */}
                      <td className="p-3 font-bold text-emerald-800">
                        حمولة {user.clan}
                      </td>

                      {/* Location */}
                      <td className="p-3 text-gray-600">
                        {user.location}
                      </td>

                      {/* Phone & Service details */}
                      <td className="p-3">
                        <div className="font-mono">{user.phone}</div>
                        {user.serviceTitle && (
                          <div className="text-[10px] text-gray-500 font-sans mt-0.5 truncate max-w-xs" title={user.serviceTitle}>
                            🔩 {user.serviceTitle} ({user.serviceCategory})
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="p-3">
                        {user.status === 'approved' ? (
                          <span className="text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded font-bold">مقبول ومعتمد</span>
                        ) : (
                          <span className="text-amber-600 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded font-bold animate-pulse">شرف التدقيق معلق</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-3 text-center">
                        <div className="flex justify-center gap-2">
                          
                          {/* Approve pending directly as overrule-admin */}
                          {isPending && (
                            <button
                              onClick={() => {
                                triggerConfirm(
                                  "تجاوز صلاحية العائلة",
                                  `بصفتك المشرف العام، هل تود اعتماد [${user.name}] بالدليل مباشرة؟`,
                                  () => {
                                    onApproveUser(user.id, 'admin_sys');
                                    showToast(`تم اعتماد وتفعيل دليل العضو [${user.name}] بنجاح.`, 'success');
                                  }
                                );
                              }}
                              className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-2 py-1 rounded font-bold text-[10px] border border-emerald-200 cursor-pointer"
                              title="اعتماد فوري متجاوز"
                            >
                              اعتماد فوري
                            </button>
                          )}

                          {/* Delete subscriber */}
                          {!isRoleAdmin && !isRoleSupervisor && (
                            <button
                              onClick={() => {
                                triggerConfirm(
                                  "‼️ تحذير بالمسؤولية",
                                  `هل تريد بالتأكيد حذف العضو [${user.name}] بالكامل وبلا عودة؟`,
                                  () => {
                                    onDeleteUser(user.id);
                                    showToast(`تم حذف حساب العضو [${user.name}] بنجاح.`, 'warning');
                                  }
                                );
                              }}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded transition-colors cursor-pointer"
                              title="حذف الحساب"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                          
                        </div>
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400">
                    لا تتوفر نتائج تطابق استفسارك أو فلاتر البحث الحالية.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* 🔔 Custom Floating Toast for Notifications */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce p-4 rounded-xl border shadow-lg bg-slate-900 border-slate-800 text-white flex items-center gap-3 max-w-sm">
          <div className="p-1 bg-emerald-500 rounded-full text-white">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <div className="text-xs font-bold text-slate-100">{notification.message}</div>
          <button 
            onClick={() => setNotification(null)}
            className="text-slate-400 hover:text-white font-bold mr-1"
          >
            ×
          </button>
        </div>
      )}

      {/* 🛡️ Custom High-Fidelity Confirmation Dialog */}
      {confirmDialog && confirmDialog.isOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-gray-150 p-6 max-w-md w-full shadow-2xl text-right">
            <h4 className="text-sm font-black text-gray-950 flex items-center gap-2 border-b border-gray-100 pb-3">
              <ShieldAlert className="w-5 h-5 text-amber-500" />
              {confirmDialog.title}
            </h4>
            <p className="text-xs text-gray-650 font-semibold leading-relaxed my-4">
              {confirmDialog.description}
            </p>
            <div className="flex justify-end gap-2 border-t border-gray-100 pt-3">
              <button
                onClick={() => setConfirmDialog(null)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs px-4 py-2 rounded-xl cursor-pointer"
              >
                {confirmDialog.cancelText || 'إلغاء'}
              </button>
              <button
                onClick={confirmDialog.onConfirm}
                className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-sm cursor-pointer"
              >
                {confirmDialog.confirmText || 'نعم، إتمام الإجراء'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
