/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, JobPost, ClanName, Complaint, Sponsor } from './types';

export const CLAN_NAMES: ClanName[] = ['نزال', 'شريم', 'داوود', 'زيد'];

export const SERVICE_CATEGORIES = [
  'طب وصحة',
  'هندسة ومقاولات',
  'صيانة وكهرباء',
  'نجارة وحدادة',
  'تعليم وتدريس',
  'نقل ومواصلات',
  'تجارة وبقالة',
  'أصحاب مصانع ومشاريع',
  'خدمات أخرى'
];

export const DECLARED_COUNTRIES = [
  'الأردن',
  'فلسطين',
  'السعودية',
  'الإمارات',
  'الكويت',
  'قطر',
  'الولايات المتحدة',
  'ألمانيا',
  'كندا',
  'دول أخرى'
];

export const JORDAN_LOCATIONS = [
  'عمان - الأردن',
  'الزرقاء - الأردن',
  'إربد - الأردن',
  'العقبة - الأردن',
  'البلقاء - الأردن',
  'الرصيفة - الأردن',
  'قلقيلية - فلسطين',
  'الرياض - السعودية',
  'جدة - السعودية',
  'دبي - الإمارات',
  'مدينة الكويت - الكويت',
  'الدوحة - قطر',
  'شيكاغو - الولايات المتحدة',
  'برلين - ألمانيا',
  'تورونتو - كندا',
  'موقع دولي آخر'
];

