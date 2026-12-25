/* عطور طَيف
   لو ربطت شيت Google، الموقع بيقرا المنتجات من الشيت ويتجاهل الملف ده.
   nameEn: الاسم الأوروبي (بيتكتب كبير)  ·  nameAr: معناه بالعربي (بيتكتب تحته)  ·  meaningEn: معناه بالإنجليزي
   mood: calm هادي | warm دافي | fresh فريش | night ليلي
   family: عيلة الريحة (بيستخدمها اختبار «اكتشف عطرك») — fresh فريش | floral ورد وزهور | sweet حلو ودافي | woody خشب وعود
           ممكن تكتب اتنين بمسافة، والأول هو الأساسي: مثلًا "floral woody"
   gender: men | women | unisex  ·  bottle: square مربعة (رجالي) | round مدورة (حريمي)
   longevity / sillage: من 1 لـ 5 (الثبات / الفوحان)
   img: صورة الكارت  ·  video: فيديو قصير بيشتغل لما الماوس يقف على الكارت (اختياري)
   badge: best الأكثر مبيعًا | new جديد | limited إصدار محدود | "" من غير علامة. (best تتحط بعد ما يبقى فيه مبيعات فعلًا)
   imgBottle: صورة الزجاجة على خلفية فاتحة  ·  imgBox: الزجاجة مع العلبة (فاضية = بيظهر مكان الصورة)
   price10: سعر حجم ١٠ مل  ·  priceRefill: سعر إعادة التعبئة ٥٠ مل  (null = بيظهر [X])
   «مستوحى من» (inspired_by) مكانه في شيت Google بس. ما تكتبوش هنا: الملف ده أي حد يقدر يشوفه.
   الصور والفيديوهات مجانية من Pexels (مسموح استخدامها تجاريًا) — شوف assets/media/CREDITS.txt */
