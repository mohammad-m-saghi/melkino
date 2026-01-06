'use client';

import { useState, useEffect } from 'react';
import { motion } from "framer-motion";
import { Plus, Home, Bed, Ruler } from "lucide-react";
import Link from "next/link";

type Listing = {
  id: number;
  title: string;
  price: string;
  size: string;
  rooms: string;
  address: string;
  images: string[];
  createdAt: string;
  userPhone?: string; // اضافه شد برای فیلتر آینده
};

export default function MyListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  if (!isLoggedIn) {
    window.location.href = '/';
  }
}, []);
  // لود آگهی‌ها از localStorage
  useEffect(() => {
    const saved = localStorage.getItem('listings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setListings(parsed.reverse()); // جدیدترین‌ها اول
      } catch (e) {
        console.error(e);
      }
    }
    setLoading(false);
  }, []);

  const handleDelete = (id: number) => {
    if (confirm('آیا مطمئن هستید که می‌خواهید این آگهی را حذف کنید؟')) {
      const updated = listings.filter(l => l.id !== id);
      setListings(updated);
      localStorage.setItem('listings', JSON.stringify(updated));
    }
  };

  const formatPrice = (price: string) => {
    return Number(price).toLocaleString('fa-IR');
  };

  // هدر هوشمند
  const SmartHeader = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
      const loggedIn = localStorage.getItem('isLoggedIn') === 'true';
      setIsLoggedIn(loggedIn);
    }, []);

    const handleLogout = () => {
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('userPhone');
      window.location.reload();
    };

    return (
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-2xl bg-white/10 border-b border-white/20 shadow-2xl"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 flex justify-between items-center">
          <Link href="/">
            <motion.h1 className="text-3xl sm:text-4xl lg:text-5xl font-black bg-gradient-to-r from-white via-emerald-300 to-white bg-clip-text text-transparent drop-shadow-2xl">
              ملکینو
            </motion.h1>
          </Link>

          <div className="flex items-center gap-4 sm:gap-8">
            {isLoggedIn ? (
              <>
                <Link href="/my-listings">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-6 py-3 sm:px-8 sm:py-4 text-base sm:text-lg font-medium rounded-full bg-white/20 backdrop-blur-md border border-white/40 hover:bg-white/30 transition-all shadow-xl"
                  >
                    آگهی‌های من
                  </motion.button>
                </Link>
                <Link href="/listing">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-3 sm:px-10 sm:py-4 text-base sm:text-lg font-medium rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-2xl flex items-center gap-3"
                  >
                    <Plus className="w-6 h-6" />
                    ثبت آگهی رایگان
                  </motion.button>
                </Link>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleLogout}
                  className="px-6 py-3 sm:px-8 sm:py-4 text-base sm:text-lg font-medium rounded-full bg-red-600/90 hover:bg-red-600 transition-all shadow-xl"
                >
                  خروج
                </motion.button>
              </>
            ) : (
              <>
                <Link href="/auth">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-6 py-3 sm:px-8 sm:py-4 text-base sm:text-lg font-medium rounded-full bg-white/10 backdrop-blur-md border border-white/30 hover:bg-white/20 transition-all shadow-xl"
                  >
                    ورود / ثبت‌نام
                  </motion.button>
                </Link>
                <Link href="/auth?redirect=/listing">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-3 sm:px-10 sm:py-4 text-base sm:text-lg font-medium rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-2xl flex items-center gap-3"
                  >
                    <Plus className="w-6 h-6" />
                    ثبت آگهی رایگان
                  </motion.button>
                </Link>
              </>
            )}
          </div>
        </div>
      </motion.header>
    );
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-[#0A3D62] via-[#0A3D62]/90 to-[#6C5CE7] text-white relative overflow-hidden">
      <SmartHeader />

      <main className="relative pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl font-black text-center mb-12 drop-shadow-2xl"
          >
            آگهی‌های من
          </motion.h2>

          {loading ? (
            <div className="text-center text-2xl py-20">در حال بارگذاری...</div>
          ) : listings.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <p className="text-2xl mb-8 text-white/70">هنوز هیچ آگهی ثبت نکرده‌اید</p>
              <Link href="/listing">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  className="px-10 py-5 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-xl font-bold shadow-2xl"
                >
                  ثبت اولین آگهی
                </motion.button>
              </Link>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-12">
              {listings.map((listing, index) => (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 p-6 sm:p-8 shadow-2xl"
                >
                  {listing.images.length > 0 ? (
                    <img
                      src={listing.images[0]}
                      alt={listing.title}
                      className="w-full h-48 sm:h-64 object-cover rounded-2xl mb-6 sm:mb-8"
                    />
                  ) : (
                    <div className="w-full h-48 sm:h-64 bg-white/5 rounded-2xl mb-6 flex items-center justify-center">
                      <Home className="w-20 h-20 text-white/30" />
                    </div>
                  )}
                  <h4 className="text-2xl sm:text-3xl font-bold mb-4">{listing.title}</h4>
                  <p className="text-base sm:text-lg opacity-90 mb-6 flex flex-wrap gap-4">
                    <span className="flex items-center gap-2">
                      <Ruler className="w-5 h-5" />
                      {listing.size} متر
                    </span>
                    <span className="flex items-center gap-2">
                      <Bed className="w-5 h-5" />
                      {listing.rooms} خواب
                    </span>
                  </p>
                  <p className="text-2xl sm:text-3xl font-black text-emerald-400 mb-8">
                    {formatPrice(listing.price)} تومان
                  </p>

                  <div className="flex gap-4">
                    <Link href={`/property/${listing.id}`} className="flex-1">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold"
                      >
                        مشاهده
                      </motion.button>
                    </Link>
                    <Link href={`/listing?edit=${listing.id}`} className="flex-1">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold"
                      >
                        ویرایش
                      </motion.button>
                    </Link>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      onClick={() => handleDelete(listing.id)}
                      className="flex-1 py-4 rounded-xl bg-red-600 hover:bg-red-500 font-bold"
                    >
                      حذف
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}