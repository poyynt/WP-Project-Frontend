const LOCALE_MAP: { [key: string]: string } = {
    "id": "مدرک شناسایی",
    "medical": "پزشکی",
    "vehicle": "وسیله نقلیه",
    "testimony": "استشهاد",
    "other": "دیگر",

    "open": "باز",
    "cancelled": "لغوشده",
    "closed": "بسته",
    "pending_approval": "در انتظار تایید",
    "pending_verification": "در انتظار بررسی",
    "created": "ایجادشده",

}

export const localize = (label: string) => {
    return LOCALE_MAP[label] || label;
}