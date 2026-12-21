export type AppItem = {
  id: string;
  name: string;
  tagline: string;
  price: number;
  description: string;
  iconUrl?: string;
};

export const apps: AppItem[] = [
  {
    id: "app-1",
    name: "SUNGIT POS",
    tagline: "Point of sale para sa maliit na negosyo",
    price: 1499,
    description: "Offline-first POS na may inventory, receipt, at daily sales summary.",
  },
  {
    id: "app-2",
    name: "SUNGIT Inventory",
    tagline: "Stock tracking at low-stock alerts",
    price: 999,
    description: "Simple inventory system para sa tindahan at warehouse.",
  },
  {
    id: "app-3",
    name: "SUNGIT Booking",
    tagline: "Appointment at reservation manager",
    price: 1299,
    description: "Booking page, calendar, at reminder para sa service business.",
  },
];

export const telegramUsername = "Sungitoff";
export const telegramUrl = `https://t.me/${telegramUsername}`;
export const qrImagePath = "/qr.png";
export const currency = "PHP";
