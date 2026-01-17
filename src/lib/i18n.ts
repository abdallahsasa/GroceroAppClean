import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'en' | 'ar' | 'tr';

export const LANGUAGES: { code: Language; name: string; nativeName: string; rtl: boolean }[] = [
  { code: 'en', name: 'English', nativeName: 'English', rtl: false },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', rtl: true },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', rtl: false },
];

// ============================================
// TRANSLATIONS
// ============================================

const translations = {
  en: {
    // App
    appName: 'Grocero',

    // Tabs
    myList: 'My List',
    smartList: 'Smart List',
    settings: 'Settings',

    // My List Screen
    groceryList: 'Grocery List',
    noItems: 'No items',
    remaining: 'remaining',
    save: 'Save',
    addItems: 'Add items to your list...',
    completed: 'Completed',
    clear: 'Clear',
    emptyListTitle: 'Your list is ready when you are.',
    emptyListSubtitle: 'Add what you usually buy.',
    recentLists: 'Recent Lists',
    items: 'items',
    today: 'Today',
    yesterday: 'Yesterday',
    daysAgo: 'days ago',

    // Save Template Modal
    saveAsTemplate: 'Save as Template',
    templateName: 'Template Name',
    saveTemplate: 'Save Template',
    findTemplatesHint: 'Find your templates in the Smart List tab',

    // Quantity Modal
    setQuantity: 'Set Quantity',

    // Smart List Screen
    readyLists: 'Ready Lists',
    probablyOutOf: 'Probably Out Of',
    addAll: 'Add all',
    add: 'Add',
    history: 'History',
    thisWeek: 'This Week',
    thisMonth: 'This Month',
    older: 'Older',
    noHistory: 'No purchase history yet',
    startShopping: 'Start shopping to build your history',
    weeklyBasics: 'Weekly Basics',
    soloEssentials: 'Solo Essentials',
    familyStaples: 'Family Staples',
    myTemplates: 'My Templates',

    // Settings Screen
    groceryReminders: 'Grocery Reminders',
    remindersOff: 'Off',
    remindersOn: 'On',
    reminderTime: 'Reminder Time',
    reminderDays: 'Reminder Days',
    preferences: 'Preferences',
    householdSize: 'Household Size',
    shoppingFrequency: 'Shopping Frequency',
    dietPreference: 'Diet Preference',
    language: 'Language',
    templates: 'Templates',
    saveCurrentList: 'Save Current List as Template',
    manageTemplates: 'My Templates',

    // Household sizes
    justMe: 'Just me',
    twoPeople: 'Two people',
    family: 'Family',

    // Shopping frequency
    weekly: 'Weekly',
    twiceAWeek: 'Twice a week',

    // Diet preferences
    normal: 'Normal',
    vegetarian: 'Vegetarian',
    noPork: 'No pork',

    // Days
    sunday: 'Sun',
    monday: 'Mon',
    tuesday: 'Tue',
    wednesday: 'Wed',
    thursday: 'Thu',
    friday: 'Fri',
    saturday: 'Sat',

    // Actions
    delete: 'Delete',
    cancel: 'Cancel',
    done: 'Done',
    addedToList: 'Added to list',

    // Units
    pcs: 'pcs',
    kg: 'kg',
    g: 'g',
    l: 'L',
    ml: 'ml',
  },

  ar: {
    // App
    appName: 'جروسيرو',

    // Tabs
    myList: 'قائمتي',
    smartList: 'القائمة الذكية',
    settings: 'الإعدادات',

    // My List Screen
    groceryList: 'قائمة البقالة',
    noItems: 'لا توجد عناصر',
    remaining: 'متبقي',
    save: 'حفظ',
    addItems: 'أضف عناصر إلى قائمتك...',
    completed: 'مكتمل',
    clear: 'مسح',
    emptyListTitle: 'قائمتك جاهزة عندما تكون جاهزاً.',
    emptyListSubtitle: 'أضف ما تشتريه عادة.',
    recentLists: 'القوائم الأخيرة',
    items: 'عناصر',
    today: 'اليوم',
    yesterday: 'أمس',
    daysAgo: 'أيام مضت',

    // Save Template Modal
    saveAsTemplate: 'حفظ كقالب',
    templateName: 'اسم القالب',
    saveTemplate: 'حفظ القالب',
    findTemplatesHint: 'ابحث عن قوالبك في القائمة الذكية',

    // Quantity Modal
    setQuantity: 'تحديد الكمية',

    // Smart List Screen
    readyLists: 'قوائم جاهزة',
    probablyOutOf: 'ربما نفد',
    addAll: 'إضافة الكل',
    add: 'إضافة',
    history: 'السجل',
    thisWeek: 'هذا الأسبوع',
    thisMonth: 'هذا الشهر',
    older: 'أقدم',
    noHistory: 'لا يوجد سجل شراء بعد',
    startShopping: 'ابدأ التسوق لبناء سجلك',
    weeklyBasics: 'أساسيات أسبوعية',
    soloEssentials: 'أساسيات فردية',
    familyStaples: 'أساسيات عائلية',
    myTemplates: 'قوالبي',

    // Settings Screen
    groceryReminders: 'تذكيرات البقالة',
    remindersOff: 'إيقاف',
    remindersOn: 'تشغيل',
    reminderTime: 'وقت التذكير',
    reminderDays: 'أيام التذكير',
    preferences: 'التفضيلات',
    householdSize: 'حجم الأسرة',
    shoppingFrequency: 'معدل التسوق',
    dietPreference: 'تفضيل النظام الغذائي',
    language: 'اللغة',
    templates: 'القوالب',
    saveCurrentList: 'حفظ القائمة الحالية كقالب',
    manageTemplates: 'قوالبي',

    // Household sizes
    justMe: 'أنا فقط',
    twoPeople: 'شخصان',
    family: 'عائلة',

    // Shopping frequency
    weekly: 'أسبوعياً',
    twiceAWeek: 'مرتين في الأسبوع',

    // Diet preferences
    normal: 'عادي',
    vegetarian: 'نباتي',
    noPork: 'بدون لحم خنزير',

    // Days
    sunday: 'أحد',
    monday: 'إثنين',
    tuesday: 'ثلاثاء',
    wednesday: 'أربعاء',
    thursday: 'خميس',
    friday: 'جمعة',
    saturday: 'سبت',

    // Actions
    delete: 'حذف',
    cancel: 'إلغاء',
    done: 'تم',
    addedToList: 'تمت الإضافة إلى القائمة',

    // Units
    pcs: 'قطعة',
    kg: 'كغ',
    g: 'غ',
    l: 'ل',
    ml: 'مل',
  },

  tr: {
    // App
    appName: 'Grocero',

    // Tabs
    myList: 'Listem',
    smartList: 'Akıllı Liste',
    settings: 'Ayarlar',

    // My List Screen
    groceryList: 'Alışveriş Listesi',
    noItems: 'Öğe yok',
    remaining: 'kalan',
    save: 'Kaydet',
    addItems: 'Listenize öğe ekleyin...',
    completed: 'Tamamlandı',
    clear: 'Temizle',
    emptyListTitle: 'Listeniz hazır olduğunuzda hazır.',
    emptyListSubtitle: 'Genellikle aldıklarınızı ekleyin.',
    recentLists: 'Son Listeler',
    items: 'öğe',
    today: 'Bugün',
    yesterday: 'Dün',
    daysAgo: 'gün önce',

    // Save Template Modal
    saveAsTemplate: 'Şablon Olarak Kaydet',
    templateName: 'Şablon Adı',
    saveTemplate: 'Şablonu Kaydet',
    findTemplatesHint: 'Şablonlarınızı Akıllı Liste sekmesinde bulun',

    // Quantity Modal
    setQuantity: 'Miktar Belirle',

    // Smart List Screen
    readyLists: 'Hazır Listeler',
    probablyOutOf: 'Muhtemelen Bitti',
    addAll: 'Hepsini ekle',
    add: 'Ekle',
    history: 'Geçmiş',
    thisWeek: 'Bu Hafta',
    thisMonth: 'Bu Ay',
    older: 'Eski',
    noHistory: 'Henüz satın alma geçmişi yok',
    startShopping: 'Geçmişinizi oluşturmak için alışverişe başlayın',
    weeklyBasics: 'Haftalık Temel',
    soloEssentials: 'Tekli Temel',
    familyStaples: 'Aile Temel',
    myTemplates: 'Şablonlarım',

    // Settings Screen
    groceryReminders: 'Alışveriş Hatırlatıcıları',
    remindersOff: 'Kapalı',
    remindersOn: 'Açık',
    reminderTime: 'Hatırlatma Zamanı',
    reminderDays: 'Hatırlatma Günleri',
    preferences: 'Tercihler',
    householdSize: 'Hane Büyüklüğü',
    shoppingFrequency: 'Alışveriş Sıklığı',
    dietPreference: 'Diyet Tercihi',
    language: 'Dil',
    templates: 'Şablonlar',
    saveCurrentList: 'Mevcut Listeyi Şablon Olarak Kaydet',
    manageTemplates: 'Şablonlarım',

    // Household sizes
    justMe: 'Sadece ben',
    twoPeople: 'İki kişi',
    family: 'Aile',

    // Shopping frequency
    weekly: 'Haftalık',
    twiceAWeek: 'Haftada iki kez',

    // Diet preferences
    normal: 'Normal',
    vegetarian: 'Vejetaryen',
    noPork: 'Domuz eti yok',

    // Days
    sunday: 'Paz',
    monday: 'Pzt',
    tuesday: 'Sal',
    wednesday: 'Çar',
    thursday: 'Per',
    friday: 'Cum',
    saturday: 'Cmt',

    // Actions
    delete: 'Sil',
    cancel: 'İptal',
    done: 'Tamam',
    addedToList: 'Listeye eklendi',

    // Units
    pcs: 'adet',
    kg: 'kg',
    g: 'g',
    l: 'L',
    ml: 'ml',
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

// ============================================
// LANGUAGE STORE
// ============================================

interface LanguageState {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  isRTL: () => boolean;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      language: 'en',

      setLanguage: (lang: Language) => {
        set({ language: lang });
      },

      t: (key: TranslationKey) => {
        const lang = get().language;
        return translations[lang][key] ?? translations.en[key] ?? key;
      },

      isRTL: () => {
        const lang = get().language;
        return LANGUAGES.find((l) => l.code === lang)?.rtl ?? false;
      },
    }),
    {
      name: 'grocero-language',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ language: state.language }),
    }
  )
);

// Helper hook for translations
export function useTranslation() {
  const language = useLanguageStore((s) => s.language);
  const t = useLanguageStore((s) => s.t);
  const isRTL = useLanguageStore((s) => s.isRTL);
  const setLanguage = useLanguageStore((s) => s.setLanguage);

  return { t, language, isRTL: isRTL(), setLanguage };
}
