import type { Banner } from "@/types";

export const banners: Banner[] = [
  {
    id: "b1",
    title: "Flash Deal Setiap Hari!",
    subtitle: "Diskon hingga 50% untuk makanan UMKM favoritmu",
    image: "/images/foods/paket_bakso_esteh.jpg",
    link: "/flash-deals",
    bgColor: "linear-gradient(135deg, #EE4D2D 0%, #FF6633 100%)",
  },
  {
    id: "b2",
    title: "Surplus Rescue 🌿",
    subtitle: "Selamatkan makanan, hemat kantong! Mulai dari Rp5.000",
    image: "/images/foods/klepon_onde_onde.jpg",
    link: "/explore?type=surplus",
    bgColor: "linear-gradient(135deg, #26AA6C 0%, #2ECC71 100%)",
  },
  {
    id: "b3",
    title: "Hidden Gem Ketintang",
    subtitle: "Temukan UMKM tersembunyi di sekitar kampus UNESA",
    image: "/images/foods/rawon_surabaya.jpg",
    link: "/hidden-gem",
    bgColor: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  },
];
