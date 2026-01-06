'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Bed, Ruler, Shield, Calendar, Phone, MessageCircle, ChevronLeft, ChevronRight, Home, Plus } from 'lucide-react';
import Link from "next/link";

type Listing = {
  id: number;
  title: string;
  price: string;
  size: string;
  rooms: string;
  address: string;
  description: string;
  amenities: string[];
  documentStatus: string;
  images: string[];
  createdAt: string;
  userPhone?: string; // اضافه شد برای شماره صاحب آگهی
};

export default function PropertyDetailPage() {
  const { id } = useParams();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showContactModal, setShowContactModal] = useState(false); // برای مودال تماس

  useEffect(() => {
    if (!id) return;
    const saved = localStorage.getItem('listings');
    if (saved) {
      try {
        const listings: Listing[] = JSON.parse(saved);
        const found = listings.find(l => l.id === Number(id));
        setListing(found || null);
      } catch (e) {
        console.error(e);
      }
    }
    setLoading(false);
  }, [id]);

  if (loading) {
    return (
      <div dir="rtl" className="min-h-screen bg-gradient-to-br from-[#0A3D62] to-[#6C5CE7] flex items-center justify-center">
        <p className="text-white text-2xl font-bold">در حال بارگذاری...</p>
      </div>
    );
  }

  if (!listing) {
    return (
      <div dir="rtl" className="min-h-screen bg-gradient-to-br from-[#0A3D62] to-[#6C5CE7] flex items-center justify-center flex-col gap-8">
        <p className="text-white text-3xl font-bold">آگهی یافت نشد</p>
        <Link href="/">
          <motion.button
            whileHover={{ scale: 1.05 }}
            className="px-8 py-4 bg-emerald-600 rounded-xl font-bold text-xl shadow-lg"
          >
            بازگشت به صفحه اصلی
          </motion.button>
        </Link>
      </div>
    );
  }

  const formatPrice = (price: string) => {
    return Number(price).toLocaleString('fa-IR');
  };

  const images = listing.images || [];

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
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-[#0A3D62] via-[#0A3D62]/90 to-[#6C5CE7] text-white">
      <SmartHeader />

      {/* گالری اصلی بزرگ */}
      <div className="relative h-[70vh] md:h-screen overflow-hidden">
        <motion.div
          key={currentImageIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0"
        >
          {images.length > 0 ? (
            <img
              src={images[currentImageIndex]}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-white/10 flex items-center justify-center">
              <Home className="w-32 h-32 text-white/30" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        </motion.div>

        {/* ناوبری گالری */}
        {images.length > 1 && (
          <>
            <button
              onClick={() => setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)}
              className="absolute left-8 top-1/2 -translate-y-1/2 z-10 p-4 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
            <button
              onClick={() => setCurrentImageIndex((prev) => (prev + 1) % images.length)}
              className="absolute right-8 top-1/2 -translate-y-1/2 z-10 p-4 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition"
            >
              <ChevronRight className="w-8 h-8" />
            </button>

            {/* دات‌های پایین */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-10">
              {images.map((_, i) => (
                <div
                  key={i}
                  onClick={() => setCurrentImageIndex(i)}
                  className={`w-3 h-3 rounded-full cursor-pointer transition-all ${i === currentImageIndex ? 'bg-emerald-400 w-10' : 'bg-white/50'}`}
                />
              ))}
            </div>
          </>
        )}

        {/* اطلاعات اصلی روی عکس */}
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="absolute bottom-0 left-0 right-0 p-8 md:p-12 z-10"
        >
          <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-black mb-6 drop-shadow-2xl">
              {listing.title}
            </h1>
            <div className="flex flex-wrap items-center gap-6 text-2xl md:text-4xl font-bold">
              <span className="text-emerald-400">{formatPrice(listing.price)} تومان</span>
              <span className="text-white/60">•</span>
              <span>{listing.size} متر</span>
              <span className="text-white/60">•</span>
              <span>{listing.rooms} خوابه</span>
            </div>
            <div className="flex items-center gap-3 mt-6 text-lg md:text-xl">
              <MapPin className="w-7 h-7 text-emerald-300" />
              <span>{listing.address}</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* بخش جزئیات پایین */}
      <div className="relative -mt-20 z-20 px-4 pb-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="bg-white/10 backdrop-blur-2xl rounded-3xl border border-white/20 p-8 md:p-12 shadow-2xl"
          >
            {/* مشخصات کلیدی */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
              <div className="bg-white/5 rounded-2xl p-6 text-center">
                <Ruler className="w-12 h-12 mx-auto mb-4 text-emerald-400" />
                <p className="text-white/70">متراژ</p>
                <p className="text-2xl font-bold">{listing.size} متر</p>
              </div>
              <div className="bg-white/5 rounded-2xl p-6 text-center">
                <Bed className="w-12 h-12 mx-auto mb-4 text-emerald-400" />
                <p className="text-white/70">اتاق خواب</p>
                <p className="text-2xl font-bold">{listing.rooms} خوابه</p>
              </div>
              <div className="bg-white/5 rounded-2xl p-6 text-center">
                <Shield className="w-12 h-12 mx-auto mb-4 text-emerald-400" />
                <p className="text-white/70">وضعیت سند</p>
                <p className="text-2xl font-bold">
                  {listing.documentStatus === 'shish_dang' ? 'شیش‌دانگ' : listing.documentStatus === 'gholname' ? 'قولنامه‌ای' : 'تعاونی'}
                </p>
              </div>
              <div className="bg-white/5 rounded-2xl p-6 text-center">
                <Calendar className="w-12 h-12 mx-auto mb-4 text-emerald-400" />
                <p className="text-white/70">تاریخ ثبت</p>
                <p className="text-xl font-bold">{listing.createdAt}</p>
              </div>
            </div>

            {/* امکانات */}
            {listing.amenities.length > 0 && (
              <div className="mb-12">
                <h3 className="text-2xl font-bold mb-6">امکانات ملک</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {listing.amenities.map((item) => (
                    <div key={item} className="bg-emerald-500/20 border border-emerald-500/50 rounded-xl py-4 px-6 text-center">
                      <span className="font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* توضیحات */}
            <div className="mb-12">
              <h3 className="text-2xl font-bold mb-6">توضیحات</h3>
              <p className="text-lg leading-relaxed text-white/90">
                {listing.description || 'توضیحاتی برای این ملک ثبت نشده است.'}
              </p>
            </div>

            {/* گالری کوچک */}
            {images.length > 1 && (
              <div className="mb-12">
                <h3 className="text-2xl font-bold mb-6">گالری تصاویر</h3>
                <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
                  {images.map((img, i) => (
                    <motion.button
                      key={i}
                      whileHover={{ scale: 1.05 }}
                      onClick={() => setCurrentImageIndex(i)}
                      className={`rounded-xl overflow-hidden border-4 transition-all ${currentImageIndex === i ? 'border-emerald-400' : 'border-transparent'}`}
                    >
                      <img src={img} alt={`تصویر ${i + 1}`} className="w-full aspect-square object-cover" />
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* دکمه‌های تماس – با مودال حرفه‌ای */}
            <div className="flex flex-col md:flex-row gap-6">
              {localStorage.getItem('isLoggedIn') === 'true' ? (
                <>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowContactModal(true)}
                    className="flex-1 py-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-2xl font-bold text-xl flex items-center justify-center gap-4"
                  >
                    <Phone className="w-8 h-8" />
                    تماس با فروشنده
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => alert('💬 چت مستقیم با فروشنده (در نسخه کامل فعال می‌شود)')}
                    className="flex-1 py-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/30 hover:bg-white/20 shadow-2xl font-bold text-xl flex items-center justify-center gap-4"
                  >
                    <MessageCircle className="w-8 h-8" />
                    شروع چت و مذاکره
                  </motion.button>
                </>
              ) : (
                <div className="w-full text-center">
                  <p className="text-lg mb-6 text-white/80">
                    برای مشاهده شماره فروشنده و شروع چت، لطفاً وارد حساب خود شوید
                  </p>
                  <Link href={`/auth?redirect=/property/${listing.id}`}>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-10 py-5 bg-emerald-600 rounded-2xl font-bold text-xl shadow-2xl"
                    >
                      ورود / ثبت‌نام
                    </motion.button>
                  </Link>
                </div>
              )}
            </div>

            {/* مودال تماس – حرفه‌ای و زیبا */}
            <AnimatePresence>
              {showContactModal && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4"
                  onClick={() => setShowContactModal(false)}
                >
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl p-8 md:p-12 max-w-md w-full shadow-2xl"
                  >
                    <div className="text-center">
                      <Phone className="w-16 h-16 text-emerald-400 mx-auto mb-6" />
                      <h3 className="text-3xl font-black mb-6">تماس با فروشنده</h3>
                      <div className="bg-white/5 rounded-2xl p-6 mb-8">
                        <p className="text-white/70 mb-2">شماره موبایل</p>
                        <p className="text-3xl font-bold dir-ltr text-center">
                          {listing.userPhone || 'نامشخص'}
                        </p>
                      </div>
                      <div className="flex gap-4">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            navigator.clipboard.writeText(listing.userPhone || '');
                            alert('شماره کپی شد!');
                          }}
                          className="flex-1 py-4 bg-white/10 rounded-xl hover:bg-white/20 font-bold"
                        >
                          کپی شماره
                        </motion.button>
                        <motion.a
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          href={`tel:${listing.userPhone}`}
                          className="flex-1 py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl font-bold text-center"
                        >
                          تماس مستقیم
                        </motion.a>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setShowContactModal(false)}
                        className="mt-6 text-white/60 hover:text-white"
                      >
                        بستن
                      </motion.button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
}