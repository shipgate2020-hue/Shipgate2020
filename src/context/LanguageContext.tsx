import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'ar' | 'en';

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
  isAr: boolean;
  dir: 'rtl' | 'ltr';
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translations dictionary with extensive localizations for GCC shipping/logistics portal
const translations: Record<Language, Record<string, string>> = {
  ar: {
    // Header & Brand
    'brand.title': 'بوابة الشحن',
    'brand.subtitle': 'بوابة حساب ومقارنة أسعار الشحن فورا',
    'brand.sync_realtime': 'متزامن فوري',
    'brand.sync_local': 'حفظ محلي آمن',
    'brand.sync_backup': 'حفظ احتياطي آمن',
    'header.login': 'تسجيل الدخول / إنشاء حساب',
    'header.logout': 'تسجيل خروج',
    'header.admin_panel': 'لوحة التحكم والأسعار',
    'header.main_calculator': 'الحاسبة الرئيسية',
    'header.owner_system': 'نظام المالك',

    // Hero Section
    'hero.title_p1': 'اقتنص أفضل أسعار الشحن',
    'hero.title_p2': 'في ثانية واحدة 📦',
    'hero.desc': 'منصة ذكية موحدة لمقارنة واحتساب أسعار الشحن داخل السعودية للشحن المحلي، وشحن المبتعثين من السعودية إلى أمريكا بخصم خاص، بالإضافة للشحن الدولي المتبادل بين دول الخليج وأوروبا مع كبرى شركات النقل سبل، سمسا، أرامكس، ودي إتش إل.',
    'hero.stat.comparison': 'مقارنة فورية',
    'hero.stat.companies': '6+ شركات شحن عالمية ومحلية',
    'hero.stat.accuracy': 'دقة حسابية 100% بالوزن الحجمي والفعلي',
    'hero.features.title': 'لماذا منصة شِب قيت؟',
    'hero.features.desc1': 'مقارنة ذكية فورية للأسعار بأفضل هوامش ربحية للتاجر والمواطن.',
    'hero.features.desc2': 'احتساب دقيق للوزن الحجمي المعتمد وفقاً للمعايير الدولية لشحن المغتربين والطلاب (القسمة على 5000).',
    'hero.features.desc3': 'إدارة احترافية للفواتير الشهرية وطباعتها بنظام المالك مع إمكانية الربط مع سلة وزد وشحن دول الخليج وأوروبا.',

    // Support & Help
    'help.title': 'مركز المساعدة والدعم اللوجستي الفوري',
    'help.subtitle': 'نحن هنا لمساعدتك على مدار الساعة في تنظيم شحناتك وتوسيع نطاق أعمالك داخلياً ودولياً',
    'help.chat_title': 'المحادثة المباشرة للدعم الفني',
    'help.chat_desc': 'تواصل معنا الآن عبر الواتساب أو الدعم المباشر للاستفسار عن شحن المبتعثين، الشحن داخل السعودية، وشحن الخليج وأوروبا.',
    'help.faq_title': 'الأسئلة الشائعة والحلول',
    'help.faq_q1': 'كيف يتم احتساب الوزن الحجمي للشحنات الدولية والمحلية؟',
    'help.faq_a1': 'يتم احتسابه بضرب أبعاد الكرتون (الطول × العرض × الارتفاع) ثم القسمة على 5000 كمعيار دولي لشركات الشحن.',
    'help.faq_q2': 'هل يتوفر شحن مخفض للطلاب المبتعثين من السعودية إلى أمريكا؟',
    'help.faq_a2': 'بكل تأكيد، تدعم شِب قيت عروض شحن مبتعثين استثنائية من السعودية إلى أمريكا وكندا وكافة دول الابتعاث بأسعار مخفضة وخصومات تزيد عن 60% مع كبرى الشركات.',
    'help.faq_q3': 'كيف يتم الشحن من دول الخليج وأوروبا إلى السعودية والعكس؟',
    'help.faq_a3': 'توفر حاسبة الشحن الدولي في المنصة إمكانية حساب تكلفة الشحن والضرائب للطرود الصادرة والواردة بين السعودية ودول مجلس التعاون وأوروبا بدقة متناهية مع خيارات التوصيل لباب المنزل.',

    // General / Actions
    'action.calculate': 'احسب تكلفة الشحن الآن',
    'action.calculating': 'جاري جلب واحتساب الأسعار...',
    'action.save': 'حفظ التغييرات',
    'action.cancel': 'إلغاء',
    'action.add': 'إضافة',
    'action.edit': 'تعديل',
    'action.delete': 'حذف',
    'action.print': 'طباعة الفاتورة',
    'action.close': 'إغلاق',
    'action.submit': 'إرسال',
    'action.confirm': 'تأكيد الطلب',
    'action.details': 'التفاصيل',
    'action.pay_now': 'سداد الفاتورة الآن',
    'action.view_invoice': 'عرض الفاتورة الضريبية',
    'action.apply': 'تطبيق',

    // Calculators (Tabs)
    'calc.tab.intl': 'الحاسبة الدولية والبعيدة 🌍',
    'calc.tab.local': 'شحن محلي مدمج (سلة وزد و OTO) 🇸🇦',
    'calc.local.title': 'بوابة الشحن المحلي الذكية',
    'calc.local.subtitle': 'احسب أسعار الشحن المحلي بين المدن السعودية لحظياً عبر بوابة OTO مع تفعيل فوري لشركات سبل، سمسا، أرامكس، وغيرها.',
    'calc.local.merchant_integration': 'تكامل لوجيستي ذكي مدمج للربط مع متاجر (Salla - Zid - WooCommerce)',
    
    // Calculator Form fields
    'form.sender_city': 'مدينة المرسل',
    'form.receiver_city': 'مدينة المستلم',
    'form.select_city': 'اختر المدينة',
    'form.from_country': 'من دولة',
    'form.to_country': 'إلى دولة',
    'form.select_country': 'اختر الدولة',
    'form.carton_count': 'عدد كراتين / طرود الشحنة',
    'form.carton': 'الكرتون',
    'form.weight': 'الوزن الفعلي (كجم)',
    'form.length': 'الطول (سم)',
    'form.width': 'العرض (سم)',
    'form.height': 'الارتفاع (سم)',
    'form.dimensions': 'الأبعاد (الطول × العرض × الارتفاع)',
    'form.volumetric_weight': 'الوزن الحجمي',
    'form.rated_weight': 'الوزن المعتمد للفاتورة',
    'form.heavy_alert': 'كرتون بوزن ثقيل زائد',
    'form.calculated_info': 'الوزن المعتمد هو الأكبر بين الفعلي والحجمي وفقاً للنظام الدولي لشركات الشحن.',

    // Results panel
    'results.title': 'نتائج المقارنة الفورية لأسعار الشحن المتاحة',
    'results.empty': 'يرجى إدخال المدن وتفاصيل الطرود ثم النقر على "احسب تكلفة الشحن الآن"',
    'results.carrier': 'الناقل اللوجستي',
    'results.delivery_time': 'مدة التوصيل المتوقعة',
    'results.base_price': 'سعر الشحن الأساسي',
    'results.markup': 'هامش الربح / الرسوم الإضافية',
    'results.vat': 'ضريبة القيمة المضافة (15%)',
    'results.total': 'المجموع الإجمالي للشحن والربح',
    'results.currency': 'ريال',
    'results.best_price': 'الأوفر سعراً 🌟',
    'results.fastest': 'الأسرع توصيلاً ⚡',
    'results.book': 'حجز الشحنة الآن وإنشاء بوليصة',

    // Checkout Modal
    'checkout.title': 'تأكيد حجز الشحنة وإصدار بوليصة الشحن',
    'checkout.receiver_info': 'معلومات المستلم التفصيلية',
    'checkout.receiver_name': 'اسم المستلم الثلاثي',
    'checkout.receiver_phone': 'رقم جوال المستلم',
    'checkout.receiver_address': 'عنوان التوصيل (الحي، الشارع، المعالم)',
    'checkout.payment_method': 'طريقة الدفع واحتساب التكلفة',
    'checkout.pay_balance': 'خصم من رصيد المحفظة المسبق',
    'checkout.pay_transfer': 'تحويل بنكي وإرفاق إيصال السداد',
    'checkout.bank_accounts': 'الحسابات البنكية المعتمدة للمنصة',
    'checkout.bank_name': 'مصرف الراجحي',
    'checkout.bank_holder': 'مؤسسة شِب قيت للخدمات اللوجستية',
    'checkout.bank_iban': 'SA9380000012345678901234',
    'checkout.receipt_upload': 'إرفاق صورة إيصال التحويل (PNG, JPG, PDF)',
    'checkout.receipt_uploaded': 'تم إرفاق إيصال السداد بنجاح',
    'checkout.summary_title': 'ملخص تسعيرة بوليصة الشحن الحالية',
    'checkout.base_cost': 'تكلفة الشحن لشركة النقل',
    'checkout.profit_applied': 'هامش ربح المنصة المعتمد',
    'checkout.discount_coupon': 'كود خصم / كوبون ترويجي',
    'checkout.coupon_applied': 'تم تطبيق الكوبون بنجاح (خصم {discount}%)',
    'checkout.invalid_coupon': 'الكوبون المدخل غير صالح أو منتهي الصلاحية',
    'checkout.btn_order': 'تأكيد الحجز وإصدار البوليصة فوراً',

    // Order Success Modal
    'success.title': 'تم إصدار بوليصة الشحن وحجز الطلب بنجاح! 🎉',
    'success.order_no': 'رقم الطلب بالمنصة',
    'success.tracking_no': 'رقم التتبع للناقل (Aramco / SMSA)',
    'success.tracking_desc': 'يمكنك تتبع حالة الشحنة مباشرة عبر إدخال رقم التتبع في الصفحة الرئيسية للمنصة.',
    'success.invoice_note': 'تم إصدار فاتورة ضريبية مبسطة مسودة للطلب، يمكنك تحميلها وطباعتها الآن.',
    'success.btn_invoice': 'تحميل / طباعة الفاتورة الفورية',
    'success.btn_close': 'العودة للرئيسية',

    // Invoices / Invoices Tab
    'invoice.tab_title': 'فواتير شحناتي الشهرية والضريبية',
    'invoice.portal_desc': 'استعرض فواتيرك الصادرة، سدد المبالغ المستحقة، وحمّل الفاتورة الضريبية الرسمية لتقديمها لهيئة الزكاة والضريبة والجمارك.',
    'invoice.table.no': 'رقم الفاتورة',
    'invoice.table.date': 'التاريخ',
    'invoice.table.shipments': 'عدد الشحنات المشمولة',
    'invoice.table.amount': 'المبلغ الإجمالي المستحق',
    'invoice.table.status': 'حالة السداد',
    'invoice.status.paid': 'مدفوعة بالكامل',
    'invoice.status.pending': 'بانتظار مراجعة إيصال السداد',
    'invoice.status.unpaid': 'غير مدفوعة (مستحقة)',
    
    // Printable Invoice (Tax Invoice)
    'tax_invoice.title': 'فاتورة ضريبية مبسطة / Tax Invoice',
    'tax_invoice.seller': 'المورد (البائع): منصة شِب قيت للخدمات اللوجستية',
    'tax_invoice.vat_no': 'الرقم الضريبي (VAT): 310234567800003',
    'tax_invoice.buyer': 'العميل المستفيد',
    'tax_invoice.item': 'الخدمة اللوجستية',
    'tax_invoice.qty': 'الكمية',
    'tax_invoice.unit_price': 'سعر الوحدة',
    'tax_invoice.subtotal': 'المجموع الخاضع للضريبة',
    'tax_invoice.vat_amount': 'مبلغ ضريبة القيمة المضافة (15%)',
    'tax_invoice.total_amount': 'المبلغ الإجمالي المستحق (شاملاً الضريبة)',
    'tax_invoice.authorized_seal': 'الختم والتوقيع الرسمي المعتمد',
    'tax_invoice.qr_desc': 'فاتورة إلكترونية معتمدة مطابقة لمتطلبات هيئة الزكاة والضريبة والجمارك (فاتورة).',

    // Admin Panel Tab Labels
    'admin.tab.rates': 'تسعيرة الشركات والأقاليم',
    'admin.tab.orders': 'إدارة الطلبات والشحنات الصادرة',
    'admin.tab.users': 'إدارة المستخدمين والأرصدة',
    'admin.tab.coupons': 'إدارة كوبونات الخصم',
    'admin.tab.settings': 'إعدادات النظام العامة والربط',
    'admin.tab.google_backup': 'النسخ الاحتياطي السحابي لجوجل',

    // Tracking Panel
    'tracking.title': 'تتبع حالة شحنتك الموحد 📦',
    'tracking.placeholder': 'أدخل رقم بوليصة الشحن أو رقم التتبع هنا...',
    'tracking.btn': 'تتبع الآن',
    'tracking.step1': 'تم إنشاء الطلب وبانتظار استلام المندوب',
    'tracking.step2': 'تم استلام الشحنة في مستودع فرز الناقل',
    'tracking.step3': 'الشحنة خارجة للتوصيل مع المندوب للمستلم',
    'tracking.step4': 'تم توصيل الشحنة بنجاح واستلام التوقيع الإلكتروني',

    // Footer
    'footer.rights': 'جميع الحقوق محفوظة © 2026 منصة شِب قيت للخدمات اللوجستية المحدودة.',
    'footer.desc': 'الحل اللوجستي الذكي الأسرع والأوفر لمتاجر التجارة الإلكترونية لحساب ومقارنة أسعار الشحن لحظياً في المملكة العربية السعودية ودول مجلس التعاون الخليجي.',
    'footer.links.calc': 'حاسبة الشحن الفورية',
    'footer.links.local': 'الربط المحلي OTO',
    'footer.links.help': 'مركز المساعدة والأسئلة الشائعة',
    'footer.links.admin': 'دخول المسؤولين والمالك'
  },
  en: {
    // Header & Brand
    'brand.title': 'ShipGate Portal',
    'brand.subtitle': 'Instant Freight Shipping Rate Comparison',
    'brand.sync_realtime': 'Synced Live',
    'brand.sync_local': 'Local Secure Save',
    'brand.sync_backup': 'Safe Cloud Backup',
    'header.login': 'Login / Register Account',
    'header.logout': 'Sign Out',
    'header.admin_panel': 'Admin & Rate Dashboard',
    'header.main_calculator': 'Main Calculator',
    'header.owner_system': 'Owner System',

    // Hero Section
    'hero.title_p1': 'Grab the Best Shipping Rates',
    'hero.title_p2': 'in 1 Second! 📦',
    'hero.desc': 'A unified smart platform to compare and calculate domestic shipping inside Saudi Arabia, discounted shipping for scholarship students (mubta3atheen) from Saudi Arabia to the USA, and international freight routes between GCC, Europe, and Saudi Arabia with SPL, SMSA, Aramex, and DHL.',
    'hero.stat.comparison': 'Instant Comparison',
    'hero.stat.companies': '6+ Global & Local Carriers',
    'hero.stat.accuracy': '100% Dimensional & Actual Weight Accuracy',
    'hero.features.title': 'Why Choose ShipGate?',
    'hero.features.desc1': 'Instant, smart rate comparison that secures the best profit margins for both individuals and merchants.',
    'hero.features.desc2': 'Precise calculation of billable volumetric weight according to international standards (divisor 5000) for scholar and general cargo.',
    'hero.features.desc3': 'Professional management and printing of monthly tax invoices with easy integrations for Saudi-GCC-Europe logistics.',

    // Support & Help
    'help.title': 'Help Center & Real-time Logistic Support',
    'help.subtitle': 'We are here to assist you 24/7 in organizing domestic and international shipments seamlessly',
    'help.chat_title': 'Live Support Chat',
    'help.chat_desc': 'Reach out now via WhatsApp or live chat to resolve any questions regarding domestic shipping, USA student rates, or Europe-GCC cargo.',
    'help.faq_title': 'Frequently Asked Questions & Solutions',
    'help.faq_q1': 'How is volumetric weight calculated for domestic and international shipments?',
    'help.faq_a1': 'It is calculated by multiplying the carton dimensions (Length × Width × Height) and then dividing by 5000 as the international carrier standard.',
    'help.faq_q2': 'Is there a shipping discount for scholarship students (mubta3atheen) from Saudi Arabia to the USA?',
    'help.faq_a2': 'Yes, ShipGate provides highly discounted shipping rates for students and scholars from Saudi Arabia to the USA, Canada, and global destinations, offering up to 60% savings with top carriers.',
    'help.faq_q3': 'How does shipping work between Europe, GCC, and Saudi Arabia?',
    'help.faq_a3': 'Our international comparison engine handles precise import/export calculations and duties for packages sent between Saudi Arabia, all Arabian Gulf countries, and Europe with convenient door-to-door delivery.',

    // General / Actions
    'action.calculate': 'Calculate Shipping Cost Now',
    'action.calculating': 'Calculating & fetching rates...',
    'action.save': 'Save Changes',
    'action.cancel': 'Cancel',
    'action.add': 'Add New',
    'action.edit': 'Edit',
    'action.delete': 'Delete',
    'action.print': 'Print Tax Invoice',
    'action.close': 'Close',
    'action.submit': 'Submit',
    'action.confirm': 'Confirm Order',
    'action.details': 'Details',
    'action.pay_now': 'Pay Invoice Now',
    'action.view_invoice': 'View Tax Invoice',
    'action.apply': 'Apply',

    // Calculators (Tabs)
    'calc.tab.intl': 'International Shipping Calculator 🌍',
    'calc.tab.local': 'Local Shipping Integration (Salla / Zid / OTO) 🇸🇦',
    'calc.local.title': 'Smart Local Shipping Portal',
    'calc.local.subtitle': 'Calculate real-time shipping costs between Saudi cities using OTO gateway, enabling instant rates for SPL, SMSA, Aramex, etc.',
    'calc.local.merchant_integration': 'Smart Logistic Integration for stores (Salla - Zid - WooCommerce)',

    // Calculator Form fields
    'form.sender_city': 'Sender City',
    'form.receiver_city': 'Receiver City',
    'form.select_city': 'Select City',
    'form.from_country': 'From Country',
    'form.to_country': 'To Country',
    'form.select_country': 'Select Country',
    'form.carton_count': 'Number of Cartons / Packages',
    'form.carton': 'Carton',
    'form.weight': 'Actual Weight (kg)',
    'form.length': 'Length (cm)',
    'form.width': 'Width (cm)',
    'form.height': 'Height (cm)',
    'form.dimensions': 'Dimensions (L × W × H)',
    'form.volumetric_weight': 'Volumetric Weight',
    'form.rated_weight': 'Billable Weight',
    'form.heavy_alert': 'Heavy overweight package detected',
    'form.calculated_info': 'Billable weight is the greater of actual and volumetric weight according to international carrier terms.',

    // Results panel
    'results.title': 'Instant Shipping Comparison Rates',
    'results.empty': 'Please select cities and enter package details, then click "Calculate Shipping Cost Now"',
    'results.carrier': 'Logistics Carrier',
    'results.delivery_time': 'Est. Delivery Time',
    'results.base_price': 'Base Carrier Cost',
    'results.markup': 'Markup / Service Fee',
    'results.vat': 'VAT Tax (15%)',
    'results.total': 'Total Price (Incl. Profit & Tax)',
    'results.currency': 'SAR',
    'results.best_price': 'Cheapest Price 🌟',
    'results.fastest': 'Fastest Delivery ⚡',
    'results.book': 'Book Shipment & Issue Label',

    // Checkout Modal
    'checkout.title': 'Confirm Shipment Booking & Issue Waybill',
    'checkout.receiver_info': 'Detailed Receiver Information',
    'checkout.receiver_name': 'Full Receiver Name (Triple)',
    'checkout.receiver_phone': 'Receiver Mobile Number',
    'checkout.receiver_address': 'Delivery Address (District, Street, Landmarks)',
    'checkout.payment_method': 'Payment Method & Billing',
    'checkout.pay_balance': 'Deduct from Prepaid Wallet Balance',
    'checkout.pay_transfer': 'Bank Wire Transfer & Upload Receipt',
    'checkout.bank_accounts': 'Approved Corporate Bank Accounts',
    'checkout.bank_name': 'Al Rajhi Bank',
    'checkout.bank_holder': 'ShipGate Logistics Services Est.',
    'checkout.bank_iban': 'SA9380000012345678901234',
    'checkout.receipt_upload': 'Upload Transfer Receipt (PNG, JPG, PDF)',
    'checkout.receipt_uploaded': 'Receipt uploaded successfully',
    'checkout.summary_title': 'Current Shipment Waybill Cost Breakdown',
    'checkout.base_cost': 'Carrier Freight Base Cost',
    'checkout.profit_applied': 'Approved Platform Markup Margin',
    'checkout.discount_coupon': 'Promo Code / Discount Coupon',
    'checkout.coupon_applied': 'Coupon applied successfully ({discount}% discount)',
    'checkout.invalid_coupon': 'The coupon code entered is invalid or expired',
    'checkout.btn_order': 'Confirm Booking & Print Waybill Now',

    // Order Success Modal
    'success.title': 'Waybill Issued & Shipment Booked Successfully! 🎉',
    'success.order_no': 'Platform Order ID',
    'success.tracking_no': 'Carrier Tracking Number (Aramex / SMSA)',
    'success.tracking_desc': 'You can track the shipment status in real-time by entering this tracking number on our main page.',
    'success.invoice_note': 'A simplified tax invoice has been generated for this order. You can view, download, or print it below.',
    'success.btn_invoice': 'View / Print Tax Invoice',
    'success.btn_close': 'Back to Homepage',

    // Invoices / Invoices Tab
    'invoice.tab_title': 'My Tax Invoices & Monthly Billing',
    'invoice.portal_desc': 'Review issued invoices, complete payments, and download official tax invoices compliant with Zakat, Tax and Customs Authority (ZATCA) regulations.',
    'invoice.table.no': 'Invoice No.',
    'invoice.table.date': 'Issue Date',
    'invoice.table.shipments': 'Covered Shipments',
    'invoice.table.amount': 'Total Owed Amount',
    'invoice.table.status': 'Payment Status',
    'invoice.status.paid': 'Fully Paid',
    'invoice.status.pending': 'Awaiting Transfer Approval',
    'invoice.status.unpaid': 'Unpaid (Overdue)',

    // Printable Invoice (Tax Invoice)
    'tax_invoice.title': 'Simplified Tax Invoice / فاتورة ضريبية مبسطة',
    'tax_invoice.seller': 'Seller: ShipGate Logistics Services Est.',
    'tax_invoice.vat_no': 'Seller Tax Registration (VAT): 310234567800003',
    'tax_invoice.buyer': 'Customer Name',
    'tax_invoice.item': 'Logistical Freight Service',
    'tax_invoice.qty': 'Qty',
    'tax_invoice.unit_price': 'Unit Price',
    'tax_invoice.subtotal': 'Subtotal (Excl. VAT)',
    'tax_invoice.vat_amount': 'VAT Amount (15%)',
    'tax_invoice.total_amount': 'Total Amount Due (Incl. VAT)',
    'tax_invoice.authorized_seal': 'Official Authorized Seal',
    'tax_invoice.qr_desc': 'Approved electronic invoice matching the standards of Zakat, Tax and Customs Authority (FATOORA).',

    // Admin Panel Tab Labels
    'admin.tab.rates': 'Pricing Rates & Zones',
    'admin.tab.orders': 'Manage Shipments & Issued Waybills',
    'admin.tab.users': 'Manage Users & Balances',
    'admin.tab.coupons': 'Manage Discount Coupons',
    'admin.tab.settings': 'General System Settings & Integrations',
    'admin.tab.google_backup': 'Google Drive Cloud Backup',

    // Tracking Panel
    'tracking.title': 'Unified Shipment Tracking Hub 📦',
    'tracking.placeholder': 'Enter your waybill or tracking number here...',
    'tracking.btn': 'Track Status',
    'tracking.step1': 'Order created & waiting for courier pick-up',
    'tracking.step2': 'Shipment received at carrier sorting facility',
    'tracking.step3': 'Shipment out for delivery with local courier',
    'tracking.step4': 'Shipment delivered successfully & signed electronically',

    // Footer
    'footer.rights': 'All Rights Reserved © 2026 ShipGate Logistics Services Co. Ltd.',
    'footer.desc': 'The fastest and most cost-effective logistic calculator and comparison platform for e-commerce merchants in Saudi Arabia and the GCC region.',
    'footer.links.calc': 'Instant Shipping Calculator',
    'footer.links.local': 'Local OTO Integration',
    'footer.links.help': 'Help Center & FAQ',
    'footer.links.admin': 'Admin & Owner Access'
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('shipgate_lang');
    return (saved as Language) || 'ar';
  });

  const toggleLanguage = () => {
    setLanguage((prev) => {
      const next = prev === 'ar' ? 'en' : 'ar';
      localStorage.setItem('shipgate_lang', next);
      return next;
    });
  };

  useEffect(() => {
    // Update document dir and lang attributes
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const t = (key: string): string => {
    return translations[language][key] || translations['ar'][key] || key;
  };

  const isAr = language === 'ar';
  const dir = isAr ? 'rtl' : 'ltr';

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t, isAr, dir }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
