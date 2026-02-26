export interface MenuItem {
    label: string;
    path: string;
    order: number;
}

export const MENU_ITEMS: Record<string, MenuItem> = {
    home: { label: "صفحه اصلی", path: "/", order: 0},
    mostWanted: { label: "تحت تعقیب شدید", path: "/most_wanted", order: 1 },
    cases: { label: "وضعیت پرونده‌ها و شکایات", path: "/cases", order: 2 },
    board: { label: "تخته کارآگاه", path: "/board", order: 3 },
    admin: { label: "ادمین", path: "/admin", order: 4 },
    stub: { label: "Stub", path: "/stub", order: 5 },
};

export const ROLE_MENU_MAPPING: Record<string, string[]> = {
    base: ["home", "mostWanted", "cases"],
    detective: ["home", "mostWanted", "cases", "board"],
    cadet: ["home", "cases"],
    admin: ["home", "admin", "stub"],
};