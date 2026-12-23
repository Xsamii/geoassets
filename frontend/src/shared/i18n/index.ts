import type { Lang, Condition } from '../types/domain';
const en = {
  productDescription: 'Geographic asset management', workspace: 'WORKSPACE', mainNavigation: 'Main navigation', mapDashboard: 'Map dashboard', mapDashboardHelp: 'Where are your assets, and how are they doing?', clearerAssets: 'A clearer view of your assets', loginHeadline: 'Every asset. In the right place.', loginIntroduction: 'Record assets, locate them and understand their condition in one simple workspace.', authorizedUsers: 'For authorized users only', exploreMap: 'Explore assets on the map', exploreMapHelp: 'Select a marker or an asset to preview its information.', openAssetList: 'Open asset list', assetPreview: 'Asset preview', closePreview: 'Close preview', previewHintTitle: 'From location to detail', previewHint: 'Choose a marker or a result to preview its information here.', noNotes: 'No notes', viewAssetDetails: 'View asset details', searchAndFilters: 'Search',
  clean: 'Clean (no labels)',
  assetSummary: 'Asset summary', totalAssets: 'Total assets', currentResults: 'Current search results',
  basemap: 'Basemap', streets: 'Streets', satellite: 'Satellite',
  mapTools: 'Map tools', zoomIn: 'Zoom in', zoomOut: 'Zoom out', fullExtent: 'Full extent', zoomSelected: 'Selected asset', fullscreen: 'Fullscreen', exitFullscreen: 'Exit fullscreen', fullscreenUnavailable: 'Fullscreen is unavailable in this browser.', legend: 'Legend', mapCenter: 'Map center (lat, lon)', zoomLevel: 'Zoom level', mappedAssets: 'Assets on map', viewDetails: 'Details',
  product: 'GeoAssets', subtitle: 'Your assets, in place', signIn: 'Sign in', signOut: 'Sign out', username: 'Username', password: 'Password', language: 'العربية', previousResults: 'Showing the previous successful results until a new complete search succeeds',
  assets: 'Assets', categories: 'Categories', register: 'Register asset', search: 'Search by asset name or number', apply: 'Search', refresh: 'Refresh',
  loading: 'Loading…', retry: 'Retry', cancel: 'Cancel', save: 'Save', close: 'Close', name: 'Asset name', category: 'Category', condition: 'Condition',
  longitude: 'Longitude', latitude: 'Latitude', notes: 'Notes', location: 'Location', locationHelp: 'Select a point on the map, enter coordinates, or use your current location. Saudi boundaries are checked by the server.',
  useLocation: 'Use my location', good: 'Good', maintenance: 'Needs maintenance', out_of_service: 'Out of service', noResults: 'No matching assets',
  results: 'Matching assets', details: 'Asset details', number: 'Asset number', registered: 'Registration date', nameAr: 'Arabic name', nameEn: 'English name', edit: 'Edit',
  newCategory: 'New category', saveCategory: 'Save category', mapUnavailable: 'Map unavailable. The list, details and coordinate fields remain available.',
  mapRetry: 'Retry map', nearby: 'Nearby assets found', nearbyHelp: 'These assets in the same category are within 10 metres. Review them before continuing.',
  continueSave: 'Continue and save a separate asset', returnForm: 'Return to form', unknown: 'The save outcome is uncertain. Keep this form open and verify the original operation or retry safely.',
  verify: 'Check save outcome', safeRetry: 'Retry the same save', rejected: 'The operation was not applied. You can edit the form and try again.',
  geoError: 'Your location could not be obtained. Select a map point or enter coordinates.',
  connection: 'Service unavailable. Check the connection and retry.', stale: 'This category changed. Reload the latest version, review it and reapply your changes.',
  access: 'You no longer have permission for this action.', validPoint: 'Enter valid longitude and latitude.', distance: 'Distance (m)',
  sessionExpired: 'Your session ended. Sign in again.', noCategories: 'Create a category before registering an asset.',
  bootstrap: 'Connect to GeoAssets', validating: 'Checking location and nearby assets…', saved: 'Saved successfully', selectedPoint: 'Selected point',
  reloadCategory: 'Load latest category', readonly: 'Viewer', admin: 'Administrator', matchesAtPoint: 'Assets at this point',
  photoDeferred: 'Photo workflows follow in a later release.', trace: 'Reference', unknownStill: 'Outcome is still unknown. Retry the same save or check again.'
};
type Key = keyof typeof en;
const ar: Record<Key,string> = {
  productDescription: 'إدارة الأصول الجغرافية', workspace: 'مساحة العمل', mainNavigation: 'التنقل الرئيسي', mapDashboard: 'الخريطة والمؤشرات', mapDashboardHelp: 'أين أصولك؟ وما حالتها؟', clearerAssets: 'صورة أوضح لأصولك', loginHeadline: 'كل أصل. في مكانه الصحيح.', loginIntroduction: 'سجل الأصول وحدد مواقعها وتابع حالتها من مساحة واحدة سهلة الاستخدام.', authorizedUsers: 'للمستخدمين المصرح لهم فقط', exploreMap: 'استكشف الأصول على الخريطة', exploreMapHelp: 'حدد علامة أو أصلًا لمعاينة بياناته.', openAssetList: 'عرض قائمة الأصول', assetPreview: 'معاينة الأصل', closePreview: 'إغلاق المعاينة', previewHintTitle: 'من الموقع إلى التفاصيل', previewHint: 'اختر علامة على الخريطة أو أصلًا من القائمة لمعاينة بياناته هنا.', noNotes: 'لا توجد ملاحظات', viewAssetDetails: 'عرض تفاصيل الأصل', searchAndFilters: 'البحث',
  clean: 'خريطة مبسطة بدون أسماء',
  assetSummary: 'ملخص الأصول', totalAssets: 'إجمالي الأصول', currentResults: 'نتائج البحث الحالية',
  basemap: 'الخريطة الأساسية', streets: 'الشوارع', satellite: 'صور الأقمار الصناعية',
  mapTools: 'أدوات الخريطة', zoomIn: 'تكبير', zoomOut: 'تصغير', fullExtent: 'عرض جميع الأصول', zoomSelected: 'الأصل المحدد', fullscreen: 'ملء الشاشة', exitFullscreen: 'إنهاء ملء الشاشة', fullscreenUnavailable: 'ملء الشاشة غير متاح في هذا المتصفح.', legend: 'مفتاح الخريطة', mapCenter: 'مركز الخريطة (عرض، طول)', zoomLevel: 'مستوى التكبير', mappedAssets: 'الأصول على الخريطة', viewDetails: 'التفاصيل',
  product: 'GeoAssets', subtitle: 'أصولك، في مكانها', signIn: 'تسجيل الدخول', signOut: 'تسجيل الخروج', username: 'اسم المستخدم', password: 'كلمة المرور', language: 'English', previousResults: 'نعرض آخر نتائج ناجحة حتى ينجح البحث الجديد بالكامل',
  assets: 'الأصول', categories: 'التصنيفات', register: 'تسجيل أصل', search: 'البحث باسم الأصل أو رقمه', apply: 'بحث', refresh: 'تحديث', loading: 'جاري التحميل…', retry: 'إعادة المحاولة',
  cancel: 'إلغاء', save: 'حفظ', close: 'إغلاق', name: 'اسم الأصل', category: 'التصنيف', condition: 'الحالة', longitude: 'خط الطول', latitude: 'خط العرض', notes: 'ملاحظات',
  location: 'الموقع', locationHelp: 'حدد نقطة على الخريطة أو أدخل الإحداثيات أو استخدم موقعك الحالي. يتحقق الخادم من حدود السعودية.', useLocation: 'استخدام موقعي',
  good: 'بحالة جيدة', maintenance: 'يحتاج إلى صيانة', out_of_service: 'خارج الخدمة', noResults: 'لا توجد أصول مطابقة', results: 'الأصول المطابقة', details: 'تفاصيل الأصل',
  number: 'رقم الأصل', registered: 'تاريخ التسجيل', nameAr: 'الاسم بالعربية', nameEn: 'الاسم بالإنجليزية', edit: 'تعديل', newCategory: 'تصنيف جديد', saveCategory: 'حفظ التصنيف',
  mapUnavailable: 'الخريطة غير متاحة. يمكنك استخدام القائمة والتفاصيل وحقول الإحداثيات.', mapRetry: 'إعادة تحميل الخريطة', nearby: 'توجد أصول متقاربة',
  nearbyHelp: 'هذه الأصول من التصنيف نفسه تقع على مسافة ١٠ أمتار أو أقل. راجعها قبل المتابعة.', continueSave: 'المتابعة وحفظ أصل مستقل', returnForm: 'العودة للنموذج',
  unknown: 'نتيجة الحفظ غير مؤكدة. أبقِ النموذج مفتوحًا وتحقق من العملية الأصلية أو أعد إرسالها بأمان.', verify: 'التحقق من نتيجة الحفظ', safeRetry: 'إعادة الحفظ نفسه بأمان',
  rejected: 'لم يتم تطبيق العملية. يمكنك تعديل النموذج والمحاولة مجددًا.', geoError: 'تعذر الحصول على موقعك. حدد نقطة أو أدخل الإحداثيات.',
  connection: 'الخدمة غير متاحة. تحقق من الاتصال وأعد المحاولة.', stale: 'تم تغيير التصنيف. حمّل أحدث نسخة وراجعها ثم أعد تطبيق تعديلاتك.', access: 'لم تعد لديك صلاحية لهذه العملية.',
  validPoint: 'أدخل خط طول وخط عرض صالحين.', distance: 'المسافة بالمتر', sessionExpired: 'انتهت الجلسة. سجل الدخول مجددًا.', noCategories: 'أنشئ تصنيفًا قبل تسجيل أصل.',
  bootstrap: 'الاتصال بـ GeoAssets', validating: 'جاري فحص الموقع والأصول المتقاربة…', saved: 'تم الحفظ بنجاح', selectedPoint: 'النقطة المختارة', reloadCategory: 'تحميل أحدث تصنيف',
  readonly: 'مستعرض', admin: 'مدير النظام', matchesAtPoint: 'الأصول في هذه النقطة', photoDeferred: 'إدارة الصور ستتوفر في إصدار لاحق.', trace: 'مرجع', unknownStill: 'النتيجة ما زالت غير مؤكدة. أعد الحفظ نفسه أو تحقق مجددًا.'
};
export const text = (lang: Lang, key: Key): string => (lang === 'ar' ? ar : en)[key];
export const conditionLabel = (lang: Lang, value: Condition) => text(lang, value);
export const dateLabel = (lang: Lang, value: string) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { timeZone: 'Asia/Riyadh', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(value));
