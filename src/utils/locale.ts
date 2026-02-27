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

    "admin": "مدیر سامانه",
    "chief": "رئیس پلیس",
    "captain": "کاپیتان",
    "sergeant": "گروهبان",
    "detective": "کارآگاه",
    "police_officer": "مامور پلیس",
    "patrol_officer": "افسر گشت",
    "cadet": "کارآموز",
    "complainant": "شاکی",
    "witness": "شاهد",
    "suspect": "متهم",
    "criminal": "مجرم",
    "judge": "قاضی",
    "forensic": "پزشک قانونی",
    "base": "پایه",

    "suspect_created": "مظنون معرفی شده",
    "suspect_verified": "مظنون تایید شده",
    "under_interrogation": "در حال بازجویی",
    "awaiting_captain_verdict": "در انتظار تایید کاپیتان",
    "awaiting_chief_verdict": "در انتظار تایید رئیس پلیس",
    "guilty": "گناهکار",
    "not_guilty": "بی‌گناه",

}

export const localize = (label: string) => {
    return LOCALE_MAP[label] || label;
}