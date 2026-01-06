'use client';

import { useState, useEffect } from 'react';
import { motion } from "framer-motion";
import { Search, Plus, Home, Bed, Ruler } from "lucide-react";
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
};

export default function HomePage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [filteredListings, setFilteredListings] = useState<Listing[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('listings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const reversed = parsed.reverse();
        setListings(reversed);
        setFilteredListings(reversed);
      } catch (e) {
        console.error(e);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredListings(listings);
      return;
    }

    const query = searchQuery.trim().toLowerCase();

    const filtered = listings.filter((listing) => {
      const title = listing.title.toLowerCase();
      const address = listing.address.toLowerCase();
      const description = listing.description ? listing.description.toLowerCase() : '';
      const amenities = listing.amenities ? listing.amenities.join(' ').toLowerCase() : '';
      const priceStr = listing.price.toLowerCase();
      const size = listing.size.toLowerCase();
      const rooms = listing.rooms.toLowerCase();

      return (
        title.includes(query) ||
        address.includes(query) ||
        description.includes(query) ||
        amenities.includes(query) ||
        priceStr.includes(query) ||
        size.includes(query) ||
        rooms.includes(query)
      );
    });

    setFilteredListings(filtered);
  }, [searchQuery, listings]);

  const formatPrice = (price: string) => {
    return Number(price).toLocaleString('fa-IR');
  };

  // هدر هوشمند (داخل صفحه)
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
                {isLoggedIn ? (
<Link href={isLoggedIn ? "/listing" : "/auth?redirect=/listing"}>
  <motion.button
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    className="px-8 py-3 sm:px-10 sm:py-4 text-base sm:text-lg font-medium rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-2xl flex items-center gap-3"
  >
    <Plus className="w-6 h-6" />
    ثبت آگهی رایگان
  </motion.button>
</Link>
) : (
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
)}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleLogout}
                  className="px-6 py-3 sm:px-8 sm:py-4 text-base sm:text-lg font-medium rounded-full bg-red-600/80 hover:bg-red-600 transition-all shadow-xl"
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
              </>
            )}
          </div>
        </div>
      </motion.header>
    );
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-[#0A3D62] via-[#0A3D62]/90 to-[#6C5CE7] text-white relative overflow-hidden">
      <SmartHeader /> {/* هدر هوشمند – اول از همه */}

      {/* پس‌زمینه */}
      <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/5 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_100%,rgba(0,200,0,0.15),transparent_60%)] pointer-events-none" />

      {/* هیرو با جستجو */}
      <main className="relative pt-24 sm:pt-32 pb-12 sm:pb-20 flex flex-col items-center justify-center min-h-screen px-4 sm:px-6 lg:px-8 z-10">
        <motion.div className="text-center max-w-5xl w-full">
          <motion.h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-6 leading-tight drop-shadow-2xl">
            ملک رویایی‌تان را همین امروز پیدا کنید
          </motion.h2>
          <motion.p className="text-base sm:text-lg md:text-xl mb-12 sm:mb-16 opacity-90 max-w-4xl mx-auto">
            جستجو در آگهی‌های واقعی
          </motion.p>

          <motion.div className="w-full max-w-4xl mx-auto relative group">
            <div className="absolute inset-0 rounded-3xl bg-emerald-500/20 blur-3xl group-hover:blur-4xl transition-all" />
            <div className="relative rounded-3xl bg-white/15 backdrop-blur-2xl border border-white/30 shadow-2xl overflow-hidden">
              <div className="flex items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جستجو: تهران، پارکینگ، ۳ خواب، ۱۵۰ متر، ۸ میلیارد..."
                  className="flex-1 py-6 sm:py-8 pr-4 sm:pr-6 pl-12 sm:pl-20 text-base sm:text-lg lg:text-xl bg-transparent focus:outline-none placeholder:text-white/70"
                />
                <Search className="absolute left-4 sm:left-8 w-8 sm:w-10 h-8 sm:h-10 opacity-80" />
              </div>
            </div>
          </motion.div>
        </motion.div>
      </main>

      {/* نتایج */}
      <section className="relative z-10 py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
        <motion.h3 className="text-3xl sm:text-4xl md:text-5xl font-black text-center mb-12 sm:mb-20 drop-shadow-2xl">
          {searchQuery ? `نتایج جستجو برای "${searchQuery}"` : 'همه آگهی‌ها'}
          <span className="block text-xl mt-4 text-white/70">
            {filteredListings.length} آگهی یافت شد
          </span>
        </motion.h3>

        {loading ? (
          <div className="text-center text-2xl">در حال بارگذاری...</div>
        ) : filteredListings.length === 0 ? (
          <motion.div className="text-center py-20">
            <p className="text-2xl mb-8 text-white/70">
              {searchQuery ? 'هیچ آگهی مطابق با جستجو یافت نشد' : 'هنوز آگهی ثبت نشده'}
            </p>
            <Link href="/listing">
              <motion.button whileHover={{ scale: 1.1 }} className="px-10 py-5 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-xl font-bold shadow-2xl">
                ثبت آگهی جدید
              </motion.button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-12 max-w-7xl mx-auto">
            {filteredListings.map((listing, index) => (
              <Link key={listing.id} href={`/property/${listing.id}`}>
                <motion.div
                  initial={{ opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -15, boxShadow: "0 25px 50px rgba(0,200,0,0.4)" }}
                  className="rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 p-6 sm:p-8 shadow-2xl transition-all duration-500 cursor-pointer"
                >
                  {listing.images.length > 0 ? (
                    <img src={listing.images[0]} alt={listing.title} className="w-full h-48 sm:h-64 object-cover rounded-2xl mb-6 sm:mb-8" />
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
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-xl font-medium text-base sm:text-lg">
                    مشاهده جزئیات
                  </motion.button>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}