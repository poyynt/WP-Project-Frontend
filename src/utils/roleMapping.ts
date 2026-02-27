export interface MenuItem {
    label: string;
    path: string;
    order: number;
}

export const MENU_ITEMS: Record<string, MenuItem> = {
    home: { label: "صفحه اصلی", path: "/", order: 0},
    mostWanted: { label: "تحت تعقیب شدید", path: "/most_wanted", order: 1 },
    cases: { label: "وضعیت پرونده‌ها و شکایات", path: "/cases", order: 2 },
    newCase: { label: "ایجاد پرونده یا شکایت", path: "/cases/new", order: 7 },
    workflows: { label: "ثبت و بررسی مدارک", path: "/workflows", order: 6 },
    board: { label: "تخته کارآگاه", path: "/board", order: 3 },
    admin: { label: "ادمین", path: "/admin", order: 4 },
    stub: { label: "Stub", path: "/stub", order: 5 },
    reporting: { label: "گزارش‌گیری کلی", path: "/reporting", order: 8 },
};

export const ROLE_MENU_MAPPING: Record<string, string[]> = {
    base: ["home", "mostWanted", "cases", "newCase"],
    detective: ["board", "workflows"],
    cadet: ["workflows"],
    admin: ["admin", "stub"],
    judge: ["workflows", "reporting"],
    captain: ["workflows", "reporting"],
    chief: ["workflows", "reporting"],
};