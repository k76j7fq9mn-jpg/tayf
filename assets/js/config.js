/* إعدادات موقع طَيف — دي الحاجات اللي ممكن تغيرها بنفسك */
window.TAYF_CONFIG = {
  brandAr: "طَيف",
  brandEn: "TAYF",

  // رقم واتساب الطلبات بالصيغة الدولية من غير + (مصر = 20)
  whatsapp: "201018591535",

  // لينكات السوشيال (سيبها فاضية "" لو الحساب لسه ما اتعملش)
  instagram: "",
  tiktok: "",

  // رابط شيت Google بعد ما تعمل الخطوات في GUIDE_AR.md (Deploy > Web app URL)
  // طول ما هو فاضي: المنتجات بتتقري من products.js والطلبات بتروح على واتساب بس
  sheetUrl: "",

  currencyAr: "ج.م",
  currencyEn: "EGP",

  /* أرقام لسه محتاجة منك. طول ما هي null بيظهر مكانها [X] في الموقع.
     اكتب الرقم مكان null من غير علامات تنصيص، مثلًا  deliveryDays: 4 */
  deliveryDays: null,      // التوصيل لكل المحافظات خلال كام يوم (الرقم العام اللي بيظهر في الشريط وصفحة العطر)
  exchangeDays: null,      // الاستبدال خلال كام يوم
  sampleSet3Price: null,   // «اعمل طقمك»: سعر ٣ عينات
  samplePairPrice: null,   // زرار «جرّب العطرين دول» بعد الاختبار: سعر عينتين
  giftWrapPrice: null,     // تغليف الهدية (اكتب 0 لو ببلاش)
  contactHours: null,      // مواعيد الرد، مثلًا "كل يوم من ١١ ص لـ ٩ م"

  // أكواد الإعلانات والإحصائيات (سيبها فاضية "" لحد ما تعمل الحسابات)
  metaPixelId: "",         // رقم Meta Pixel، مثلًا "123456789012345"
  gaId: ""                 // كود Google Analytics، مثلًا "G-XXXXXXXXXX"
};

/* جدول الشحن: price = السعر بالجنيه، days = المدة بالأيام. null = لسه ما اتحددش (بيظهر [X]) */
window.TAYF_SHIPPING = {
  "القاهرة": { price: null, days: null },
  "الجيزة": { price: null, days: null },
  "الإسكندرية": { price: null, days: null },
  "القليوبية": { price: null, days: null },
  "الشرقية": { price: null, days: null },
  "الدقهلية": { price: null, days: null },
  "الغربية": { price: null, days: null },
  "المنوفية": { price: null, days: null },
  "البحيرة": { price: null, days: null },
  "كفر الشيخ": { price: null, days: null },
  "دمياط": { price: null, days: null },
  "بورسعيد": { price: null, days: null },
  "الإسماعيلية": { price: null, days: null },
  "السويس": { price: null, days: null },
  "الفيوم": { price: null, days: null },
  "بني سويف": { price: null, days: null },
  "المنيا": { price: null, days: null },
  "أسيوط": { price: null, days: null },
  "سوهاج": { price: null, days: null },
  "قنا": { price: null, days: null },
  "الأقصر": { price: null, days: null },
  "أسوان": { price: null, days: null },
  "البحر الأحمر": { price: null, days: null },
  "الوادي الجديد": { price: null, days: null },
  "مطروح": { price: null, days: null },
  "شمال سيناء": { price: null, days: null },
  "جنوب سيناء": { price: null, days: null }
};