// Initial preloaded users (Simulating a database populated with 12 existing members)
export const INITIAL_USERS: User[] = [
  // 1. Clan Supervisors (Exactly one designated supervisor for each of the 4 clans)
  {
    id: 'sup_shreim',
    name: 'الحاج أبو سليم شريم',
    role: 'supervisor',
    clan: 'شريم',
    family: 'شريم',
    phone: '0799812345',
    email: 'abusaleem.shreim@qalqilya-net.org',
    location: 'عمان - الأردن',
    country: 'الأردن',
    status: 'approved',
    createdAt: '2026-01-10'
  },
  {
    id: 'sup_nazzal',
    name: 'المختار أبو الوليد نزال',
    role: 'supervisor',
    clan: 'نزال',
    family: 'نزال',
    phone: '0799824680',
    email: 'abualwaleed.nazaal@qalqilya-net.org',
    location: 'عمان - الأردن',
    country: 'الأردن',
    status: 'approved',
    createdAt: '2026-01-12'
  },
  {
    id: 'sup_dawood',
    name: 'الشيخ أحمد عبد الرحيم داوود',
    role: 'supervisor',
    clan: 'داوود',
    family: 'داوود',
    phone: '0788735111',
    email: 'ahmad.dawood@qalqilya-net.org',
    location: 'الزرقاء - الأردن',
    country: 'الأردن',
    status: 'approved',
    createdAt: '2026-01-15'
  },
  {
    id: 'sup_zaid',
    name: 'المهندس رياض زيد',
    role: 'supervisor',
    clan: 'زيد',
    family: 'زيد',
    phone: '0777642233',
    email: 'riyad.zaid@qalqilya-net.org',
    location: 'الرصيفة - الأردن',
    country: 'الأردن',
    status: 'approved',
    createdAt: '2026-01-20'
  },

  // 2. The General Admin (المشرف العام)
  {
    id: 'admin_sys',
    name: 'أسامة محمد الهرش (المشرف العام)',
    role: 'admin',
    clan: 'شريم', // Has a clan but administers the whole site
    family: 'الهرش',
    phone: '0799001122',
    email: 'osama.alharsh@gmail.com',
    location: 'عمان - الأردن',
    country: 'الأردن',
    status: 'approved',
    createdAt: '2026-01-01'
  },

  // 3. Approved Service Providers
  {
    id: 'prov_1',
    name: 'الدكتور ياسر صوان شريم',
    role: 'provider',
    clan: 'شريم',
    family: 'صوان',
    phone: '0795551122',
    email: 'y.shreim@gmail.com',
    location: 'عمان - الجبيهة والجامعة',
    status: 'approved',
    approvedBy: 'sup_shreim',
    approvedAt: '2026-02-15',
    createdAt: '2026-02-14',
    serviceTitle: 'عيادة الدكتور ياسر لطب الأطفال الحركي والنمو',
    serviceCategory: 'طب وصحة',
    serviceDescription: 'كشفية مخفضة وعناية طبية متميزة لأطفالنا من أبناء قلقيلية وعوائلهم. خبرة تفوق 15 عاماً في مستشفيات وزارة الصحة والأردن.',
    discountPercentage: 25
  },
  {
    id: 'prov_2',
    name: 'المهندس طارق الهرش',
    role: 'provider',
    clan: 'نزال',
    family: 'الهرش',
    phone: '0786663344',
    email: 'tariq.arch@outlook.com',
    location: 'عمان - صويلح',
    status: 'approved',
    approvedBy: 'sup_nazzal',
    approvedAt: '2026-02-20',
    createdAt: '2026-02-18',
    serviceTitle: 'مكتب الهرش للتصميم المعماري والديكور الداخلي',
    serviceCategory: 'هندسة ومقاولات',
    serviceDescription: 'مخططات هندسية متكاملة، تصميم ديكورات داخلية وخارجية، إشراف على التنفيذ والتشطيب للمنازل والفلل والمحلات التجارية بنسب خصم خاصة.',
    discountPercentage: 15
  },
  {
    id: 'prov_3',
    name: 'المعلم محمود داوود',
    role: 'provider',
    clan: 'داوود',
    family: 'داوود',
    phone: '0779998877',
    email: 'm.dawood.electrician@gmail.com',
    location: 'الزرقاء - جبل طارق',
    status: 'approved',
    approvedBy: 'sup_dawood',
    approvedAt: '2026-02-22',
    createdAt: '2026-02-21',
    serviceTitle: 'داوود للكهرباء المنزلية والإنارة الحديثة',
    serviceCategory: 'صيانة وكهرباء',
    serviceDescription: 'تصليح وتأسيس تمديدات كهربائية، صيانة لوحات الكهرباء، تركيب ثريات وديكورات ليد وإنارة مخفية باحترافية وسرعة.',
    discountPercentage: 20
  },
  {
    id: 'prov_4',
    name: 'السيد أحمد عناية (أبو سنينة)',
    role: 'provider',
    clan: 'شريم',
    family: 'عناية',
    phone: '0791112223',
    email: 'anayah.iron@gmail.com',
    location: 'الرصيفة - حي الجندي',
    status: 'approved',
    approvedBy: 'sup_shreim',
    approvedAt: '2026-02-25',
    createdAt: '2026-02-24',
    serviceTitle: 'محددة المصطفى لجميع أعمال الحدادة والدرابزينات',
    serviceCategory: 'نجارة وحدادة',
    serviceDescription: 'تصنيع وتركيب أبواب الحماية، شبابيك أمان، درابزينات حديد، مظلات سيارات وقرميد بأسعار مناسبة للمجتمع المحلي.',
    discountPercentage: 10
  },
  {
    id: 'prov_5',
    name: 'الست روان ملحم',
    role: 'provider',
    clan: 'شريم',
    family: 'ملحم',
    phone: '0783332211',
    email: 'rawan.teacher@gmail.com',
    location: 'عمان - المقابلين والياسمين',
    status: 'approved',
    approvedBy: 'sup_shreim',
    approvedAt: '2026-03-02',
    createdAt: '2026-03-01',
    serviceTitle: 'تأسيس وتقوية في اللغة العربية والرياضيات للمرحلة الأساسية',
    serviceCategory: 'تعليم وتدريس',
    serviceDescription: 'دروس تقوية ومتابعة يومية وحل واجبات لطلاب الصف الأول حتى السادس الابتدائي والاهتمام الشديد بالصعوبات التعليمية.',
    discountPercentage: 30
  },
  {
    id: 'prov_6',
    name: 'الكابتن طارق المغربي الهرش',
    role: 'provider',
    clan: 'نزال',
    family: 'الهرش',
    phone: '0794123123',
    email: 'tariq.harsh.taxi@gmail.com',
    location: 'عمان - وسط البلد',
    status: 'approved',
    approvedBy: 'sup_nazzal',
    approvedAt: '2026-03-05',
    createdAt: '2026-03-04',
    serviceTitle: 'تكسي التآخي وسائق الهرش المعتمد',
    serviceCategory: 'نقل ومواصلات',
    serviceDescription: 'توصيل مشاوير عائلية، المطار، مستشفيات، وربط طلاب جامعات بأسعار مخفضة وخصم خاص مع التزام تام بالمواعيد والأدب.',
    discountPercentage: 15
  },
  {
    id: 'prov_7',
    name: 'السيد سالم زيد (أبو العز)',
    role: 'provider',
    clan: 'زيد',
    family: 'زيد',
    phone: '0770005588',
    email: 'salem.zaid@gmail.com',
    location: 'الرياض - السعودية',
    country: 'السعودية',
    status: 'approved',
    approvedBy: 'sup_zaid',
    approvedAt: '2026-03-10',
    createdAt: '2026-03-09',
    serviceTitle: 'سوبرماركت التآخي للمواد الغذائية والتموينية (سالم زيد)',
    serviceCategory: 'تجارة وبقالة',
    serviceDescription: 'كل ما يحتاجه البيت من معلبات، خضار وفواكه طازجة، ألبان وأجبان، منظفات بجودة وأسعار جملة الجملة، مع توصيل مجاني لمجتمعاتنا.',
    discountPercentage: 10
  },
  {
    id: 'prov_8',
    name: 'الحاج جمال أبو عذبة',
    role: 'provider',
    clan: 'داوود',
    family: 'أبو عذبة',
    phone: '0792225544',
    email: 'jamal.azbah@gmail.com',
    location: 'دبي - الإمارات',
    country: 'الإمارات',
    status: 'approved',
    approvedBy: 'sup_dawood',
    approvedAt: '2026-03-15',
    createdAt: '2026-03-12',
    serviceTitle: 'مصنع الأمل لإنتاج وتجارة الأكياس البلاستيكية ومواد التغليف',
    serviceCategory: 'أصحاب مصانع ومشاريع',
    serviceDescription: 'إنتاج كافة أكياس التسوق الورقية والبلاستيكية، علب الكرتون ومواد الشحن الفاخرة للشركات والمحلات بأسعار خاصة للمصانع والورش والجمعيات.',
    discountPercentage: 12
  },
  {
    id: 'prov_harsh_1',
    name: 'الأستاذ مروان الهرش',
    role: 'provider',
    clan: 'نزال',
    family: 'الهرش',
    phone: '0798881234',
    email: 'marwan.harsh@gmail.com',
    location: 'قلقيلية - فلسطين',
    country: 'فلسطين',
    status: 'approved',
    approvedBy: 'sup_nazzal',
    approvedAt: '2026-03-18',
    createdAt: '2026-03-17',
    serviceTitle: 'مركز الهرش الثقافي للغات والتقوية الدراسية',
    serviceCategory: 'تعليم وتدريس',
    serviceDescription: 'دورات لغة إنجليزية شاملة وتدريس ثانوي وبكالوريا بأسعار تفضيلية وضمان النجاح والتفوق بإشراف نخبة من أساتذة عائلة الهرش.',
    discountPercentage: 25
  },
  {
    id: 'prov_harsh_2',
    name: 'الدكتور فيصل الهرش',
    role: 'provider',
    clan: 'نزال',
    family: 'الهرش',
    phone: '0787771122',
    email: 'dr.faisal.harsh@outlook.com',
    location: 'عمان - شفا بدران',
    status: 'approved',
    approvedBy: 'sup_nazzal',
    approvedAt: '2026-03-19',
    createdAt: '2026-03-18',
    serviceTitle: 'عيادات الهرش لتجميل الأسنان وزراعتها',
    serviceCategory: 'طب وصحة',
    serviceDescription: 'تقديم العناية الفائقة بالأسنان، وزراعتها وتركيب وجوه سيراميكية فاخرة للأقارب وعائلاتنا من مدينة قلقيلية بنسب تضامنية ملموسة.',
    discountPercentage: 30
  },
  {
    id: 'prov_harsh_3',
    name: 'الدكتور اللواء الطبيب علاء محمد الهرش',
    role: 'provider',
    clan: 'نزال',
    family: 'الهرش',
    phone: '0799988111',
    email: 'dr.alaa.harsh@gmail.com',
    location: 'عمان - جبل عمان (شارع الخالدي)',
    status: 'approved',
    approvedBy: 'sup_nazzal',
    approvedAt: '2026-03-20',
    createdAt: '2026-03-19',
    serviceTitle: 'عيادة الدكتور اللواء علاء الهرش الاستشارية لجراحة الأطفال',
    serviceCategory: 'طب وصحة',
    serviceDescription: 'مستشار جراحة الأطفال والتشوهات الخلقية ورئيس اختصاص جراحة الأطفال في الخدمات الطبية الملكية سابقاً (لواء طبيب متقاعد). صُنف من مهارة وأفضل أطباء الأردن، يقدم الاستشارات والعمليات الجراحية للأطفال بخصم خاص ورعاية أخوية لأبناء قلقيلية.',
    discountPercentage: 35
  },
  {
    id: 'prov_harsh_4',
    name: 'الدكتور جهاد الهرش (نائب عميد كلية حطين)',
    role: 'provider',
    clan: 'نزال',
    family: 'الهرش',
    phone: '0795556677',
    email: 'dr.jehad.harsh@hittin.edu.jo',
    location: 'عمان - ضاحية الرشيد والمقابلين',
    status: 'approved',
    approvedBy: 'sup_nazzal',
    approvedAt: '2026-03-22',
    createdAt: '2026-03-20',
    serviceTitle: 'خدمات الإرشاد الأكاديمي وتسهيل التسجيل والمنح في كلية حطين المعتمدة',
    serviceCategory: 'تعليم وتدريس',
    serviceDescription: 'مستشار ونائب رئيس كلية حطين. يقدم المتابعة الأكاديمية المجانية لأبناء بلدته من قلقيلية لتأمين القبولات والمنح والتخفيضات المميزة عبر عمادة كلية حطين وفروعها لمساعدتهم على التفوق والنجاح ومواصلة الدراسات.',
    discountPercentage: 20
  },

  // 4. Pending Providers (Awaiting approval from their respective clan supervisors)
  {
    id: 'prov_pending_1',
    name: 'المعلم باسل بصل الهرش',
    role: 'provider',
    clan: 'نزال',
    family: 'الهرش',
    phone: '0773335555',
    email: 'basel.carpenter@yahoo.com',
    location: 'عمان - صويلح',
    status: 'pending',
    createdAt: '2026-06-10',
    serviceTitle: 'تصميم غرف النوم الخشبية والمطابخ (الهرش)',
    serviceCategory: 'نجارة وحدادة',
    serviceDescription: 'تفصيل وصيانة المطابخ، أبواب الخشب، وتحديث غرف النوم والروطان بأفضل أنواع الأخشاب السويدية والزان واللاتيه بأسعار عائلية مخفضة.',
    discountPercentage: 15
  },
  {
    id: 'prov_pending_2',
    name: 'الأستاذ خالد بصل شريم',
    role: 'provider',
    clan: 'شريم',
    family: 'بصل',
    phone: '0794446666',
    email: 'khaled.english@gmail.com',
    location: 'إربد - شارع الجامعة',
    status: 'pending',
    createdAt: '2026-06-11',
    serviceTitle: 'تمكين طلبة التوجيهي والثانوية في اللغة الإنجليزية وقواعدها',
    serviceCategory: 'تعليم وتدريس',
    serviceDescription: 'شرح مبسط لمناهج التوجيهي الوزارية، مراجعة وحل أسئلة سنوات سابقة للتأهيل لعلامات الامتياز بأسعار مشجعة جداً.',
    discountPercentage: 20
  },
  {
    id: 'prov_pending_3',
    name: 'المهندس جهاد الهرش',
    role: 'provider',
    clan: 'نزال',
    family: 'الهرش',
    phone: '0781234567',
    email: 'jehad.m@gmail.com',
    location: 'عمان - شفا بدران',
    status: 'pending',
    createdAt: '2026-06-13',
    serviceTitle: 'الهرش للأنظمة الكهروميكانيكية والطاقة المتجددة وفحص البيوت',
    serviceCategory: 'هندسة ومقاولات',
    serviceDescription: 'تقديم دراسات وبطاقات تقييم جودة البناء، وتصميم أنظمة طاقة شمسية للمباني بخصم ممتاز وتكلفة اقتصادية.',
    discountPercentage: 20
  },
 
  // 5. Seekers (طالب خدمة)
  {
    id: 'seeker_1',
    name: 'مأمون الهرش (طالب خدمة)',
    role: 'seeker',
    clan: 'نزال',
    family: 'الهرش',
    phone: '0790101111',
    email: 'mamoon.n@gmail.com',
    location: 'عمان - صويلح',
    status: 'approved',
    createdAt: '2026-03-20'
  },
  {
    id: 'seeker_2',
    name: 'آية أحمد داوود (طالبة خدمة)',
    role: 'seeker',
    clan: 'داوود',
    family: 'داوود',
    phone: '0780202222',
    email: 'aya.daoud@gmail.com',
    location: 'الزرقاء - جبل طارق',
    status: 'approved',
    createdAt: '2026-03-25'
  },
  {
    id: 'seeker_pending_1',
    name: 'صهيب شريم (طالب خدمة جديد)',
    role: 'seeker',
    clan: 'شريم',
    family: 'شريم',
    phone: '0791235555',
    email: 'suhaib@gmail.com',
    location: 'عمان - المقابلين والياسمين',
    status: 'pending',
    createdAt: '2026-06-14'
  },
  {
    id: 'seeker_pending_2',
    name: 'مجد الهرش (طالب خدمة جديد)',
    role: 'seeker',
    clan: 'نزال',
    family: 'الهرش',
    phone: '0795554321',
    email: 'majd.harsh@gmail.com',
    location: 'عمان - شفا بدران',
    status: 'pending',
    createdAt: '2026-06-15'
  }
];
 