window.TAYF_PRODUCTS = [
  {
    id: "oud-fume",
    nameEn: "Oud Fumé", nameAr: "العود المدخّن", meaningEn: "Smoked oud",
    mood: "night", gender: "men", bottle: "square", family: "woody",
    descAr: "بخور بيطلع ببطء في أوضة ضلمة: عود تقيل وزعفران وجلد ناعم، وآخره عنبر دافي بيفضل على الهدوم لتاني يوم.",
    descEn: "Incense rising slowly in a dark room: deep oud, saffron and soft leather, ending in a warm amber that stays on your clothes till the next day.",
    top: { ar: "زعفران · هيل", en: "Saffron · Cardamom" },
    heart: { ar: "عود · جلد ناعم", en: "Oud · Soft leather" },
    base: { ar: "بخور · عنبر", en: "Incense · Amber" },
    longevity: 5, sillage: 5,
    sizes: [{ ml: 50, price: 1150 }, { ml: 100, price: 1750 }],
    img: "assets/media/p-oud.jpg", video: "assets/media/incense.mp4",
    badge: "", imgBottle: "", imgBox: "",
    price10: null, priceRefill: null, ingredientsAr: "", ingredientsEn: "",
    storyAr: "في بيوت كتير، البخور هو أول حاجة بتقولك إن فيه ناس عزيزة جاية. من اللحظة دي جه «العود المدخّن»: باب بيتفتح، ودخان هادي بيسبق أصحاب البيت.",
    storyEn: "In many homes, incense is the first sign that dear guests are coming. Oud Fumé starts there: a door opens, and a quiet smoke arrives before the hosts do.",
    color: "#6B5440", layerWith: "rose-lanterne", featured: true, available: true
  },
  {
    id: "sultan-minuit",
    nameEn: "Sultan de Minuit", nameAr: "سلطان نص الليل", meaningEn: "The midnight sultan",
    mood: "warm", gender: "men", bottle: "square", family: "sweet woody",
    descAr: "صندوق خشب قديم فيه زيوت عطرية: توابل دافية وتبغ معسّل وفانيليا مدخنة. فخامة شرقية من غير دوشة.",
    descEn: "An old wooden chest of perfume oils: warm spices, honeyed tobacco and smoked vanilla. Oriental grandeur without the noise.",
    top: { ar: "قرفة · برجموت", en: "Cinnamon · Bergamot" },
    heart: { ar: "تبغ · عسل", en: "Tobacco · Honey" },
    base: { ar: "فانيليا مدخنة · صندل", en: "Smoked vanilla · Sandalwood" },
    longevity: 5, sillage: 4,
    sizes: [{ ml: 50, price: 1100 }, { ml: 100, price: 1650 }],
    img: "assets/media/p-sultan.jpg", video: "assets/media/act-oud.mp4", focus: "38% 50%",
    badge: "", imgBottle: "", imgBox: "",
    price10: null, priceRefill: null, ingredientsAr: "", ingredientsEn: "",
    storyAr: "صندوق خشب محدش فتحه من سنين، وجواه توابل وتبغ وعسل. «سلطان نص الليل» هو لحظة ما الصندوق يتفتح والأوضة كلها تسكت.",
    storyEn: "A wooden chest nobody has opened for years, holding spice, tobacco and honey. Sultan de Minuit is the moment it opens and the whole room goes quiet.",
    color: "#8A5A35", layerWith: "ambre-soie", featured: true, available: true
  },
  {
    id: "bois-ombre",
    nameEn: "Bois d'Ombre", nameAr: "خشب الظل", meaningEn: "Wood of shadow",
    mood: "calm", gender: "men", bottle: "square", family: "woody fresh",
    descAr: "راتنج دهبي بينقط على لحا شجر قديم: أرز وفيتيفر وكهرمان. هادي وواثق، ينفع للشغل والسهرة.",
    descEn: "Golden resin dripping down old bark: cedar, vetiver and amber. Calm and assured, right for work and evenings alike.",
    top: { ar: "فلفل وردي · يوسفي", en: "Pink pepper · Mandarin" },
    heart: { ar: "أرز · فيتيفر", en: "Cedar · Vetiver" },
    base: { ar: "راتنج · مسك", en: "Resin · Musk" },
    longevity: 4, sillage: 3,
    sizes: [{ ml: 50, price: 1000 }, { ml: 100, price: 1500 }],
    img: "assets/media/p-bois.jpg", video: "assets/media/sun.mp4",
    badge: "new", imgBottle: "", imgBox: "",
    price10: null, priceRefill: null, ingredientsAr: "", ingredientsEn: "",
    storyAr: "ضل شجرة كبيرة في عز الضهر: خشب دافي من الشمس وتراب نضيف. «خشب الظل» هو الراحة اللي بتحسها أول ما تقعد تحتها.",
    storyEn: "The shade of an old tree at high noon: sun-warmed wood and clean earth. Bois d'Ombre is the relief of sitting down beneath it.",
    color: "#B08A4E", layerWith: "jasmin-or", featured: false, available: true
  },
  {
    id: "pluie-orage",
    nameEn: "Pluie d'Orage", nameAr: "مطر العاصفة", meaningEn: "Storm rain",
    mood: "fresh", gender: "men", bottle: "square", family: "fresh",
    descAr: "أول مطرة بعد حر طويل: ليمون ونعناع وهوا بحر، على خشب نضيف. فريش ومنعش وبيفضل.",
    descEn: "The first rain after a long heat: lemon, mint and sea air over clean woods. Fresh, lifting and lasting.",
    top: { ar: "ليمون · نعناع", en: "Lemon · Mint" },
    heart: { ar: "نوتة بحرية · لافندر", en: "Sea notes · Lavender" },
    base: { ar: "أرز · مسك أبيض", en: "Cedar · White musk" },
    longevity: 3, sillage: 3,
    sizes: [{ ml: 50, price: 900 }, { ml: 100, price: 1350 }],
    img: "assets/media/p-pluie.jpg", video: "assets/media/rain.mp4",
    badge: "new", imgBottle: "", imgBox: "",
    price10: null, priceRefill: null, ingredientsAr: "", ingredientsEn: "",
    storyAr: "أول نقطة مطر على أسفلت سخن، والناس بتفتح الشبابيك. «مطر العاصفة» ماسك الدقيقة دي بالظبط، قبل ما الدنيا تنشف.",
    storyEn: "The first drop of rain on hot asphalt, and windows opening all along the street. Pluie d'Orage holds that exact minute before everything dries.",
    color: "#8FA7A3", layerWith: "bois-ombre", featured: false, available: true
  },
  {
    id: "rose-lanterne",
    nameEn: "Rose Lanterne", nameAr: "وردة الفانوس", meaningEn: "Rose by lantern light",
    mood: "night", gender: "women", bottle: "round", family: "floral woody",
    descAr: "وردة بيضا تحت نور فانوس في ليلة هادية: ورد دمشقي وليتشي وعود خفيف. رومانسي وغامض.",
    descEn: "A white rose under lantern light on a quiet night: Damask rose, lychee and a whisper of oud. Romantic and mysterious.",
    top: { ar: "ليتشي · فلفل وردي", en: "Lychee · Pink pepper" },
    heart: { ar: "ورد دمشقي · ياسمين", en: "Damask rose · Jasmine" },
    base: { ar: "عود خفيف · مسك", en: "Soft oud · Musk" },
    longevity: 4, sillage: 4,
    sizes: [{ ml: 50, price: 1050 }, { ml: 100, price: 1550 }],
    img: "assets/media/p-rose.jpg", video: "assets/media/rosewater.mp4", focus: "24% 50%",
    badge: "", imgBottle: "", imgBox: "",
    price10: null, priceRefill: null, ingredientsAr: "", ingredientsEn: "",
    storyAr: "جنينة بالليل وفانوس واحد منوّر على وردة بيضا. «وردة الفانوس» رومانسية من غير كلام كتير.",
    storyEn: "A garden at night, one lantern lighting one white rose. Rose Lanterne is romance that doesn't need many words.",
    color: "#D9B7B0", layerWith: "oud-fume", featured: true, available: true
  },
  {
    id: "jasmin-or",
    nameEn: "Jasmin d'Or", nameAr: "ياسمين الدهب", meaningEn: "Golden jasmine",
    mood: "calm", gender: "women", bottle: "round", family: "floral fresh",
    descAr: "ياسمين أبيض فاتح على خلفية سودا: زهور نضيفة ومسك ناعم وزهر برتقال. أنيق طول اليوم.",
    descEn: "White jasmine against the dark: clean blossoms, soft musk and orange flower. Elegant all day.",
    top: { ar: "كمثرى · برجموت", en: "Pear · Bergamot" },
    heart: { ar: "ياسمين · زهر البرتقال", en: "Jasmine · Orange blossom" },
    base: { ar: "مسك أبيض · خشب الكشمير", en: "White musk · Cashmere wood" },
    longevity: 3, sillage: 3,
    sizes: [{ ml: 50, price: 950 }, { ml: 100, price: 1450 }],
    img: "assets/media/p-jasmin.jpg", video: "assets/media/petals.mp4",
    badge: "new", imgBottle: "", imgBox: "",
    price10: null, priceRefill: null, ingredientsAr: "", ingredientsEn: "",
    storyAr: "عقد فل من إشارة مرور في ليلة صيف. «ياسمين الدهب» هو الريحة اللي بتفضل في العربية بعد ما العقد يدبل.",
    storyEn: "A jasmine necklace bought at a traffic light on a summer night. Jasmin d'Or is the scent that stays in the car after the flowers fade.",
    color: "#E8DFC8", layerWith: "vanille-celeste", featured: false, available: true
  },
  {
    id: "vanille-celeste",
    nameEn: "Vanille Céleste", nameAr: "الفانيليا السماوية", meaningEn: "Heavenly vanilla",
    mood: "warm", gender: "women", bottle: "round", family: "sweet floral",
    descAr: "فانيليا حقيقية على حرير: تونكا وكراميل خفيف ولوز. حضن دافي بيشد اللي حواليكي.",
    descEn: "Real vanilla on silk: tonka, light caramel and almond. A warm embrace that draws people in.",
    top: { ar: "لوز · يوسفي", en: "Almond · Mandarin" },
    heart: { ar: "فانيليا · زهر البرتقال", en: "Vanilla · Orange blossom" },
    base: { ar: "تونكا · كراميل", en: "Tonka · Caramel" },
    longevity: 4, sillage: 4,
    sizes: [{ ml: 50, price: 1000 }, { ml: 100, price: 1500 }],
    img: "assets/media/p-vanille.jpg", video: "assets/media/cream-silk.mp4",
    badge: "new", imgBottle: "", imgBox: "",
    price10: null, priceRefill: null, ingredientsAr: "", ingredientsEn: "",
    storyAr: "مطبخ دافي، ولوز بيتحمّص، وحد بيقولك «دوق دي». «الفانيليا السماوية» هي الحضن اللي بييجي بعدها.",
    storyEn: "A warm kitchen, almonds toasting, someone saying “taste this”. Vanille Céleste is the hug that comes after.",
    color: "#D8C3A0", layerWith: "jasmin-or", featured: false, available: true
  },
  {
    id: "ambre-soie",
    nameEn: "Ambre Soie", nameAr: "عنبر الحرير", meaningEn: "Silken amber",
    mood: "warm", gender: "unisex", bottle: "round", family: "sweet",
    descAr: "نور دهبي ناعم: عنبر وبنزوين وفانيليا، بلمسة زعفران. فخم ودافي، ينفع للاتنين.",
    descEn: "Soft golden light: amber, benzoin and vanilla with a touch of saffron. Rich and warm, for anyone.",
    top: { ar: "زعفران · برتقال", en: "Saffron · Orange" },
    heart: { ar: "عنبر · بنزوين", en: "Amber · Benzoin" },
    base: { ar: "فانيليا · مسك", en: "Vanilla · Musk" },
    longevity: 5, sillage: 4,
    sizes: [{ ml: 50, price: 1100 }, { ml: 100, price: 1650 }],
    img: "assets/media/p-ambre.jpg", video: "assets/media/gold.mp4",
    badge: "", imgBottle: "", imgBox: "",
    price10: null, priceRefill: null, ingredientsAr: "", ingredientsEn: "",
    storyAr: "نور العصر لما يدخل من الشباك ويلمس شال حرير. «عنبر الحرير» هو اللون الدهبي ده، بس على الجلد.",
    storyEn: "Late afternoon light through a window, touching a silk shawl. Ambre Soie is that gold, only on skin.",
    color: "#C9A24E", layerWith: "sultan-minuit", featured: true, spotlight: true, available: true
  }
];

/* طقم التجربة: عينات صغيرة من كل العطور */
window.TAYF_DISCOVERY = {
  id: "discovery-set",
  nameAr: "طقم التجربة", nameEn: "Discovery Set",
  descAr: "عينة ٢ مل من كل عطر في علبة واحدة. جرّب براحتك في البيت، واختار عطرك وإنت متأكد.",
  descEn: "A 2 ml sample of every scent in one box. Try them at home and choose with confidence.",
  price: 350,
  available: true
};

/* تقييمات العملاء الحقيقيين بس. طول ما العطر مالوش تقييمات، مكانها مش بيظهر خالص.
   مثال للشكل:  "oud-fume": [{ name: "…", stars: 5, text: "…", date: "2027-01-15", photo: "" }] */
window.TAYF_REVIEWS = {};
