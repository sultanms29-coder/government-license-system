/* ==========================================================================
   home-i18n.js — نظام اللغة (عربي ⇄ English) للصفحة الرئيسية
   - يترجم النصوص والخصائص (placeholder/title/aria-label/alt) ويتابع المحتوى
     الذي يُرسم لاحقًا عبر MutationObserver، ويعيد الأصل عند الرجوع للعربية.
   - يغيّر اللغة والاتجاه (lang/dir) على مستوى الصفحة كلها.
   - المحتوى الذي يكتبه المستخدم (أخبار، عناوين فرص…) يبقى كما أُدخل.
   ========================================================================== */
(function () {
  'use strict';
  var KEY = 'gr-platform-language';
  var D = Object.create(null);      // مطابقة نصية كاملة
  var P = [];                       // أنماط ديناميكية [RegExp, function]
  function add(o) { for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) D[k] = o[k]; }
  function pat(re, fn) { P.push([re, fn]); }
  window.__i18nAdd = add; window.__i18nPat = pat;

  add({
"منصة العلاقات العامة والحكومية": "Public & Government Relations Platform",
"شركة الأندية للرياضة": "Sports Clubs Company",
"الوقت الحالي": "Current time",
"التاريخ الميلادي": "Gregorian date",
"التاريخ الهجري": "Hijri date",
"الرياض": "Riyadh",
"● الأنظمة جاهزة للمزامنة": "● Systems ready to sync",
"إدارة العلاقات العامة والحكومية": "Public & Government Relations Department",
"الجهة المسؤولة عن الامتثال الحكومي والعلاقات المؤسسية للشركة": "Responsible for government compliance and the company’s institutional relations",
"التراخيص والامتثال": "Licensing & Compliance",
"العلاقات الحكومية": "Government Relations",
"التمثيل النظامي": "Legal Representation",
"التنسيق المؤسسي": "Institutional Coordination",
"🕌 مواقيت الصلاة — الرياض": "🕌 Prayer Times — Riyadh",
"أنظمة تشغيلية معتمدة": "Approved operating systems",
"منصة موحدة": "Unified platform",
"وصول من الجوال والكمبيوتر": "Mobile & desktop access",
"مزامنة الموظفين": "Employee synchronization",
"الأنظمة المعتمدة": "Approved Systems",
"اختر النظام المطلوب — ترتيب حسب أولوية العمل": "Select the required system — ordered by work priority",
"متابعة التراخيص الحكومية": "Government Licenses Tracking",
"متابعة المشاريع": "Projects Tracking",
"متابعة القضايا ومنصة تراضي": "Cases & Taradhi Tracking",
"متابعة العقود الإيجارية": "Lease Contracts Tracking",
"نظام الصادر والوارد": "Incoming & Outgoing Correspondence",
"متابعة الغرامات والمخالفات": "Fines & Violations Tracking",
"متابعة تحديث شموس الفروع": "Shomoos Branches Tracking",
"فتح النظام ←": "Open system →",
"الفرص والمشروعات الحكومية": "Government Opportunities & Projects",
"إعدادات المنصة": "Platform Settings",
"المظهر والألوان": "Appearance & colors",
"مزامنة كل الأنظمة": "Sync all systems",
"المساعد الذكي": "AI Assistant",
"الإصدار": "Version",
"انتقل إلى المحتوى الرئيسي": "Skip to main content",
"جارٍ التحميل…": "Loading…",
"شعار شركة الأندية للرياضة": "Sports Clubs Company logo",
"أهلًا بكم": "Welcome",
"حيّاكم الله ونوّرتوا منصة العلاقات العامة والحكومية في شركة الأندية للرياضة، ونسأل الله لكم يوم عمل موفق": "Welcome to the Public & Government Relations Platform at Sports Clubs Company. We wish you a productive working day.",
"الدخول إلى المنصة": "Enter the platform",
"البحث الشامل": "Global search",
"مركز الإشعارات": "Notification center",
"الوصول السريع": "Quick access",
"ابحث في المنصة": "Search the platform",
"الوصول السريع للأنظمة والمعلومات": "Quick access to systems and information",
"الوقت والتاريخ والطقس": "Time, date and weather",
"الساعة": "Clock",
"ساعة تناظرية": "Analog clock",
"توقيت الرياض": "Riyadh time",
"مواقيت الصلاة": "Prayer times",
"اليوم": "Today",
"متبقٍ على": "Time left until",
"الصلاة القادمة": "Next prayer",
"الفجر": "Fajr",
"الشروق": "Sunrise",
"الظهر": "Dhuhr",
"العصر": "Asr",
"الغروب": "Sunset",
"المغرب": "Maghrib",
"العشاء": "Isha",
"ص": "AM",
"م": "PM",
"التاريخ والطقس": "Date and weather",
"رمضان المبارك 🌙": "Ramadan Mubarak 🌙",
"تعذر تحميل حالة الجو — سنعيد المحاولة تلقائيًا": "Weather unavailable — retrying automatically",
"تُعنى الإدارة بإدارة العلاقة المؤسسية مع الجهات الحكومية والتنظيمية، ومتابعة التراخيص والتصاريح والمشاريع والعقود والقضايا المرتبطة بأعمال الشركة، بما يضمن استمرارية التشغيل والالتزام بالمتطلبات النظامية، ورفع كفاءة المتابعة والتنسيق بين الإدارات والفروع.": "The department manages the company’s institutional relationship with government and regulatory bodies, and follows up on licenses, permits, projects, contracts and cases related to the company’s business — ensuring operational continuity, regulatory compliance and more efficient follow-up and coordination across departments and branches.",
"إدارة الفروع والتراخيص والتنبيهات والمرفقات وسجل النشاط.": "Manage branches, licenses, alerts, attachments and the activity log.",
"الامتثال": "Compliance",
"متابعة المشاريع التنفيذية والمهام ونسب الإنجاز والمسؤوليات.": "Track executive projects, tasks, completion rates and responsibilities.",
"التنفيذ": "Execution",
"متابعة القضايا والجلسات وطلبات المصالحة والإجراءات مع صلاحيات المستخدمين.": "Track cases, hearings, conciliation requests and procedures with user permissions.",
"القانونية": "Legal",
"إدارة العقود ومواعيد الانتهاء والتجديد والمخاطر مع صلاحيات المستخدمين.": "Manage contracts, expiry and renewal dates, and risks with user permissions.",
"العقارات": "Real Estate",
"متابعة الأعمال اليومية": "Daily Work Tracking",
"متابعة مهام الفريق ونسب الإنجاز والتقييم الشهري بصورة موحدة.": "Track team tasks, completion rates and monthly evaluation in one place.",
"الإنتاجية": "Productivity",
"إدارة المراسلات الواردة والصادرة والترقيم والمتابعة والتقارير التنفيذية.": "Manage incoming and outgoing correspondence, numbering, follow-up and executive reports.",
"المراسلات": "Correspondence",
"متابعة المخالفات والاعتراضات والسداد والإغلاق وتحليل المخاطر.": "Track violations, objections, payment, closure and risk analysis.",
"المخالفات": "Violations",
"متابعة مدراء الفروع وحالات التفعيل والتحديثات المطلوبة وسجل الإجراءات.": "Track branch managers, activation status, required updates and the action log.",
"الأمن": "Security",
"إدارة خدمات المرافق": "Utilities Management",
"متابعة الكهرباء والمياه والصرف الصحي والعدادات وطلبات الخدمات.": "Track electricity, water, sewage, meters and service requests.",
"المرافق": "Utilities",
"فتح النظام": "Open system",
"جارٍ فتح النظام…": "Opening system…",
"وصول مباشر للمصادر الرسمية وحفظ المشروعات المرشحة داخل المنصة": "Direct access to official sources, and saving shortlisted projects inside the platform",
"منصة فرص": "Furas Platform",
"استعراض المواقع والفرص الاستثمارية التجارية والرياضية، ثم الانتقال مباشرة إلى صفحة الفرصة الرسمية للتقديم.": "Browse commercial and sports investment sites and opportunities, then go straight to the official opportunity page to apply.",
"عرض الفرص الرسمية": "View official opportunities",
"سجل الفرص العقارية": "Real Estate Opportunities Register",
"مفتوحة حاليًا": "Currently open",
"منصة استطلاع": "Istitlaa Platform",
"متابعة مشروعات الأنظمة واللوائح والقرارات التي قد تؤثر على نشاط المراكز والأندية الرياضية.": "Follow draft laws, regulations and decisions that may affect the activity of sports centers and clubs.",
"عرض المشروعات الرسمية": "View official drafts",
"سجل الأنظمة واللوائح": "Laws & Regulations Register",
"نبذة عن أعمال الإدارة": "About the Department",
"المهام الرئيسة": "Key Responsibilities",
"الإدارة حلقة وصل بين الشركة والجهات الحكومية": "The department is the link between the company and government bodies",
"الشركة": "The Company",
"وإداراتها وفروعها": "its departments and branches",
"العلاقات العامة": "Public Relations",
"والحكومية": "& Government",
"الجهات الحكومية": "Government bodies",
"والتنظيمية": "& regulators",
"تعمل الإدارة كحلقة وصل بين الشركة والجهات الحكومية والتنظيمية، وتدعم الإدارات التشغيلية والمشاريع والفروع في إنجاز الإجراءات الرسمية، ومعالجة التحديات النظامية، والمحافظة على سلامة الموقف التنظيمي للشركة.": "The department acts as the link between the company and government and regulatory bodies. It supports operating departments, projects and branches in completing official procedures, resolving regulatory challenges and safeguarding the company’s regulatory position.",
"التراخيص والتصاريح": "Licenses & Permits",
"الإصدار والتجديد والمتابعة.": "Issuance, renewal and follow-up.",
"المشاريع": "Projects",
"متابعة الموافقات والإجراءات الحكومية.": "Follow-up of government approvals and procedures.",
"العقود": "Contracts",
"متابعة العقود الإيجارية والمواعيد الحرجة.": "Follow-up of lease contracts and critical dates.",
"القضايا": "Cases",
"التنسيق والمتابعة عبر ناجز وتراضي.": "Coordination and follow-up through Najiz and Taradhi.",
"المخاطبات والاجتماعات والزيارات.": "Correspondence, meetings and visits.",
"التقارير": "Reports",
"مؤشرات المتابعة ورفع المستجدات للإدارة.": "Follow-up indicators and escalating updates to management.",
"الاختصاصات الرئيسية للإدارة": "Core Functions of the Department",
"التراخيص والامتثال التنظيمي": "Licensing & regulatory compliance",
"العقود والمواقع والاستثمارات": "Contracts, sites & investments",
"التمثيل النظامي وإدارة القضايا": "Legal representation & case management",
"العلاقات الحكومية والتنسيق الرسمي": "Government relations & official coordination",
"الدعم الداخلي والتنظيم المؤسسي": "Internal support & institutional organization",
"جولة داخل فروعنا": "A Tour of Our Branches",
"استعرض مرافق ومنشآت الشركة بطريقة تفاعلية": "Explore the company’s facilities interactively",
"صور فروع الشركة": "Company branch photos",
"صورة فرع 1": "Branch photo 1",
"صورة فرع 2": "Branch photo 2",
"صورة فرع 3": "Branch photo 3",
"صورة فرع 4": "Branch photo 4",
"صورة فرع 5": "Branch photo 5",
"صورة فرع 6": "Branch photo 6",
"مساحات تدريب حديثة وتجربة رياضية متكاملة": "Modern training spaces and a complete sports experience",
"استقبال احترافي وخدمة أعضاء مميزة": "Professional reception and outstanding member service",
"أجهزة متطورة ومرافق تشغيلية متكاملة": "Advanced equipment and fully integrated facilities",
"بيئة محفزة لتمارين القوة واللياقة": "A motivating environment for strength and fitness training",
"هوية نسائية عصرية ومرافق متخصصة": "A modern women’s identity with specialized facilities",
"فروع رجالية بمواصفات تشغيلية عالية": "Men’s branches with high operating standards",
"أخبار الإدارة": "Department News",
"إنجازات ومناسبات وصور ومستجدات الفريق": "Achievements, occasions, photos and team updates",
"منصة رقمية موحدة للإدارة": "A unified digital platform for the department",
"تطوير منظومة تشغيلية تجمع التراخيص والمشاريع والعقود والقضايا وشموس في مكان واحد.": "Developing an operating system that brings licenses, projects, contracts, cases and Shomoos together in one place.",
"رفع كفاءة المتابعة الحكومية": "Raising the efficiency of government follow-up",
"تعزيز التحول الرقمي وسرعة الوصول إلى المؤشرات والتقارير التنفيذية.": "Strengthening digital transformation and speeding up access to indicators and executive reports.",
"إنجاز": "Achievement",
"تطوير": "Development",
"✦ إنجاز": "✦ Achievement",
"✦ تطوير": "✦ Development",
"السابق": "Previous",
"التالي": "Next",
"من قلب أعمالنا": "From the Heart of Our Work",
"محطات وإنجازات وشراكات الإدارة": "Milestones, achievements and partnerships",
"من أعمالنا": "Our work",
"بيئة رياضية متكاملة": "A complete sports environment",
"توسع منشآت الشركة": "Expansion of company facilities",
"تعزيز الشراكات وبناء المستقبل": "Strengthening partnerships and building the future",
"فريق واحد نحو التميز": "One team toward excellence",
"قيادات الإدارة": "Department leadership",
"الهيكل التنظيمي للإدارة": "Department Organization Chart",
"الفريق الحالي": "Current team",
"الهيكل الإداري للإدارة": "Department Structure",
"إدارة العلاقات العامة والحكومية في شركة الأندية للرياضة": "Public & Government Relations Department at Sports Clubs Company",
"مدير الإدارة": "Department Director",
"مشاري الوعلان": "Meshari Al-Waalan",
"مدير القسم": "Department Manager",
"سلطان الهزازي": "Sultan Al-Hazazi",
"مشرف القسم": "Section Supervisor",
"محمد العنبر": "Mohammed Al-Anbar",
"منسق أول": "Senior Coordinator",
"متعب الغزواني": "Moteb Al-Ghazwani",
"منسق ثانٍ": "Coordinator",
"محمد العتيبي": "Mohammed Al-Otaibi",
"أخصائي قانوني": "Legal Specialist",
"فارس الحربي": "Fares Al-Harbi",
"اقتباس اليوم": "Quote of the day",
"الوقت الذي تستثمره في التنظيم يعود إليك إنجازاً.": "The time you invest in organization comes back to you as achievement.",
"التميز يبدأ من تنظيم العمل.": "Excellence begins with organized work.",
"البحث الشامل في المنصة": "Search the whole platform",
"ابحث عن نظام أو خدمة...": "Search for a system or service...",
"الفروع والتراخيص والتنبيهات": "Branches, licenses and alerts",
"المشاريع والمهام ونسب الإنجاز": "Projects, tasks and completion rates",
"العقود والمواعيد والاستحقاقات": "Contracts, dates and dues",
"المهام اليومية ونسب الإنجاز": "Daily tasks and completion rates",
"القضايا والجلسات والمصالحة": "Cases, hearings and conciliation",
"المراسلات والترقيم والمتابعة": "Correspondence, numbering and follow-up",
"المخالفات والاعتراضات والسداد": "Violations, objections and payment",
"التراخيص الحكومية": "Government Licenses",
"راجع التراخيص القريبة من الانتهاء.": "Review licenses close to expiry.",
"العقود الإيجارية": "Lease Contracts",
"تأكد من تحديث المواعيد والاستحقاقات.": "Make sure dates and dues are up to date.",
"القضايا ومنصة تراضي": "Cases & Taradhi",
"راجع الجلسات والمواعيد القادمة.": "Review upcoming hearings and appointments.",
"تحقق من المشاريع المتأخرة أو غير المحدثة.": "Check for delayed or outdated projects.",
"إغلاق الإعدادات": "Close settings",
"حماية العين": "Eye comfort",
"تقليل السطوع والضوء الأزرق": "Reduce brightness and blue light",
"تفعيل/اختبار التحقق الحيوي": "Enable / test biometric verification",
"إعداد الربط والمزامنة": "Cloud connection & sync setup",
"إدارة مستخدمي المنصة": "Manage platform users",
"تسجيل الخروج من هذا الجهاز": "Sign out of this device",
"إدارة محتوى الصفحة الرئيسية": "Homepage content management",
"الجولة والأخبار والصور وصور القيادات — لا تُفتح إلا بالرمز السري": "Tour, news, photos and leadership photos — opens only with the secret code",
"الرمز السري": "Secret code",
"الرمز السري لإدارة المحتوى": "Secret code for content management",
"دخول": "Enter",
"إدارة المحتوى": "Content management",
"إدارة الأخبار": "News management",
"إدارة الصور": "Photo management",
"إدارة صور القيادات": "Leadership photos",
"🔒 قفل أدوات الإدارة": "🔒 Lock management tools",
"سهولة القراءة والعرض": "Readability & display",
"تُحفظ على هذا الجهاز": "Saved on this device",
"تكبير النص": "Larger text",
"تباين مرتفع": "High contrast",
"تقليل الحركة": "Reduce motion",
"يشمل التغيير كل الأنظمة السبعة": "Applies to all systems",
"رسمي داكن": "Formal dark",
"ملكي بنفسجي": "Royal purple",
"محيطي": "Ocean",
"أبيض واضح": "Clear white",
"مزامنة موحّدة دفعة واحدة بدل الدخول لكل نظام على حدة": "One unified sync instead of opening each system separately",
"🔄 مزامنة كل الأنظمة الآن": "🔄 Sync all systems now",
"اختبار وضع الصلاة": "Prayer mode test",
"تشغيل تجريبي للتأكد من ظهور الشاشة وسماع الأذان دون انتظار موعد الصلاة": "A trial run to check the screen and adhan sound without waiting for prayer time",
"🕌 اختبار الأذان الآن": "🕌 Test the adhan now",
"ارفع صوت الجهاز ثم اضغط الزر. قد تحتاج للمس الشاشة مرة واحدة في iPhone.": "Turn the device volume up, then press the button. On iPhone you may need to tap the screen once.",
"تحليل محلي فوري للأنظمة والسجلات": "Instant local analysis of systems and records",
"فتح المساعد": "Open assistant",
"التقرير التنفيذي": "Executive report",
"خطة العمل": "Action plan",
"التحليل الذكي": "Smart analysis",
"إعادة الترحيب": "Replay welcome",
"كتم الصوت": "Mute sound",
"جارٍ تحميل حالة الجو…": "Loading weather…",
"صحو": "Clear",
"غائم جزئيًا": "Partly cloudy",
"غائم جزئياً": "Partly cloudy",
"غائم": "Cloudy",
"ضباب": "Fog",
"أمطار": "Rain",
"عاصفة رعدية": "Thunderstorm",
"عواصف رعدية": "Thunderstorms",
"ثلوج": "Snow",
"آخر تحديث محفوظ": "Last saved update",
"العظمى": "High",
"الصغرى": "Low",
"الإحساس": "Feels like",
"الرطوبة": "Humidity",
"الرياح": "Wind",
"حالة الطقس": "Weather",
"اقترب موعد الصلاة": "Prayer time is near",
"بعد الشروق": "After sunrise",
"الليل 🌙": "Night 🌙",
"جارٍ التحميل": "Loading",
"محاق": "New moon",
"هلال متزايد": "Waxing crescent",
"تربيع أول": "First quarter",
"أحدب متزايد": "Waxing gibbous",
"بدر": "Full moon",
"أحدب متناقص": "Waning gibbous",
"تربيع أخير": "Last quarter",
"هلال متناقص": "Waning crescent",
"يناير": "January",
"فبراير": "February",
"مارس": "March",
"أبريل": "April",
"مايو": "May",
"يونيو": "June",
"يوليو": "July",
"أغسطس": "August",
"سبتمبر": "September",
"أكتوبر": "October",
"نوفمبر": "November",
"ديسمبر": "December",
"الأحد": "Sunday",
"الاثنين": "Monday",
"الإثنين": "Monday",
"الثلاثاء": "Tuesday",
"الأربعاء": "Wednesday",
"الخميس": "Thursday",
"الجمعة": "Friday",
"السبت": "Saturday",
"محرم": "Muharram",
"صفر": "Safar",
"ربيع الأول": "Rabi I",
"ربيع الآخر": "Rabi II",
"جمادى الأولى": "Jumada I",
"جمادى الآخرة": "Jumada II",
"رجب": "Rajab",
"شعبان": "Shaban",
"رمضان": "Ramadan",
"شوال": "Shawwal",
"ذو القعدة": "Dhu al-Qadah",
"ذو الحجة": "Dhu al-Hijjah",
"حان الآن وقت الصلاة": "It is now prayer time",
"حيّ على الصلاة، حيّ على الفلاح": "Come to prayer, come to success",
"نسأل الله أن يتقبل منا ومنكم صالح الأعمال.": "May Allah accept our good deeds and yours.",
"جاري تشغيل الأذان…": "Playing the adhan…",
"تعذّر بدء الصوت تلقائيًا بسبب إعدادات المتصفح. المس الشاشة مرة واحدة لتشغيل الأذان.": "The browser blocked autoplay. Tap the screen once to play the adhan.",
"تقبل الله طاعتكم، وبارك لكم في أعمالكم.": "May Allah accept your devotion and bless your work.",
"الوقت المتبقي من الدعاء": "Time left for the supplication",
"الوقت المتبقي من الأذان": "Time left for the adhan",
"الدعاء بعد الأذان": "Supplication after the adhan",
"ردّد مع المؤذن ثم قل:": "Repeat after the muezzin, then say:",
"اللهم صلّ وسلّم على نبينا محمد": "O Allah, send prayers and peace upon our Prophet Muhammad",
"تعذّر تحميل ملف الأذان. ستغلق الشاشة تلقائيًا بعد لحظات.": "The adhan audio could not be loaded. The screen will close automatically in a moment.",
"إغلاق": "Close",
"تخطي": "Skip",
"اللهم رب هذه الدعوة التامة": "O Allah, Lord of this perfect call",
"والصلاة القائمة": "and of the prayer to be established",
"آتِ محمدًا الوسيلة والفضيلة": "grant Muhammad the intercession and the virtue",
"وابعثه مقامًا محمودًا الذي وعدته": "and raise him to the praised station You promised him",
"الله أكبر، الله أكبر": "Allah is the Greatest, Allah is the Greatest",
"أشهد أن لا إله إلا الله": "I bear witness that there is no god but Allah",
"أشهد أن محمدًا رسول الله": "I bear witness that Muhammad is the Messenger of Allah",
"حيّ على الصلاة": "Come to prayer",
"حيّ على الفلاح": "Come to success",
"لا إله إلا الله": "There is no god but Allah",
"أنت تصنع فرقًا حقيقيًا اليوم، استمر بنفس الزخم.": "You are making a real difference today — keep the momentum.",
"كل مهمة تُنجزها الآن تقرّبك خطوة من هدف أكبر.": "Every task you complete now brings you a step closer to a bigger goal.",
"وقتك وجهدك اليوم لهما قيمة حقيقية — شكرًا لجديتك.": "Your time and effort today have real value — thank you for your dedication.",
"خذ نفسًا عميقًا، أنت تسير في الاتجاه الصحيح.": "Take a deep breath — you are heading in the right direction.",
"التفاصيل الصغيرة التي تتقنها هي ما يصنع الفرق الكبير.": "The small details you master make the big difference.",
"استمرارك وتركيزك اليوم أمر يُحتذى به.": "Your persistence and focus today are an example to follow.",
"إنجازك حتى الآن يستحق التقدير، تابع بثقة.": "Your progress so far deserves appreciation — carry on with confidence.",
"فريقك يعتمد عليك، وأنت في المكان الصحيح تمامًا.": "Your team relies on you, and you are exactly where you should be.",
"لحظة تركيز بسيطة الآن تُوفر عليك جهدًا مضاعفًا لاحقًا.": "A moment of focus now saves you double the effort later.",
"أنت أقرب لإنهاء يومك بنجاح مما تظن.": "You are closer to finishing your day successfully than you think.",
"جودة عملك تتحدث عنك، واصل بنفس الإتقان.": "The quality of your work speaks for you — keep up the same excellence.",
"لا بأس بأخذ استراحة قصيرة — عقل مرتاح يُنجز أكثر.": "A short break is fine — a rested mind achieves more.",
"شكرًا لالتزامك، هذا ما يجعل العمل يسير بسلاسة.": "Thank you for your commitment — it keeps work running smoothly.",
"كل يوم عمل جيد هو لبنة في مسار مهني أفضل.": "Every good workday is a building block toward a better career.",
"أنت جزء أساسي من نجاح هذه الإدارة.": "You are an essential part of this department’s success.",
"وجودك في الفريق يصنع فرقًا، لا تنسَ هذا.": "Your presence on the team makes a difference — never forget that.",
"وجودك في الفريق يصنع فرقًا، لا تنسَ هذا": "Your presence on the team makes a difference — never forget that",
"مساعد الإدارة": "Management assistant",
"الذكاء الاصطناعي": "AI",
"فتح أدوات الذكاء الاصطناعي": "Open AI tools",
"مساعد الإدارة الذكي": "Smart Management Assistant",
"محلي • تحليل الأنظمة والسجلات": "Local • systems and records analysis",
"سجل محلل": "records analyzed",
"مخاطر عالية": "high risks",
"متأخرة": "overdue",
"مرحبًا، أستطيع تحليل الأنظمة وترتيب المخاطر وتقديم توصيات عملية وخطة عمل يومية.": "Hello! I can analyze the systems, rank risks, and provide practical recommendations and a daily action plan.",
"ما توصياتك اليوم؟": "What do you recommend today?",
"توصيات المخالفات": "Violations recommendations",
"افتح لوحة التحليل": "Open analysis panel",
"مثال: حلل العقود أو اعرض ما ينتهي خلال 30 يومًا": "Example: analyze contracts, or show what expires within 30 days",
"إرسال": "Send",
"اكتب أمرك، مثل: حلل المخالفات أو ما أهم الأعمال اليوم؟": "Type your request, e.g. “analyze violations” or “what are today’s top tasks?”",
"جاري فتح نظام": "Opening system",
"لوحة القرار التنفيذي": "Executive Decision Board",
"مؤشر المخاطر": "Risk index",
"نسبة الإقفال": "Closure rate",
"جودة البيانات": "Data quality",
"مواعيد خلال 30 يومًا": "Deadlines within 30 days",
"الملخص التنفيذي": "Executive summary",
"قرارات مقترحة": "Suggested decisions",
"ملخص الأنظمة": "Systems summary",
"أعلى السجلات أولوية": "Highest-priority records",
"لا توجد مخاطر واضحة.": "No clear risks.",
"طباعة التقرير التنفيذي": "Print executive report",
"التقرير التنفيذي الذكي": "Smart Executive Report",
"خطة العمل الذكية": "Smart Action Plan",
"إجمالي التوصيات": "Total recommendations",
"طباعة خطة العمل": "Print action plan",
"لا توجد توصيات حاليًا.": "No recommendations at the moment.",
"الأولوية": "Priority",
"النظام": "System",
"الإجراء المقترح": "Suggested action",
"المسؤول/الموعد": "Owner / deadline",
"عاجل": "Urgent",
"مهم": "Important",
"متابعة": "Follow-up",
"تحسين": "Improvement",
"الأنظمة": "Systems",
"السجلات": "Records",
"مفتوح": "Open",
"مغلق": "Closed",
"عالي": "High",
"متأخر": "Overdue",
"أهم القرارات": "Key decisions",
"لا توجد توصيات.": "No recommendations.",
"إدارة محتوى الواجهة": "Front Page Content Management",
"العنوان الأساسي للقسم": "Section main title",
"اكتب العنوان الأساسي الذي تريده": "Enter the main title you want",
"العنوان الفرعي": "Subtitle",
"اكتب العنوان الفرعي الذي تريده": "Enter the subtitle you want",
"عنوان الفيديو": "Video title",
"رابط فيديو MP4": "MP4 video link",
"اختيار فيديو من الجهاز": "Choose a video from your device",
"صور الواجهة": "Front page photos",
"يمكنك إضافة عدد غير محدود من الصور، واستبدال أي صورة من جهازك أو برابط خارجي، مع تعديل العنوان والجملة الفرعية. جميع التغييرات تُزامن تلقائياً.": "You can add an unlimited number of photos and replace any photo from your device or an external link, and edit the title and subtitle. All changes sync automatically.",
"+ إضافة صورة أخرى": "+ Add another photo",
"حفظ ومزامنة المحتوى للجميع": "Save and sync content for everyone",
"إدارة أخبار الإدارة": "Department News Management",
"عنوان الخبر": "News title",
"تفاصيل الخبر": "News details",
"شهادة": "Certificate",
"مناسبة": "Occasion",
"مولود": "Newborn",
"اجتماع": "Meeting",
"صورة الخبر (اختيارية — بدونها تظهر بطاقة ملوّنة حسب النوع)": "News photo (optional — without it a colored card is shown by type)",
"إضافة الخبر": "Add news",
"حذف": "Delete",
"تعديل": "Edit",
"إدارة معرض الصور": "Photo Gallery Management",
"عدد الصور مفتوح — يمكنك إضافة ما تحتاجه من الصور دون حد ثابت.": "No fixed limit — add as many photos as you need.",
"عنوان الصورة": "Photo title",
"رابط صورة خارجي (اختياري)": "External image link (optional)",
"صورة عرضية": "Landscape photo",
"صورة طولية": "Portrait photo",
"صورة مربعة": "Square photo",
"اختيار صورة من الجوال أو الكمبيوتر": "Choose a photo from your phone or computer",
"اختر صورة مرفقة": "Choose an attached photo",
"المسبح": "Pool",
"واجهة النادي": "Club facade",
"الشراكات": "Partnerships",
"فريق العمل": "Work team",
"فرع 1": "Branch 1",
"فرع 2": "Branch 2",
"فرع 3": "Branch 3",
"فرع 4": "Branch 4",
"فرع 5": "Branch 5",
"فرع 6": "Branch 6",
"إضافة الصورة": "Add photo",
"تتم مزامنة صور «من قلب أعمالنا» تلقائياً لجميع الأجهزة بعد الحفظ.": "“From the Heart of Our Work” photos sync automatically to all devices after saving.",
"إدارة صور القيادات والفريق": "Leadership & Team Photos",
"تُضغط كل صورة تلقائياً ثم تُرفع إلى التخزين السحابي وتظهر لجميع المستخدمين. تبقى الصورة محفوظة عند تحديث ملفات المنصة.": "Each photo is compressed automatically, uploaded to cloud storage and shown to all users. Photos are preserved when platform files are updated.",
"إضافة عضو جديد": "Add a new member",
"الاسم": "Name",
"المسمى الوظيفي": "Job title",
"صورة (اختياري)": "Photo (optional)",
"إضافة": "Add",
"الصورة الأساسية": "Main photo",
"اختيار صورة": "Choose photo",
"الصور مرتبطة بالمزامنة المركزية للصفحة الرئيسية.": "Photos are linked to the homepage central sync.",
"ربط الصفحة الرئيسية بسوبر بيس": "Connect the homepage to Supabase",
"حفظ واختبار الاتصال": "Save and test connection",
"فصل الربط على هذا الجهاز": "Disconnect on this device",
"تعذر الاتصال: افتح أحد الأنظمة العاملة مرة واحدة ثم أعد المحاولة": "Connection failed: open one of the working systems once, then try again",
"يمكنك استخدام رابط فيديو مباشر، أو رفع فيديو من الجهاز إلى تخزين Supabase عند تفعيل مساحة": "You can use a direct video link, or upload a video from your device to Supabase storage when the storage space is enabled",
". لا يتم حفظ الفيديو كـ Base64 داخل المتصفح حفاظاً على سرعة واستقرار الدخول.": ". The video is not stored as Base64 in the browser, to keep sign-in fast and stable.",
"يستعيد النظام إعداد Supabase العامل تلقائياً من أنظمة التراخيص أو المشاريع أو العقود أو القضايا. لا تحتاج إلى نسخ مفتاح جديد إذا كانت المزامنة تعمل في أحدها. مساعدة العمل ثابتة:": "The system restores the working Supabase setup automatically from the licenses, projects, contracts or cases systems. You do not need to copy a new key if sync works in any of them. The workspace is fixed:",
"يستعيد النظام إعداد Supabase العامل تلقائياً من أنظمة التراخيص أو المشاريع أو العقود أو القضايا. لا تحتاج إلى نسخ مفتاح جديد إذا كانت المزامنة تعمل في أحدها. مساحة العمل ثابتة:": "The system restores the working Supabase setup automatically from the licenses, projects, contracts or cases systems. You do not need to copy a new key if sync works in any of them. The workspace is fixed:",
"الشعار": "Logo",
"تسجيل الدخول الآمن": "Secure sign-in",
"اسم مدير النظام": "System administrator name",
"البريد الإلكتروني": "Email",
"اسم المستخدم": "Username",
"كلمة مرور مدير النظام": "System administrator password",
"إنشاء حساب مدير النظام": "Create system administrator account",
"كلمة المرور": "Password",
"حفظ الدخول على هذا الجهاز": "Keep me signed in on this device",
"نسيت كلمة المرور؟": "Forgot your password?",
"عرض الصورة": "View image",
"الاستخدام الداخلي المصرح به فقط": "Authorized internal use only",
"الخصوصية والأمن مسؤولية مشتركة": "Privacy and security are a shared responsibility",
"العودة للأعلى": "Back to top",
"بحث سريع (Ctrl+K)": "Quick search (Ctrl+K)",
"بحث سريع": "Quick search",
"سجل المنصة": "Platform register",
"الفرص الاستثمارية والعقارية المتاحة في منصة فرص — لكل فرصة موعد إغلاق وعدّاد مباشر.": "Investment and real-estate opportunities available on the Furas platform — each has a closing date and a live countdown.",
"مشروعات الأنظمة واللوائح المطروحة في منصة استطلاع — لكل مشروع مهلة لإبداء الملاحظات.": "Draft laws and regulations published on the Istitlaa platform — each has a deadline for submitting comments.",
"فتح منصة فرص": "Open Furas Platform",
"فتح منصة استطلاع": "Open Istitlaa Platform",
"إضافة فرصة": "Add opportunity",
"إضافة مشروع لائحة": "Add draft regulation",
"فرص مفتوحة": "Open opportunities",
"مشروعات مفتوحة": "Open drafts",
"تغلق خلال 7 أيام": "Closing within 7 days",
"أقرب موعد": "Nearest deadline",
"إجمالي المسجّل": "Total registered",
"الكل": "All",
"مفتوحة": "Open",
"تغلق قريبًا": "Closing soon",
"مغلقة / منتهية": "Closed / expired",
"لا توجد عناصر في هذا التصنيف.": "No items in this category.",
"لا يوجد شيء مسجّل بعد.": "Nothing registered yet.",
"أضف أول فرصة": "Add the first opportunity",
"أضف أول مشروع لائحة": "Add the first draft regulation",
"بداية أسبوع جديد": "A new week begins",
"تذكير أسبوعي بمتابعة المنصتين الحكوميتين": "Weekly reminder to check the two government platforms",
"لا تنسَ الاطلاع على الفرص المتاحة": "Don’t forget to check the available opportunities",
"لا تنسَ الاطلاع على آخر الأنظمة واللوائح": "Don’t forget to check the latest laws and regulations",
"تم الاطلاع": "Mark as reviewed",
"✓ تم الاطلاع": "✓ Reviewed",
"قيد الدراسة": "Under study",
"مرشّحة للتقديم": "Shortlisted to apply",
"تم التقديم": "Applied",
"استُبعدت": "Excluded",
"تم إبداء الملاحظات": "Comments submitted",
"لا تأثير علينا": "No impact on us",
"صدرت": "Issued",
"تم التعامل معها": "Handled",
"انتهى الموعد": "Deadline passed",
"بلا موعد": "No deadline",
"يغلق اليوم": "Closes today",
"انتهى": "Ended",
"يوم": "days",
"ساعة": "hrs",
"دقيقة": "min",
"ثانية": "sec",
"منتهية": "Expired",
"مغلقة": "Closed",
"بداية الاستطلاع": "Consultation start",
"انتهت فترة الملاحظات": "Comment period ended",
"غير محدد": "Not specified",
"فتح الرابط": "Open link",
"آخر موعد للتقديم": "Application deadline",
"آخر موعد لإبداء الملاحظات": "Comment deadline",
"اسم الفرصة": "Opportunity name",
"عنوان المشروع / اللائحة": "Draft / regulation title",
"المدينة": "City",
"نوع الفرصة": "Opportunity type",
"تجاري / رياضي …": "Commercial / sports …",
"المساحة": "Area",
"الجهة المصدرة": "Issuing entity",
"التأثير علينا": "Impact on us",
"عالٍ": "High",
"متوسط": "Medium",
"منخفض": "Low",
"تاريخ بداية الفتح": "Opening date",
"الحالة": "Status",
"رابط (اختياري)": "Link (optional)",
"ملاحظات": "Notes",
"حفظ": "Save",
"إلغاء": "Cancel",
"أدخل الاسم والموعد.": "Enter the name and deadline.",
"تاريخ البداية يجب أن يسبق الموعد النهائي.": "The start date must be before the deadline.",
"الرابط يجب أن يبدأ بـ https://": "The link must start with https://",
"حذف هذا العنصر نهائيًا؟": "Delete this item permanently?",
"لا مواعيد قادمة": "No upcoming deadlines",
"فرصة": "Opportunity",
"مشروع لائحة": "Draft regulation",
"مشروع": "Project",
"التأثير:": "Impact:",
"أدخل الرمز السري.": "Enter the secret code.",
"رمز غير صحيح. تم إيقاف المحاولات لمدة دقيقة.": "Incorrect code. Attempts are paused for one minute.",
"تعذّر التحقق على هذا المتصفح. افتح المنصة عبر رابطها الآمن (https).": "Verification is unavailable in this browser. Open the platform through its secure (https) link.",
"اسم الفرع": "Branch name",
"الموضوع": "Subject",
"الرقم": "Number",
"تنبيه": "Notice",
"يغلق قريبًا": "Closing soon",
"العنوان الأساسي للصورة": "Photo main title",
"الجملة الصغيرة أسفل العنوان": "Short line under the title",
"اختيار صورة من الجهاز": "Choose a photo from your device",
"حذف الصورة": "Delete photo",
"الصور الحالية متزامنة تلقائياً مع الصفحة الرئيسية لجميع المستخدمين": "Current photos sync automatically to the homepage for all users",
"الصور الحالية مرتبطة بالمزامنة المركزية وتظهر لجميع المستخدمين": "Current photos are linked to the central sync and appear to all users",
"دخول اضطراري للمدير": "Emergency administrator access",
"أهم القرارات المقترحة:": "Key suggested decisions:",
"غير مصنف": "Uncategorized",
"استكمال حالات السجلات": "Complete record statuses",
"استكمل خانة الحالة لتصبح التقارير والتوصيات أكثر دقة.": "Fill in the status field so reports and recommendations become more accurate.",
"مراجعة السجلات المحتمل تكرارها": "Review possible duplicate records",
"راجع الأرقام المرجعية وأسماء الفروع قبل حذف أو دمج أي سجل.": "Check reference numbers and branch names before deleting or merging any record.",
"راجع السجل وحدد المسؤول والموعد والإجراء التالي ثم حدّث الحالة.": "Review the record, identify the owner, deadline and next step, then update the status.",
"حدّث نسبة الإنجاز، وحدد سبب التأخير والجهة المسؤولة وتاريخ الإغلاق المستهدف.": "Update the completion rate, and identify the cause of delay, the responsible party and the target closing date.",
"ابدأ إجراء التجديد فورًا، وتحقق من سبب التأخير والمستندات الناقصة.": "Start the renewal procedure immediately and check the cause of delay and missing documents.",
"جهّز متطلبات التجديد وحدد مسؤول المتابعة قبل موعد الانتهاء.": "Prepare the renewal requirements and assign a follow-up owner before the expiry date.",
"راجع الوضع التعاقدي والإشعارات والدفعات، وارفع الحالة للمسؤول المختص.": "Review the contractual position, notices and payments, and escalate to the responsible officer.",
"راجع شروط التجديد أو الإنهاء والالتزامات المالية قبل الموعد.": "Review renewal or termination terms and financial obligations before the deadline.",
"راجع آخر إجراء وموعد الجلسة والمستندات المطلوبة، وحدد الإجراء القانوني التالي.": "Review the latest action, the hearing date and required documents, and decide the next legal step.",
"تحقق من مهلة الاعتراض أو السداد، واربط المخالفة بالإجراء التصحيحي والمستند المؤيد.": "Check the objection or payment deadline, and link the violation to the corrective action and supporting document.",
"تحقق من الرد المطلوب والجهة المسؤولة وموعد الإقفال، ثم وثّق نتيجة المتابعة.": "Check the required reply, the responsible party and the closing date, then document the follow-up result.",
"راجع اكتمال التسجيل والتحديثات المطلوبة، وتأكد من إقفال الملاحظة لدى الجهة المختصة.": "Check registration completeness and required updates, and confirm the remark is closed with the competent authority.",
"أنشئ خطة إقفال أسبوعية، ووزع السجلات على المسؤولين حسب الأولوية.": "Create a weekly closure plan and distribute the records among owners by priority.",
"اعقد مراجعة مركزة للسجلات عالية الخطورة وحدد مالكًا لكل إجراء.": "Hold a focused review of high-risk records and assign an owner to each action.",
"لا توجد توصيات واضحة حاليًا بناءً على البيانات المحلية المتاحة.": "There are no clear recommendations at the moment based on the available local data.",
"لا توجد بيانات محلية واضحة لهذا النظام حاليًا.": "There is no clear local data for this system at the moment.",
"هذا التحليل أداة مساعدة محلية، ولا يغني عن اعتماد الإدارة المختصة أو المراجعة القانونية.": "This analysis is a local aid and does not replace approval by the competent department or legal review.",
"التوصيات آلية مساعدة، ويجب مراجعتها واعتمادها من المسؤول المختص قبل التنفيذ.": "Recommendations are automated aids and must be reviewed and approved by the responsible officer before implementation.",
"هذه توصيات آلية مساعدة وتتطلب مراجعة واعتمادًا بشريًا.": "These are automated recommendations and require human review and approval.",
"تنبيه: التقرير آلي محلي لدعم القرار ويتطلب مراجعة بشرية.": "Note: this is an automated local report to support decisions and requires human review.",
"التوصيات ذات الأولوية:": "Priority recommendations:",
"توصيات": "Recommendations",
"أبرز الأولويات:": "Top priorities:",
"أبرز البيانات:": "Key data:",
"تم فتح لوحة القرار التنفيذي.": "The executive decision board has been opened.",
"التراخيص": "Licenses",
"القضايا والمشاريع": "Cases & projects",
"الصادر والوارد": "Incoming & Outgoing",
"شموس": "Shomoos",
"خلال 30 يومًا": "Within 30 days",
"أهم الأولويات": "Top priorities",
"📨 الصادر والوارد": "📨 Incoming & Outgoing",
"📋 التراخيص": "📋 Licenses",
"📁 المشاريع": "📁 Projects",
"⚖️ القضايا": "⚖️ Cases",
"📄 العقود": "📄 Contracts",
"🏢 العقود": "🏢 Contracts",
"⚠️ المخالفات": "⚠️ Violations",
"☀️ شموس": "☀️ Shomoos",
"🏛️ الفرص والمشروعات الحكومية": "🏛️ Government Opportunities & Projects",
"سجل": "record",
"سجلات": "records",
"السجل:": "Record:",
"النظام:": "System:",
"الحالة:": "Status:",
"الإجراء المقترح:": "Suggested action:",
"إنجازك اليوم يصنع فرق الإدارة غداً": "Your achievement today makes the department’s difference tomorrow",
"زميلنا": "our colleague",
"مركز التقارير الموحّد": "Unified Reports Center",
"لوحة تنفيذية حيّة لأعمال الإدارة، وجهّز تقريرك بخطوات واضحة لأي فترة، وصدّره ملف PDF أو Word أو Excel.": "A live executive dashboard of the department’s work — build your report in clear steps for any period and export it as PDF, Word or Excel."
});

    /* ---- أنماط ديناميكية (تواريخ، أوقات، عدّادات) ---- */
  var DIG = '٠١٢٣٤٥٦٧٨٩';
  function ld(s) { return String(s).replace(/[٠-٩]/g, function (d) { return DIG.indexOf(d); }).replace(/[\u200e\u200f]/g, '').replace(/٫/g, '.').replace(/،/g, ','); }
  function pl(n, w) { n = +ld(n); return n + ' ' + w + (n === 1 ? '' : 's'); }
  function alt(o) { return Object.keys(o).sort(function (a, b) { return b.length - a.length; }).join('|'); }
  var MON = { 'يناير': 'January', 'فبراير': 'February', 'مارس': 'March', 'أبريل': 'April', 'مايو': 'May', 'يونيو': 'June', 'يوليو': 'July', 'أغسطس': 'August', 'سبتمبر': 'September', 'أكتوبر': 'October', 'نوفمبر': 'November', 'ديسمبر': 'December' };
  var HMON = { 'محرم': 'Muharram', 'صفر': 'Safar', 'ربيع الأول': 'Rabi I', 'ربيع الآخر': 'Rabi II', 'جمادى الأولى': 'Jumada I', 'جمادى الآخرة': 'Jumada II', 'رجب': 'Rajab', 'شعبان': 'Shaban', 'رمضان': 'Ramadan', 'شوال': 'Shawwal', 'ذو القعدة': 'Dhu al-Qadah', 'ذو الحجة': 'Dhu al-Hijjah' };
  var WD = { 'الأحد': 'Sunday', 'الاثنين': 'Monday', 'الإثنين': 'Monday', 'الثلاثاء': 'Tuesday', 'الأربعاء': 'Wednesday', 'الخميس': 'Thursday', 'الجمعة': 'Friday', 'السبت': 'Saturday' };
  var PN = { 'الفجر': 'Fajr', 'الظهر': 'Dhuhr', 'العصر': 'Asr', 'المغرب': 'Maghrib', 'العشاء': 'Isha' };
  var PEOPLE = { 'سلطان': 'Sultan', 'مشاري': 'Meshari', 'محمد': 'Mohammed', 'متعب': 'Moteb', 'فارس': 'Fares' };
  function nm(n) { return D[n] || PEOPLE[n] || n; }
  var N = '[\\d٠-٩]+', Mo = '(' + alt(MON) + ')', Hm = '(' + alt(HMON) + ')', Wd = '(' + alt(WD) + ')';
  pat(/^[\d٠-٩:\/.\-\u200e\u200f ]+$/, function (s) { return ld(s).replace(/\s+/g, ' '); });
  pat(new RegExp('^([\\d٠-٩]{1,2}:[\\d٠-٩]{2}(?::[\\d٠-٩]{2})?)\\s*(ص|م)$'), function (a, t, ap) { return ld(t) + ' ' + (ap === 'ص' ? 'AM' : 'PM'); });
  pat(new RegExp('^' + Wd + '[،,]\\s*(' + N + ') ' + Mo + ' (' + N + ')(?: م)?$'), function (a, w, d, m, y) { return WD[w] + ', ' + ld(d) + ' ' + MON[m] + ' ' + ld(y); });
  pat(new RegExp('^(' + N + ') ' + Mo + ' (' + N + ')(?: م)?$'), function (a, d, m, y) { return ld(d) + ' ' + MON[m] + ' ' + ld(y); });
  pat(new RegExp('^(' + N + ') ' + Hm + ' (' + N + ')(?: هـ)?$'), function (a, d, m, y) { return ld(d) + ' ' + HMON[m] + ' ' + ld(y) + ' AH'; });
  pat(new RegExp('^(' + N + ') ' + Mo + '$'), function (a, d, m) { return ld(d) + ' ' + MON[m]; });
  pat(/^الإصدار ([\d.]+)(?: — .*)?$/, function (a, v) { return 'Version ' + v; });
  pat(/^باقي على (الغروب|المغرب|الفجر|الظهر|العصر|العشاء|الشروق) (\d+)س (\d+)د$/, function (a, p, h, m) { return (PN[p] || 'Sunset') + ' in ' + h + 'h ' + m + 'm'; });
  pat(/^دخل وقت (الفجر|الظهر|العصر|المغرب|العشاء)$/, function (a, p) { return PN[p] + ' time has begun'; });
  pat(/^حان الآن وقت صلاة (الفجر|الظهر|العصر|المغرب|العشاء)$/, function (a, p) { return 'It is now time for ' + PN[p] + ' prayer'; });
  pat(/^(\d+)س (\d+)د$/, function (a, h, m) { return h + 'h ' + m + 'm'; });
  pat(/^(\d+) يوم$/, function (a, n) { return pl(n, 'day'); });
  pat(/^(\d+) صورة(?: — العدد مفتوح)?$/, function (a, n) { return pl(n, 'photo') + (/مفتوح/.test(a) ? ' — no fixed limit' : ''); });
  pat(/^(\d+) كم\/س$/, function (a, n) { return n + ' km/h'; });
  pat(/^الخبر (\d+)$/, function (a, n) { return 'News item ' + n; });
  pat(/^أقرب موعد بعد (\d+) يوم$/, function (a, n) { return 'Next deadline in ' + pl(n, 'day'); });
  pat(/^تنتهي بعد (\d+) يوم$/, function (a, n) { return 'Ends in ' + pl(n, 'day'); });
  pat(/^(\d+) تغلق خلال 7 أيام$/, function (a, n) { return n + ' closing within 7 days'; });
  pat(/^(منصة فرص|منصة استطلاع) · (\d+) (فرصة|مشروع) مفتوح$/, function (a, p, n, k) { return (p === 'منصة فرص' ? 'Furas Platform' : 'Istitlaa Platform') + ' · ' + n + ' open ' + (k === 'فرصة' ? (+n === 1 ? 'opportunity' : 'opportunities') : (+n === 1 ? 'draft' : 'drafts')); });
  pat(/^(?:فتح|أضف أول|إضافة) (.+)$/, function (a, rest) { var t = tr(rest); var v = /^فتح/.test(a) ? 'Open ' : /^أضف/.test(a) ? 'Add the first ' : 'Add '; return t ? v + (/^Add/.test(v) ? t.toLowerCase() : t) : null; });
  pat(/^المساحة: (.+)$/, function (a, x) { return 'Area: ' + x; });
  pat(/^الجهة: (.+)$/, function (a, x) { return 'Entity: ' + x; });
  pat(/^(?:التأثير|الحالة|المدينة): (.+)$/, function (a, x) { var l = a.split(':')[0]; return ({ 'التأثير': 'Impact', 'الحالة': 'Status', 'المدينة': 'City' })[l] + ': ' + (tr(x) || x); });
  pat(/^طاب يومك يا (.+?) 👋$/, function (a, n) { return 'Have a great day, ' + nm(n) + ' 👋'; });
  pat(/^([^،]{2,24})، (.+)$/, function (a, n, rest) { var t = D[rest]; if (!t) { var r2 = tr(rest); t = r2; } return t ? nm(n) + ', ' + t.charAt(0).toLowerCase() + t.slice(1) : null; });
  /* ---- المساعد الذكي والتقارير ---- */
  var SYS = { 'التراخيص': 'Licenses', 'المشاريع': 'Projects', 'القضايا': 'Cases', 'العقود': 'Contracts', 'شموس': 'Shomoos', 'المخالفات': 'Violations', 'الصادر والوارد': 'Incoming & Outgoing', 'الفرص والمشروعات الحكومية': 'Government Opportunities & Projects' };
  function sn(x) { return SYS[x] || tr(x) || x; }
  pat(/^(\d+) (فرصة|مشروع) مفتوح$/, function (a, n, k) { return n + ' open ' + (k === 'فرصة' ? (+n === 1 ? 'opportunity' : 'opportunities') : (+n === 1 ? 'draft' : 'drafts')); });
  pat(new RegExp('^(' + N + ') صورة(?: — العدد مفتوح)?$'), function (a, n) { return pl(n, 'photo') + (/مفتوح/.test(a) ? ' — no fixed limit' : ''); });
  pat(/^(الوقت المتبقي من (?:الأذان|الدعاء)) (\d+:\d+)$/, function (a, w, t) { return (/الأذان/.test(w) ? 'Time left for the adhan ' : 'Time left for the supplication ') + t; });
  pat(/^ملخص ذكي محلي للإدارة العليا — الإصدار (.+)$/, function (a, v) { return 'Local smart summary for senior management — version ' + v; });
  pat(/^توصيات محلية مرتبة حسب الأولوية — الإصدار (.+)$/, function (a, v) { return 'Local recommendations ordered by priority — version ' + v; });
  pat(/^تم تحليل (\d+) سجلًا محليًا\. مؤشر المخاطر (\d+)%، ونسبة الإقفال (\d+)%، وجودة البيانات التقديرية (\d+)%\.$/, function (a, n, r, c, q) { return n + ' local records analyzed. Risk index ' + r + '%, closure rate ' + c + '%, estimated data quality ' + q + '%.'; });
  pat(/^أعلى تركّز للمخاطر في (.+) بواقع (\d+) سجلات عالية و(\d+) متأخرة\.$/, function (a, s, h, o) { return 'Highest risk concentration is in ' + sn(s) + ': ' + h + ' high-risk and ' + o + ' overdue records.'; });
  pat(/^أفضل أداء إقفالي حاليًا في (.+)\.$/, function (a, s) { return 'Best closure performance currently: ' + sn(s) + '.'; });
  pat(/^(\d+)\. (.+?): (.+)$/, function (a, i, t, r) { var x = tr(r); return x ? i + '. ' + t + ': ' + x : null; });
  pat(/^(\d+) سجل$/, function (a, n) { return pl(n, 'record'); });
  pat(/^(مفتوح|مغلق|عالي|متأخر) (\d+)$/, function (a, k, n) { return ({ 'مفتوح': 'Open', 'مغلق': 'Closed', 'عالي': 'High', 'متأخر': 'Overdue' })[k] + ' ' + n; });
  pat(/^تاريخ مستحق أو منتهي منذ (\d+) يومًا$/, function (a, n) { return 'Due or expired ' + pl(n, 'day') + ' ago'; });
  pat(/^موعد خلال (\d+) أيام$/, function (a, n) { return 'Due within ' + pl(n, 'day'); });
  pat(/^ارتفاع السجلات المتأخرة في (.+)$/, function (a, s) { return 'Rising overdue records in ' + sn(s); });
  pat(/^ارتفاع المخاطر في (.+)$/, function (a, s) { return 'Rising risks in ' + sn(s); });
  pat(/^يوجد (\d+) سجلات متأخرة تحتاج معالجة جماعية\.$/, function (a, n) { return 'There are ' + n + ' overdue records that need batch handling.'; });
  pat(/^يوجد (\d+) سجلات عالية الخطورة\.$/, function (a, n) { return 'There are ' + n + ' high-risk records.'; });
  pat(/^يوجد (\d+) سجلًا دون حالة واضحة\.$/, function (a, n) { return 'There are ' + n + ' records without a clear status.'; });
  pat(/^يوجد (\d+) سجلًا يحتمل التكرار\.$/, function (a, n) { return 'There are ' + n + ' records that may be duplicates.'; });
  pat(/^(.+?): (\d+) سجلًا، المفتوح (\d+)، المغلق (\d+)، عالي الخطورة (\d+)، متأخر (\d+)، وقريب خلال 30 يومًا (\d+)\.$/, function (a, s, t, o, c, h, v, u) { return sn(s) + ': ' + t + ' records, ' + o + ' open, ' + c + ' closed, ' + h + ' high-risk, ' + v + ' overdue, ' + u + ' due within 30 days.'; });
  pat(/^([^\w\s]{1,3}) ?(التراخيص|المشاريع|القضايا|العقود|شموس|المخالفات|الصادر والوارد)$/, function (a, e, s) { return e + ' ' + SYS[s]; });
  pat(/^مرحباً (.+)$/, function (a, n) { return 'Welcome, ' + nm(n); });


  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  var AR = /[\u0600-\u06FF]/;
  function flip(x) { return x.replace(/\u2190/g, '\u2192').replace(/\u2039/g, '\u203A').replace(/\u00AB/g, '\u00BB'); }
  function core(s) {
    if (D[s] !== undefined) return D[s];
    for (var i = 0; i < P.length; i++) { var m = P[i][0].exec(s); if (m) { var r = P[i][1].apply(null, m); if (r != null) return r; } }
    var dl = [' · ', ' — ', ' • ', ' | ']; 
    for (var j = 0; j < dl.length; j++) {
      if (s.indexOf(dl[j]) > 0) {
        var parts = s.split(dl[j]), ok = true, out = parts.map(function (p) { if (!AR.test(p)) return p; var t = tr(p); if (t == null) ok = false; return t; });
        if (ok) return out.join(dl[j]);
      }
    }
    return null;
  }
  function tr(raw) {
    var s = norm(raw);
    if (!s || !AR.test(s)) return null;
    var r = core(s); if (r != null) return r;
    var m = /^([^\u0600-\u06FFA-Za-z0-9]*)([\s\S]*?)([^\u0600-\u06FFA-Za-z0-9]*)$/.exec(s);
    if (m && (m[1] || m[3]) && m[2]) { var c = core(m[2]); if (c != null) return flip(m[1]) + c + flip(m[3]); }
    return null;
  }
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1, CODE: 1 };
  var textState = new WeakMap();   // node -> {o: original, t: translated}
  var attrState = new WeakMap();   // element -> {attr:{o,t}}
  var on = false, obs = null, busy = false;

  function doText(n) {
    var p = n.parentNode; if (!p || SKIP[p.nodeName] || (p.closest && p.closest('[data-no-i18n]'))) return;
    var st = textState.get(n), v = n.nodeValue;
    if (st && v === st.t) return;                      // نصنا المترجم كما هو
    var out = tr(v);
    if (out == null) { if (st) textState.delete(n); return; }
    var lead = v.match(/^\s*/)[0], tail = v.match(/\s*$/)[0];
    var res = lead + out + tail;
    textState.set(n, { o: v, t: res }); n.nodeValue = res;
  }
  function doAttrs(el) {
    if (!el.getAttribute || (el.closest && el.closest('[data-no-i18n]'))) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i], v = el.getAttribute(a); if (v == null) continue;
      var m = attrState.get(el) || {}, st = m[a];
      if (st && v === st.t) continue;
      var out = tr(v); if (out == null) { if (st) { delete m[a]; } continue; }
      m[a] = { o: v, t: out }; attrState.set(el, m); el.setAttribute(a, out);
    }
  }
  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (root.nodeName === 'SCRIPT' || root.nodeName === 'STYLE') return; doAttrs(root); }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else if (n.nodeName !== 'SCRIPT' && n.nodeName !== 'STYLE') doAttrs(n); }
  }
  function restore(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null), n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) { var st = textState.get(n); if (st && n.nodeValue === st.t) n.nodeValue = st.o; textState.delete(n); }
      else { var m = attrState.get(n); if (m) { for (var a in m) if (n.getAttribute(a) === m[a].t) n.setAttribute(a, m[a].o); attrState.delete(n); } }
    }
  }
  var titleO = null;
  function doTitle() { if (titleO == null) titleO = document.title; var o = tr(titleO); if (o) document.title = o; }

  function startObs() {
    if (obs) return;
    obs = new MutationObserver(function (list) {
      if (!on || busy) return; busy = true;
      try {
        list.forEach(function (m) {
          if (m.type === 'childList') m.addedNodes.forEach(function (n) { walk(n); });
          else if (m.type === 'characterData') doText(m.target);
          else if (m.type === 'attributes') doAttrs(m.target);
        });
      } finally { busy = false; }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  function apply(lang, silent) {
    var en = lang === 'en';
    document.documentElement.lang = en ? 'en' : 'ar';
    document.documentElement.dir = en ? 'ltr' : 'rtl';
    document.documentElement.classList.toggle('scc-en', en);
    on = en; busy = true;
    try { if (en) { walk(document.body); doTitle(); startObs(); } else { restore(document.body); if (titleO != null) document.title = titleO; } }
    finally { busy = false; }
    var b = document.getElementById('v28LanguageBtn');
    if (b) { b.textContent = en ? 'AR' : 'EN'; b.title = en ? 'Switch to Arabic' : 'English'; b.setAttribute('aria-label', en ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية'); b.setAttribute('data-no-i18n', ''); }
    try { localStorage.setItem(KEY, en ? 'en' : 'ar'); } catch (e) {}
    if (!silent) window.dispatchEvent(new CustomEvent('gr-language-changed', { detail: { language: en ? 'en' : 'ar' } }));
  }
  window.SCCLang = { get: function () { return on ? 'en' : 'ar'; }, set: apply, t: function (s) { return on ? (tr(s) || s) : s; }, locale: function () { return on ? 'en-GB' : 'ar-SA'; } };

  function boot() {
    var saved = 'ar'; try { saved = localStorage.getItem(KEY) || 'ar'; } catch (e) {}
    startObs();
    apply(saved, true);
    var b = document.getElementById('v28LanguageBtn');
    if (b && !b.dataset.i18n) { b.dataset.i18n = '1'; b.addEventListener('click', function () { apply(on ? 'ar' : 'en'); }); }
    if (saved === 'en') [600, 1800, 4000].forEach(function (ms) { setTimeout(function () { if (on) walk(document.body); }, ms); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