// Initial Job Posts registered in our cooperative system
export const INITIAL_JOBS: JobPost[] = [
  {
    id: 'job_1',
    publisherId: 'prov_7', // Salem Zaid
    publisherName: 'سوبرماركت التآخي (سالم زيد)',
    publisherClan: 'زيد',
    title: 'مطلوب موظف مبيعات وتغليف وتوصيل منزلي',
    businessName: 'سوبرماركت التآخي للمواد الغذائية',
    category: 'تجارة وبقالة',
    location: 'الرصيفة - حي الجندي',
    salary: '300-350 دينار أردني (حسب الخبرة والانضباط)',
    requirements: [
      'الأولوية المطلقة لأبناء قلقيلية وعوائلهم لمساعدتهم على الرزق',
      'اللباقة واللطف التام في التعامل مع الزبائن وسكان الحي',
      'شهادة قيادة دراجة نارية أو سكوتر للتوصيل هي ميزة إضافية',
      'الأمانة والصدق الكامل في المعاملات النقدية والطلبات'
    ],
    description: 'نبحث عن شاب مجتهد للعمل معنا في إدارة واستلام البضائع وترتيب الرفوف داخل السوبرماركت في منطقة الرصيفة، إضافة لتوصيل وتغليف الطلبات الداخلية لحي الجندي. يرجى التواصل هاتفياً مباشرة.',
    phone: '0770005588',
    createdAt: '2026-06-05'
  },
  {
    id: 'job_2',
    publisherId: 'prov_8', // Jamal Abu Adbah
    publisherName: 'مصنع الأمل (جمال أبو عذبة)',
    publisherClan: 'داوود',
    title: 'مساعد مشغل آلات إنتاج بلاستيك وتغليف غرف العمليات',
    businessName: 'مصنع الأمل للأكياس البلاستيكية ومواد التغليف',
    category: 'أصحاب مصانع ومشاريع',
    location: 'الزرقاء - المنطقة الحرة / الصناعية',
    salary: '380 دينار + تكييف وتأمين طبي + مواصلات مؤمنة',
    requirements: [
      'الرغبة الجادة في التعلم والالتزام بساعات العمل (نظام فترات)',
      'القدرة الجسدية وصحة بدنية ممتازة تناسب طبيعة العمل بالمصانع والمستودعات',
      'العمر بين 18 و 32 سنة، ولا يشترط الخبرة السابقة حيث سنقوم بتدريبه مجاناً',
      'إثبات السكن في الزرقاء لسهولة استخدام باص المصنع للذهاب والعودة'
    ],
    description: 'يرغب مصنع الأمل في توظيف شباب متحمسين للعمل كمساعدين لمهندسي التشغيل في خط الإنتاج والكرتونة. بيئة عمل ممتازة وتوفر فرصة للترقية واكتساب صنعة ممتازة برواتب متناسبة جداً وزيادات سنوية.',
    phone: '0792225544',
    createdAt: '2026-06-08'
  },
  {
    id: 'job_3',
    publisherId: 'prov_4', // Ahmad Anayah
    publisherName: 'محددة المصطفى للحدادة (أحمد عناية)',
    publisherClan: 'شريم',
    title: 'فني حدادة أو مساعد فني حدادة درابزينات وسواتر',
    businessName: 'مشغل حدادة المصطفى',
    category: 'نجارة وحدادة',
    location: 'الرصيفة - حي الجندي',
    salary: '400-500 دينار (تبعاً لكفاءة اللحام والتشطيب الإبداعي)',
    requirements: [
      'فهم ومعرفة مبدئية بأصول القص واللحام والطلاء الأساسي للحديد',
      'الانضباط بالمواعيد والحرص على تسليم الأعمال للبيوت بالوقت المحدد',
      'الانتماء لأخلاق الصنعة الشريفة، ومراعاة حفظ الأمان والمجالس'
    ],
    description: 'نبحث عن معلم ذو يد ممتازة أو مساعد يريد شق طريقه الحرفي معنا في ورشة حدادة متكاملة. نقوم بتصنيع الأبواب الفاخرة والديكورات الحديدية والشبابيك. الرجاء الاتصال بأم صهيب أو المعلم أحمد.',
    phone: '0791112223',
    createdAt: '2026-06-12'
  },
  {
    id: 'job_harsh_1',
    publisherId: 'prov_harsh_1',
    publisherName: 'مركز الهرش الثقافي (مروان الهرش)',
    publisherClan: 'نزال',
    title: 'مطلب معلمات تدريس ومتابعة للمرحلة الأساسية وثانوي',
    businessName: 'مركز الهرش الثقافي',
    category: 'تعليم وتدريس',
    location: 'عمان - الجبيهة والجامعة',
    salary: '250-320 دينار أردني',
    requirements: [
      'الأولوية المطلقة لأبناء وبنات قلقيلية وعوائلهم الكريمة بالتدريس والتوظيف',
      'اللباقة والخبرة في تدريس وخصوصية اللغة العربية والإنجليزية وتأسيس الرياضة',
      'الالتزام الأخلاقي والمهني بمواعيد الحصص والمراجعات للطلبة بالمركز'
    ],
    description: 'يعلن مركز الهرش بفرعه الجديد عن حاجته لمعلمات متميزات لتدريس الطلاب بالقسمين الأساسي والمتوسط، الراتب متميز حسب الكفاءة وهنالك حوافز تشجيعية.',
    phone: '0798881234',
    createdAt: '2026-06-15'
  }
];

