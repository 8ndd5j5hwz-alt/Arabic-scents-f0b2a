/**
 * Starter content for collections, shipping, banners and editorial pages. Products come from the
 * real catalogue (data/catalog/catalog.json) — see scripts/import-catalog.ts.
 * Shipping prices, contact details and legal copy are placeholders/drafts to be confirmed.
 */

export const seedCollections = [
  {
    slug: "oud",
    theme: "oud" as const,
    nameEn: "Oud Collection",
    nameAr: "مجموعة العود",
    taglineEn: "The dark heart of Arabian perfumery",
    taglineAr: "القلب الداكن للعطور العربية",
    descriptionEn:
      "Smoky, resinous and deeply contemplative. Every fragrance here carries oud — agarwood, the most treasured material of Arabian perfumery.",
    descriptionAr: "دخانية، راتنجية، وعميقة التأمل. كل عطر هنا يحمل العود، أثمن مواد صناعة العطور العربية.",
    sortOrder: 1,
  },
  {
    slug: "amber",
    theme: "amber" as const,
    nameEn: "Amber Collection",
    nameAr: "مجموعة العنبر",
    taglineEn: "Warmth that glows like desert dusk",
    taglineAr: "دفء يتوهج كغروب الصحراء",
    descriptionEn: "Fragrances with amber at their heart — golden, enveloping and luminous.",
    descriptionAr: "عطور يسكن العنبر قلبها — ذهبية، دافئة، ومشرقة.",
    sortOrder: 2,
  },
  {
    slug: "musk",
    theme: "musk" as const,
    nameEn: "Musk Collection",
    nameAr: "مجموعة المسك",
    taglineEn: "Skin, silk and quiet light",
    taglineAr: "بشرة وحرير وضوء هادئ",
    descriptionEn: "Fragrances built on musk — clean, intimate and close to the skin.",
    descriptionAr: "عطور قوامها المسك — نقية، حميمة، وقريبة من البشرة.",
    sortOrder: 3,
  },
  {
    slug: "special-editions",
    theme: "special" as const,
    nameEn: "Special Editions",
    nameAr: "الإصدارات الخاصة",
    taglineEn: "Elixirs, extraits & prestige lines",
    taglineAr: "إكسير وإكستريه وخطوط فاخرة",
    descriptionEn: "Elixirs, extraits and prestige lines from the perfume houses we carry.",
    descriptionAr: "إكسير وإكستريه وخطوط فاخرة من دور العطور التي نقدمها.",
    sortOrder: 4,
  },
];

export const seedCategories = [
  { slug: "eau-de-parfum", nameEn: "Eau de Parfum", nameAr: "أو دو بارفان", sortOrder: 1 },
  { slug: "extrait", nameEn: "Extrait de Parfum", nameAr: "إكستريه دو بارفان", sortOrder: 2 },
  { slug: "gift-sets", nameEn: "Gift Sets", nameAr: "أطقم الهدايا", sortOrder: 3 },
];

export const seedShipping = [
  {
    code: "standard",
    nameEn: "Standard delivery",
    nameAr: "توصيل عادي",
    etaEn: "3–5 business days",
    etaAr: "٣–٥ أيام عمل",
    price: 0,
    freeOver: null,
    sortOrder: 1,
  },
  {
    code: "express",
    nameEn: "Express delivery",
    nameAr: "توصيل سريع",
    etaEn: "1–2 business days",
    etaAr: "١–٢ يوم عمل",
    price: 0,
    freeOver: null,
    sortOrder: 2,
  },
];

export const seedBanners = [
  {
    placement: "announcement",
    titleEn: "An invitation to experience Arabian luxury",
    titleAr: "دعوة لتجربة الفخامة العربية",
    href: "/shop",
    sortOrder: 1,
  },
  {
    placement: "hero",
    titleEn: "The Essence of Arabia",
    titleAr: "جوهر الجزيرة العربية",
    subtitleEn: "Oriental Perfumery, Redefined.",
    subtitleAr: "العطور الشرقية بمفهوم جديد.",
    bodyEn: "Discover exceptional fragrances inspired by Arabian heritage and crafted for the modern world.",
    bodyAr: "اكتشف عطورا استثنائية مستوحاة من التراث العربي ومصنوعة للعالم الحديث.",
    ctaEn: "Discover the collection",
    ctaAr: "اكتشف المجموعة",
    href: "/collections",
    sortOrder: 1,
  },
  {
    placement: "campaign",
    titleEn: "Nights of Oud",
    titleAr: "ليالي العود",
    subtitleEn: "The campaign",
    subtitleAr: "الحملة",
    bodyEn: "Where smoke becomes memory and memory becomes scent.",
    bodyAr: "حيث يصبح الدخان ذكرى، وتصبح الذكرى عطرا.",
    ctaEn: "Explore the Oud Collection",
    ctaAr: "اكتشف مجموعة العود",
    href: "/collections/oud",
    sortOrder: 1,
  },
  {
    placement: "gift",
    titleEn: "The Art of Gifting",
    titleAr: "فن الإهداء",
    subtitleEn: "Wrapped in heritage",
    subtitleAr: "مغلفة بالتراث",
    bodyEn:
      "Every order can be presented in our signature black box with antique-gold ribbon and a handwritten message.",
    bodyAr: "يمكن تقديم كل طلب في علبتنا السوداء المميزة مع شريط ذهبي عتيق ورسالة مكتوبة بخط اليد.",
    ctaEn: "Shop gift sets",
    ctaAr: "تسوق أطقم الهدايا",
    href: "/shop?category=gift-sets",
    sortOrder: 1,
  },
];

