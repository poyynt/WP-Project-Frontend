export interface MenuItem {
    label: string;
    path: string;
    order: number;
}

export const MENU_ITEMS: Record<string, MenuItem> = {
    home: { label: "Home", path: "/", order: 0},
    mostWanted: { label: "Most Wanted", path: "/most_wanted", order: 1 },
    cases: { label: "Cases", path: "/cases", order: 2 },
    board: { label: "Detective Board", path: "/board-picker", order: 3 },
    admin: { label: "Admin Panel", path: "/admin", order: 4 },
    stub: { label: "Stub", path: "/stub", order: 5 },
};

export const ROLE_MENU_MAPPING: Record<string, string[]> = {
    base: ["home", "mostWanted", "cases"],
    detective: ["home", "mostWanted", "cases", "board"],
    cadet: ["home", "cases"],
    admin: ["home", "admin", "stub"],
};