export const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'comp_1',
    name: 'رياض نزال (أبو الوليد)',
    phone: '0798765432',
    email: 'riyad.nazzal@yahoo.com',
    type: 'complaint',
    targetProviderId: 'prov_3',
    targetProviderName: 'داوود للكهرباء المنزلية والإنارة الحديثة',
    subject: 'خصم صيانة الكهرباء لم يطبق كاملاً',
    content: 'قمت بالتواصل مع المعلم محمود داوود لعمل صيانة للفيلا الخاصة بي، وعند الحساب طلب مبلغ 140 دينار وحصلت على خصم 10% فقط، بينما النسبة المكتوبة بالدليل هي 20% لأفراد عائلتنا الكريمة. نرجو من لجنة حمايل قلقيلية التوضيح الودي والمساعدة بلطف لتنسيق الأمر.',
    createdAt: '2026-06-12',
    status: 'pending'
  },
  {
    id: 'comp_2',
    name: 'خلدون داوود',
    phone: '0781234567',
    email: 'khaldoon.d@gmail.com',
    type: 'suggestion',
    subject: 'إنشاء صندوق تكافلي لطلاب الجامعات المتميزين',
    content: 'أقترح أن نقوم بإنشاء مبادرة علمية بتمويل من المقتدرين من أصحاب المشاريع في دليلنا، وذلك لتغطية جزء من الأقساط الجامعية للطلاب المتفوقين والذين ينحدرون من نسب عائلات قلقيلية في الأردن لتعزيز تآخينا العلمي وترسيخ المحبة.',
    createdAt: '2026-06-14',
    status: 'resolved',
    notes: 'تم دراسة هذا المقترح البناء وتكليف أ. عماد بالتدارس مع رجال الأعمال الحاضرين بمجلس الرابطة، وتم الاتفاق على إطلاق صندوق دعم مالي تشجيعي مع بداية العام الدراسي القادم.'
  }
];