const draft = (en: string) => `${en}\n\n[DRAFT — to be reviewed and approved by ARABIC SCENTS before launch.]`;
const draftAr = (ar: string) => `${ar}\n\n[مسودة — تتطلب مراجعة واعتماد العطور العربية قبل الإطلاق.]`;

export const seedContent = [
  {
    key: "brand-story",
    titleEn: "A Heritage in Every Bottle",
    titleAr: "إرث في كل قارورة",
    bodyEn:
      "Arabian perfumery is among the oldest olfactory traditions in the world — an art of resins, woods and flowers carried along ancient trade routes.\n\nARABIC SCENTS brings that heritage into the present: classical materials such as oud, amber and musk, composed with a contemporary hand and presented with quiet luxury.",
    bodyAr:
      "تعد صناعة العطور العربية من أقدم التقاليد العطرية في العالم — فن الراتنجات والأخشاب والزهور الذي حملته طرق التجارة القديمة.\n\nتنقل العطور العربية هذا الإرث إلى الحاضر: مواد كلاسيكية كالعود والعنبر والمسك، مؤلفة بلمسة معاصرة ومقدمة بفخامة هادئة.",
  },
  {
    key: "about",
    titleEn: "About ARABIC SCENTS",
    titleAr: "عن العطور العربية",
    bodyEn:
      "A Middle Eastern fragrance house uniting traditional Arabian perfumery with contemporary international luxury.\n\nOur philosophy is simple: honour the materials, respect the ritual, and create scents that become part of a person's story.",
    bodyAr:
      "دار عطور شرق أوسطية تجمع بين صناعة العطور العربية التقليدية والفخامة العالمية المعاصرة.\n\nفلسفتنا بسيطة: نحترم المواد، ونقدر الطقوس، ونصنع عطورا تصبح جزءا من قصة كل إنسان.",
  },
  {
    key: "art-of-oud",
    titleEn: "The Art of Oud",
    titleAr: "فن العود",
    bodyEn:
      "Oud — agarwood — forms when the heartwood of the Aquilaria tree responds to natural injury by producing a dark, fragrant resin. The process can take many years.\n\nFor centuries it has been burned as incense, distilled into oil and worn on special occasions across the Arabian Peninsula.",
    bodyAr:
      "يتكون العود عندما يستجيب لب شجرة الأكويلاريا لجرح طبيعي بإفراز راتنج داكن عطري، وقد تستغرق هذه العملية سنوات طويلة.\n\nوعلى مر القرون، استخدم بخورا ودهنا مقطرا يتطيب به في المناسبات الخاصة في أرجاء الجزيرة العربية.",
  },
  {
    key: "oud-origins",
    titleEn: "Origins",
    titleAr: "الأصول",
    bodyEn: "Agarwood is sourced from Aquilaria trees across South and Southeast Asia, each region lending its own character.",
    bodyAr: "يستخرج العود من أشجار الأكويلاريا في جنوب وجنوب شرق آسيا، ولكل منطقة طابعها الخاص.",
  },
  {
    key: "oud-ritual",
    titleEn: "The Ritual",
    titleAr: "الطقوس",
    bodyEn: "Bakhoor smoke perfumes the home and garments; oil is applied to pulse points; spray is layered above.",
    bodyAr: "يعطر دخان البخور المنزل والملابس، ويوضع الدهن على نقاط النبض، ثم يضاف العطر فوقه.",
  },
  {
    key: "oud-character",
    titleEn: "The Character",
    titleAr: "الطابع",
    bodyEn: "Balsamic, smoky, animalic, sweet — oud is a material of many faces that evolves for hours on the skin.",
    bodyAr: "بلسمي، دخاني، حيواني، حلو — العود مادة متعددة الوجوه تتطور لساعات على البشرة.",
  },
  {
    key: "faq",
    titleEn: "Frequently Asked Questions",
    titleAr: "الأسئلة الشائعة",
    bodyEn: draft(
      "Q: How long does delivery take?\nA: Delivery times depend on your location and the shipping method selected at checkout.\n\nQ: Can I return a perfume?\nA: Please see our Shipping & Returns page for the full policy.\n\nQ: Do you offer gift wrapping?\nA: Yes, gift wrapping and a personal message can be added at checkout.\n\nQ: How should I store my perfume?\nA: Keep it away from direct sunlight and heat, with the cap closed.",
    ),
    bodyAr: draftAr(
      "س: كم يستغرق التوصيل؟\nج: تعتمد مدة التوصيل على موقعك وطريقة الشحن المختارة عند الدفع.\n\nس: هل يمكنني إرجاع العطر؟\nج: يرجى الاطلاع على صفحة الشحن والإرجاع للسياسة الكاملة.\n\nس: هل تقدمون تغليف الهدايا؟\nج: نعم، يمكن إضافة تغليف الهدايا ورسالة شخصية عند الدفع.\n\nس: كيف أحفظ عطري؟\nج: احفظه بعيدا عن أشعة الشمس المباشرة والحرارة مع إغلاق الغطاء.",
    ),
  },
  {
    key: "shipping-returns",
    titleEn: "Shipping & Returns",
    titleAr: "الشحن والإرجاع",
    bodyEn: draft(
      "Shipping\nOrders are prepared and dispatched once confirmed. Available shipping methods, costs and delivery estimates are shown at checkout.\n\nReturns\nFor hygiene reasons, opened perfumes may not be eligible for return. Unopened items in their original packaging may be returned within the period stated in the final policy. Please contact customer care before sending a return.",
    ),
    bodyAr: draftAr(
      "الشحن\nيتم تجهيز الطلبات وشحنها بعد تأكيدها. تظهر طرق الشحن المتاحة وتكاليفها والمدد المتوقعة عند الدفع.\n\nالإرجاع\nلأسباب صحية، قد لا تكون العطور المفتوحة قابلة للإرجاع. يمكن إرجاع المنتجات غير المفتوحة في عبوتها الأصلية خلال المدة المحددة في السياسة النهائية. يرجى التواصل مع خدمة العملاء قبل إرسال أي مرتجع.",
    ),
  },
  {
    key: "privacy",
    titleEn: "Privacy Policy",
    titleAr: "سياسة الخصوصية",
    bodyEn: draft(
      "We collect the information you provide when you create an account, place an order, subscribe to our newsletter or contact us — such as your name, email, phone number and delivery address — and use it to fulfil orders, provide customer service and, with your consent, send marketing communications.\n\nWe do not sell your personal data. Payment details are processed by our payment providers and are not stored on our servers.\n\nYou may request access to, correction of, or deletion of your data at any time by contacting us.",
    ),
    bodyAr: draftAr(
      "نجمع المعلومات التي تقدمها عند إنشاء حساب أو تقديم طلب أو الاشتراك في النشرة البريدية أو التواصل معنا — مثل الاسم والبريد الإلكتروني ورقم الهاتف وعنوان التوصيل — ونستخدمها لتنفيذ الطلبات وتقديم خدمة العملاء، وبموافقتك لإرسال رسائل تسويقية.\n\nلا نبيع بياناتك الشخصية. تتم معالجة بيانات الدفع لدى مزودي خدمات الدفع ولا تخزن على خوادمنا.\n\nيمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها في أي وقت بالتواصل معنا.",
    ),
  },
  {
    key: "terms",
    titleEn: "Terms & Conditions",
    titleAr: "الشروط والأحكام",
    bodyEn: draft(
      "By using this website and placing an order you agree to these terms. All orders are subject to acceptance and availability. Prices are shown in the store currency and may change without notice; the price charged is the price displayed at the time of order.\n\nProduct images are for illustration. Fragrance perception varies from person to person.",
    ),
    bodyAr: draftAr(
      "باستخدامك لهذا الموقع وتقديم طلب فإنك توافق على هذه الشروط. تخضع جميع الطلبات للقبول والتوفر. تعرض الأسعار بعملة المتجر وقد تتغير دون إشعار مسبق، ويحتسب السعر المعروض وقت الطلب.\n\nصور المنتجات للتوضيح فقط، ويختلف الإحساس بالعطر من شخص لآخر.",
    ),
  },
];

export const seedSettings: Record<string, string> = {
  currency: process.env.STORE_CURRENCY ?? "AED",
  storeEmail: "care@example.com",
  storePhone: "+000 000 0000",
  storeAddress: "Address to be provided",
  instagram: "",
  tiktok: "",
  snapchat: "",
  whatsapp: "",
  giftWrapPrice: "0",
  // Shown in the footer. Add VISA, MADA, APPLE PAY… only once those payment methods are live.
  paymentBadges: "COD",
};
