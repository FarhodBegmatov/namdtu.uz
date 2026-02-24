export const NAVIGATION_MESSAGES = {
    SUCCESS: {
        ITEM_CREATED: "Element qo'shildi",
        ITEM_UPDATED: 'Element yangilandi',
        ITEM_DELETED: "Element o'chirildi",
        MENU_CREATED: 'Menyu yaratildi',
        MENU_DELETED: "Menyu o'chirildi",
        ORDER_SAVED: 'Tartiblash saqlandi',
        CHANGES_SAVED: 'Muvaffaqiyatli saqlandi',
    },
    ERROR: {
        LOAD_FAILED: 'Navigation yuklanmadi',
        SAVE_FAILED: 'Saqlashda xatolik yuz berdi',
        CREATE_FAILED: "Element qo'shishda xatolik",
        UPDATE_FAILED: 'Yangilashda xatolik',
        DELETE_FAILED: "O'chirishda xatolik",
        MENU_NOT_FOUND: 'Menyu topilmadi',
        NO_ACTIVE_MENU: 'Aktiv menyu tanlanmagan',
        SELECT_MENU_FIRST: 'Iltimos, avval menyu tanlang',
        INVALID_PARENT: "Noto'g'ri asosiy element tanlandi!",
    },
    CONFIRM: {
        DELETE_ITEM: "Bu elementni o'chirmoqchimisiz?",
        DELETE_MENU: "Bu menyuni o'chirmoqchimisiz?",
    },
    INFO: {
        UNSAVED_CHANGES: 'O\'zgarishlar saqlanmagan! "Saqlash" tugmasini bosing.',
        NO_ITEMS: "Bu menyuda hech qanday element yo'q",
        NO_MENUS: "Hozircha menyu yo'q",
    },
} as const;

export const DEFAULT_MENU_NAME = 'Unnamed Menu';

export const DRAG_ACTIVATION_DISTANCE = 8;

export const URL_PREFIXES = {
    uz: '/uz/',
    en: '/en/',
    ru: '/ru/',
} as const;

export const LOCALES = ['uz', 'en', 'ru'] as const;

export const INDENT_SIZE = 20; // pixels for nested items

export const MENU_COLORS = {
    ACTIVE: 'bg-blue-600 text-white',
    INACTIVE: 'bg-gray-200 text-gray-700',
} as const;