export const INITIAL_SPONSORS: Sponsor[] = [
  {
    id: 'spons_1',
    name: 'مجموعة الصايغ للاستثمارات الهندسية',
    tier: 'diamond',
    logoUrl: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=120&h=120&q=80',
    websiteUrl: 'https://sayeghgroup.com',
    status: 'active',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    totalViews: 1240,
    totalClicks: 342
  },
  {
    id: 'spons_2',
    name: 'شركة دواجن ونشاطات الشنطي الغذائية',
    tier: 'diamond',
    logoUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=120&h=120&q=80',
    websiteUrl: 'https://alshanti.com',
    status: 'active',
    startDate: '2026-02-01',
    endDate: '2026-12-31',
    totalViews: 928,
    totalClicks: 219
  },
  {
    id: 'spons_3',
    name: 'شركة نزال للمقاولات العامة والإنشاءات',
    tier: 'platinum',
    logoUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=120&h=120&q=80',
    websiteUrl: 'https://nazzalconstruction.com',
    status: 'active',
    startDate: '2026-03-01',
    endDate: '2026-11-30',
    totalViews: 580,
    totalClicks: 110
  },
  {
    id: 'spons_4',
    name: 'مجمع شريم الطبي المتكامل (عيادات الرواد)',
    tier: 'gold',
    logoUrl: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=120&h=120&q=80',
    websiteUrl: 'https://shrairmedical.net',
    status: 'active',
    startDate: '2026-01-15',
    endDate: '2026-07-15',
    totalViews: 412,
    totalClicks: 75
  },
  {
    id: 'spons_5',
    name: 'سوبرماركت ووداد داوود المركزي',
    tier: 'silver',
    logoUrl: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=120&h=120&q=80',
    websiteUrl: 'https://dawoodsupermarket.com',
    status: 'active',
    startDate: '2026-05-01',
    endDate: '2026-08-01',
    totalViews: 204,
    totalClicks: 32
  },
  {
    id: 'spons_6',
    name: 'رابطة شباب آل زيد للبرمجيات',
    tier: 'bronze',
    logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=120&h=120&q=80',
    websiteUrl: 'https://alzeiddev.org',
    status: 'active',
    startDate: '2026-06-01',
    endDate: '2026-09-01',
    totalViews: 98,
    totalClicks: 14
  }
];

