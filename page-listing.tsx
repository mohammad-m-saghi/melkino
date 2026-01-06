'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera, Video, MapPin, CheckCircle, Info,
  ChevronRight, ChevronLeft, Home, FileText, LayoutGrid, Map
} from "lucide-react";
import dynamic from 'next/dynamic';

// --- تعریف تایپ‌ها ---
type FormData = {
  price: string;          // قیمت به صورت رشته (برای فرمت‌دهی راحت‌تر)
  size: string;           // متراژ
  rooms: string;          // تعداد اتاق
  address: string;        // آدرس متنی
  lat: number | null;     // عرض جغرافیایی (برای نقشه)
  lng: number | null;     // طول جغرافیایی
  description: string;    // توضیحات
  amenities: string[];    // امکانات رفاهی
  documentStatus: string; // وضعیت سند
  images: File[];         // آرایه فایل‌های عکس
  videos: File[];         // آرایه فایل‌های ویدیو
};

// --- لیست امکانات ثابت ---
const AMENITIES_LIST = [
  'پارکینگ', 'آسانسور', 'انباری', 'بالکن',
  'استخر', 'سونا', 'جکوزی', 'روف گاردن',
  'لابی', 'سالن اجتماعات', 'نگهبانی ۲۴ ساعته', 'سیستم هوشمند'
];

export default function ListingPage() {
  // --- مدیریت State ---
  const [isEditMode, setIsEditMode] = useState(false);
  const [editListingId, setEditListingId] = useState<number | null>(null);

  // چک اجباری لاگین – اگر لاگین نکرده، به ورود بفرست
  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn) {
      window.location.href = '/auth?redirect=/listing';
    }
  }, []);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('edit');
    if (editId) {
      setIsEditMode(true);
      setEditListingId(Number(editId));
      // لود اطلاعات آگهی برای ویرایش
      const saved = localStorage.getItem('listings');
      if (saved) {
        try {
          const listings = JSON.parse(saved);
          const listingToEdit = listings.find((l: any) => l.id === Number(editId));
          if (listingToEdit) {
            setFormData({
              price: listingToEdit.price.toString(),
              size: listingToEdit.size,
              rooms: listingToEdit.rooms,
              address: listingToEdit.address,
              lat: listingToEdit.lat || null,
              lng: listingToEdit.lng || null,
              description: listingToEdit.description || '',
              amenities: listingToEdit.amenities || [],
              documentStatus: listingToEdit.documentStatus,
              images: [], // عکس‌ها رو دوباره باید آپلود کنه (base64 بزرگه)
              videos: []
            });
          }
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [loading, setLoading] = useState(false);

  // وضعیت اصلی فرم
  const [formData, setFormData] = useState<FormData>({
    price: '',
    size: '',
    rooms: '',
    address: '',
    lat: null,
    lng: null,
    description: '',
    amenities: [],
    documentStatus: '',
    images: [],
    videos: []
  });

  // محاسبه درصد پیشرفت (۵ مرحله داریم، هر مرحله ۲۰ درصد)
  const progress = step * 20;

  // --- توابع کمکی (Helpers) ---
  // فرمت‌دهی اعداد (مثلاً ۱۰۰۰۰۰۰ -> ۱,۰۰۰,۰۰۰)
  const formatNumber = (value: string) => {
    if (!value) return '';
    return Number(value.replace(/,/g, '')).toLocaleString('fa-IR'); // نمایش اعداد فارسی
  };

  // تبدیل اعداد فارسی یا فرمت شده به عدد خام انگلیسی برای ذخیره یا محاسبات
  const parseNumber = (value: string) => value.replace(/[^\d]/g, '');

  // --- هندلرها (Event Handlers) ---
  const handleNext = () => {
    setError('');

    // اعتبارسنجی مرحله ۱: اطلاعات پایه
    if (step === 1) {
      if (
        formData.price.trim() === '' ||
        formData.size.trim() === '' ||
        formData.rooms === '' ||
        formData.documentStatus === ''
      ) {
        setError('لطفاً تمام فیلدهای اطلاعات پایه را تکمیل کنید.');
        return;
      }
    }
    // اعتبارسنجی مرحله ۲: موقعیت
    if (step === 2) {
      if (!formData.address) {
        setError('لطفاً آدرس ملک را وارد کنید.');
        return;
      }
    }
    // اعتبارسنجی مرحله ۴: عکس و ویدیو
    if (step === 4) {
      if (formData.images.length === 0) {
        setError('حداقل یک عکس برای آگهی الزامی است.');
        return;
      }
    }
    // رفتن به مرحله بعد
    if (step < 5) {
      setStep(prev => prev + 1);
    } else {
      // اگر مرحله آخر بود، حالت پیش‌نمایش فعال شود
      setIsPreviewMode(true);
    }
  };

  const handleBack = () => {
    setError('');
    if (isPreviewMode) {
      setIsPreviewMode(false);
    } else {
      setStep(prev => Math.max(1, prev - 1));
    }
  };

  // آپلود عکس با محدودیت
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files);

    if (formData.images.length + newFiles.length > 10) {
      setError('حداکثر ۱۰ عکس مجاز است.');
      return;
    }
    setFormData(prev => ({ ...prev, images: [...prev.images, ...newFiles] }));
  };

  // آپلود ویدیو با محدودیت
  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files);
    if (formData.videos.length + newFiles.length > 2) {
      setError('حداکثر ۲ ویدیو مجاز است.');
      return;
    }
    setFormData(prev => ({ ...prev, videos: [...prev.videos, ...newFiles] }));
  };

  // مدیریت چک‌باکس امکانات
  const toggleAmenity = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  // --- اثرات جانبی (Effects) ---
  // ۱. بازیابی پیش‌نویس از LocalStorage (فقط یک بار در شروع)
  useEffect(() => {
    const saved = localStorage.getItem('listing_draft_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setFormData(prev => ({ ...prev, ...parsed }));
      } catch (e) {
        console.error("خطا در خواندن پیش‌نویس", e);
      }
    }
  }, []);

  // ۲. ذخیره خودکار در LocalStorage (به جز فایل‌ها)
  useEffect(() => {
    const dataToSave = {
      price: formData.price,
      size: formData.size,
      rooms: formData.rooms,
      address: formData.address,
      lat: formData.lat,
      lng: formData.lng,
      description: formData.description,
      amenities: formData.amenities,
      documentStatus: formData.documentStatus
    };
    localStorage.setItem('listing_draft_v2', JSON.stringify(dataToSave));
  }, [formData]);

  // --- کامپوننت‌های UI داخلی (برای تمیزی کد) ---
  const StepIndicator = () => (
    <div className="flex justify-center mb-8 dir-rtl">
      {[1, 2, 3, 4, 5].map((s) => (
        <div key={s} className="flex items-center">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg transition-all border-2
            ${step >= s ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white/10 border-white/30 text-white/50'}`}
          >
            {s}
          </div>
          {s < 5 && (
            <div className={`w-12 h-1 mx-2 rounded transition-all ${step > s ? 'bg-emerald-500' : 'bg-white/20'}`} />
          )}
        </div>
      ))}
    </div>
  );

  // --- رندر اصلی ---
  // اگر در حالت پیش‌نمایش نهایی هستیم
  if (isPreviewMode) {
    return (
      <div dir="rtl" className="min-h-screen bg-gradient-to-br from-[#0f172a] to-[#334155] p-6 text-white font-sans">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl"
          >
            <div className="text-center mb-10">
              <CheckCircle className="w-20 h-20 text-emerald-400 mx-auto mb-4" />
              <h2 className="text-3xl font-bold">پیش‌نمایش نهایی آگهی</h2>
              <p className="text-white/60 mt-2">لطفاً اطلاعات را بررسی و سپس منتشر کنید</p>
            </div>

            {/* نمایش عکس‌ها */}
            <div className="mb-8">
              <h3 className="text-xl font-bold mb-4 border-b border-white/10 pb-2">گالری تصاویر</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {formData.images.length > 0 ? formData.images.map((img, i) => (
                  <img key={i} src={URL.createObjectURL(img)} className="aspect-square object-cover rounded-xl w-full bg-white/5" alt={`preview-${i}`} />
                )) : <p className="text-white/50">عکسی انتخاب نشده است</p>}
              </div>
            </div>

            {/* خلاصه اطلاعات */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="space-y-4">
                <div className="bg-white/5 p-4 rounded-xl">
                  <span className="text-white/50 block text-sm">قیمت کل</span>
                  <span className="text-2xl font-bold text-emerald-400">{formatNumber(formData.price)} تومان</span>
                </div>
                <div className="flex gap-4">
                  <div className="bg-white/5 p-4 rounded-xl flex-1">
                    <span className="text-white/50 block text-sm">متراژ</span>
                    <span className="text-xl font-bold">{formData.size} متر</span>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl flex-1">
                    <span className="text-white/50 block text-sm">اتاق</span>
                    <span className="text-xl font-bold">{formData.rooms} خواب</span>
                  </div>
                </div>
              </div>
              <div className="bg-white/5 p-4 rounded-xl">
                <span className="text-white/50 block text-sm mb-2">آدرس و موقعیت</span>
                <p className="leading-relaxed">{formData.address}</p>
                <div className="mt-4 flex gap-2 text-sm text-emerald-300">
                  <MapPin size={16} /> موقعیت روی نقشه ذخیره شده است
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-12">
              <button onClick={handleBack} className="flex-1 py-4 bg-white/10 rounded-xl hover:bg-white/20 transition font-bold">ویرایش</button>
              <button
                onClick={async () => {
                  setLoading(true);

                  // تبدیل عکس‌های جدید به base64
                  const imagePromises = formData.images.map(file => {
                    return new Promise<string>((resolve) => {
                      const reader = new FileReader();
                      reader.onloadend = () => resolve(reader.result as string);
                      reader.readAsDataURL(file);
                    });
                  });

                  const imageBase64s = await Promise.all(imagePromises || []);

                  const savedListings = JSON.parse(localStorage.getItem('listings') || '[]');

                  if (isEditMode && editListingId) {
                    // حالت ویرایش
                    const updatedListings = savedListings.map((l: any) => {
                      if (l.id === editListingId) {
                        return {
                          ...l,
                          title: `آپارتمان ${formData.rooms} خوابه در ${formData.address.split('،')[0] || 'تهران'}`,
                          price: parseNumber(formData.price),
                          size: formData.size,
                          rooms: formData.rooms,
                          address: formData.address,
                          description: formData.description,
                          amenities: formData.amenities,
                          documentStatus: formData.documentStatus,
                          images: imageBase64s.length > 0 ? imageBase64s : l.images,
                          userPhone: localStorage.getItem('userPhone') || l.userPhone || 'unknown', // اضافه شد
                        };
                      }
                      return l;
                    });
                    localStorage.setItem('listings', JSON.stringify(updatedListings));
                  } else {
                    // حالت ثبت جدید
                    const newListing = {
                      id: Date.now(),
                      title: `آپارتمان ${formData.rooms} خوابه در ${formData.address.split('،')[0] || 'تهران'}`,
                      price: parseNumber(formData.price),
                      size: formData.size,
                      rooms: formData.rooms,
                      address: formData.address,
                      description: formData.description,
                      amenities: formData.amenities,
                      documentStatus: formData.documentStatus,
                      images: imageBase64s,
                      createdAt: new Date().toLocaleDateString('fa-IR'),
                      userPhone: localStorage.getItem('userPhone') || 'unknown', // اضافه شد
                    };
                    savedListings.push(newListing);
                    localStorage.setItem('listings', JSON.stringify(savedListings));
                  }

                  localStorage.removeItem('listing_draft_v2');
                  window.location.href = '/';
                }}
                disabled={loading}
                className="flex-[2] py-4 bg-emerald-600 rounded-xl hover:bg-emerald-500 transition font-bold shadow-lg shadow-emerald-500/20 disabled:opacity-70"
              >
                {loading ? 'در حال ذخیره...' : isEditMode ? 'ذخیره تغییرات' : 'تایید و انتشار آگهی'}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // رندر فرم اصلی (Stepper)
  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-[#0A3D62] to-[#6C5CE7] py-10 px-4 font-sans text-white">
      <div className="max-w-3xl mx-auto">

        {/* هدر و پروگرس بار */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-center mb-6">
            {isEditMode ? 'ویرایش آگهی' : 'ثبت آگهی رایگان'}
          </h1>
          <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden mb-8">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-emerald-400 rounded-full"
            />
          </div>
          <div className="flex justify-center mb-12">
            {[1, 2, 3, 4, 5].map((s) => (
              <div key={s} className="flex items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl transition-all border-2
                  ${step >= s ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white/10 border-white/30 text-white/60'}`}
                >
                  {s}
                </div>
                {s < 5 && (
                  <div className={`w-32 h-1 mx-4 transition-all ${step > s ? 'bg-emerald-500' : 'bg-white/20'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden"
        >
          {/* نمایش خطا */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-red-500/20 border border-red-500/50 text-red-200 p-4 rounded-xl mb-6 text-center text-sm font-bold"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* --- مرحله ۱: اطلاعات پایه --- */}
          {step === 1 && (
            <motion.div key="step1" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Home className="text-emerald-400" />
                اطلاعات پایه ملک
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm text-white/80 pr-1">قیمت کل</label>
                  <div className="relative">
                    <input
                      value={formatNumber(formData.price)}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^۰-۹0-9,\s]/g, '');
                        const cleaned = value
                          .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
                          .replace(/[\s,]/g, '');
                        setFormData(prev => ({ ...prev, price: cleaned }));
                      }}
                      placeholder="مثلاً: ۵,۰۰۰,۰۰۰,۰۰۰"
                      className="w-full bg-white/20 border border-white/10 rounded-xl py-4 px-4 pl-16 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
                    />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60 text-sm font-medium pointer-events-none">تومان</span>
                  </div>
                  <p className="text-xs text-white/50 mt-1">می‌توانید با کاما یا فاصله جدا کنید</p>
                </div>

                {/* متراژ */}
                <div className="space-y-2">
                  <label className="text-sm text-white/80 pr-1">متراژ (بنا)</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={formData.size}
                      onChange={(e) => setFormData(prev => ({ ...prev, size: e.target.value }))}
                      placeholder="مثلاً: ۱۲۰"
                      className="w-full bg-white/20 border border-white/10 rounded-xl py-4 px-4 pl-20 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
                    />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60 text-sm font-medium pointer-events-none">متر مربع</span>
                  </div>
                </div>

                {/* تعداد اتاق */}
                <div className="space-y-2">
                  <label className="text-sm text-white/80 pr-1">تعداد اتاق</label>
                  <select
                    value={formData.rooms}
                    onChange={(e) => setFormData(prev => ({ ...prev, rooms: e.target.value }))}
                    className="w-full bg-white/20 border border-white/10 rounded-xl py-4 px-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition appearance-none cursor-pointer"
                  >
                    <option className="text-black" value="">انتخاب کنید...</option>
                    <option className="text-black" value="0">بدون اتاق (سوئیت)</option>
                    {[1,2,3,4,5,6].map(num => (
                      <option key={num} className="text-black" value={num}>{num} خوابه</option>
                    ))}
                  </select>
                </div>

                {/* وضعیت سند */}
                <div className="space-y-2">
                  <label className="text-sm text-white/80 pr-1">وضعیت سند</label>
                  <select
                    value={formData.documentStatus}
                    onChange={(e) => setFormData(prev => ({ ...prev, documentStatus: e.target.value }))}
                    className="w-full bg-white/20 border border-white/10 rounded-xl py-4 px-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition appearance-none cursor-pointer"
                  >
                    <option className="text-black" value="">انتخاب کنید...</option>
                    <option className="text-black" value="shish_dang">شیش دانگ</option>
                    <option className="text-black" value="gholname">قولنامه‌ای</option>
                    <option className="text-black" value="tavoni">تعاونی</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}

          {/* --- مرحله ۲: موقعیت مکانی --- */}
          {step === 2 && (
            <motion.div key="step2" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <MapPin className="text-emerald-400" />
                موقعیت و آدرس ملک
              </h3>
              <div className="mb-6 p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-start gap-4">
                <Info className="w-6 h-6 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-emerald-100 mb-3">
                    لطفاً آدرس کامل و دقیق ملک را وارد کنید (شامل شهر، خیابان، کوچه، پلاک و واحد).
                  </p>
                  <p className="text-sm text-emerald-100">
                    آدرس دقیق فقط برای تأیید آگهی استفاده می‌شود و به خریداران نمایش داده نمی‌شود (حریم خصوصی کاملاً رعایت می‌شود).
                  </p>
                </div>
              </div>
              <p className="text-white/80 mb-2 text-sm font-medium">آدرس کامل ملک</p>
              <textarea
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                placeholder="مثلاً: تهران، خیابان فرشته، کوچه شهید صابونچی، پلاک ۱۲، واحد ۵"
                className="w-full bg-white/20 border border-white/10 rounded-xl py-4 px-6 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition h-40 resize-none"
                required
              />
              <p className="text-xs text-white/50 mt-3 flex items-center gap-1">
                <Info size={12} />
                وارد کردن آدرس دقیق شانس فروش را بالا می‌برد و به تأیید سریع‌تر آگهی کمک می‌کند.
              </p>
            </motion.div>
          )}

          {/* --- مرحله ۳: امکانات --- */}
          {step === 3 && (
            <motion.div key="step3" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <LayoutGrid className="text-emerald-400" />
                امکانات رفاهی
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {AMENITIES_LIST.map(amenity => (
                  <label
                    key={amenity}
                    className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer border transition-all
                    ${formData.amenities.includes(amenity)
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-white'
                      : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'}`}
                  >
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={formData.amenities.includes(amenity)}
                      onChange={() => toggleAmenity(amenity)}
                    />
                    {formData.amenities.includes(amenity) ? <CheckCircle size={18} className="text-emerald-400"/> : <div className="w-[18px]"/>}
                    <span className="text-sm font-medium">{amenity}</span>
                  </label>
                ))}
              </div>
            </motion.div>
          )}

          {/* --- مرحله ۴: عکس و ویدیو --- */}
          {step === 4 && (
            <motion.div key="step4" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Camera className="text-emerald-400" />
                تصاویر و ویدیو
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* آپلود عکس */}
                <div className="bg-white/5 border-2 border-dashed border-white/20 rounded-2xl p-6 text-center hover:border-emerald-400/50 transition relative group">
                  <Camera className="w-12 h-12 mx-auto text-white/50 mb-3 group-hover:scale-110 transition" />
                  <p className="font-bold mb-1">افزودن تصاویر ملک</p>
                  <p className="text-xs text-white/50 mb-4">حداکثر ۱۰ عکس (JPG, PNG)</p>
                  <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                  <div className="text-emerald-400 text-sm font-bold">
                    {formData.images.length} / ۱۰ انتخاب شده
                  </div>
                </div>

                {/* آپلود ویدیو */}
                <div className="bg-white/5 border-2 border-dashed border-white/20 rounded-2xl p-6 text-center hover:border-emerald-400/50 transition relative group">
                  <Video className="w-12 h-12 mx-auto text-white/50 mb-3 group-hover:scale-110 transition" />
                  <p className="font-bold mb-1">تور مجازی یا ویدیو</p>
                  <p className="text-xs text-white/50 mb-4">حداکثر ۲ ویدیو کوتاه</p>
                  <input type="file" multiple accept="video/*" onChange={handleVideoUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                  <div className="text-emerald-400 text-sm font-bold">
                    {formData.videos.length} / ۲ انتخاب شده
                  </div>
                </div>
              </div>

              {/* نمایش بندانگشتی عکس‌ها */}
              {formData.images.length > 0 && (
                <div className="mt-6 flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                  {formData.images.map((img, i) => (
                    <div key={i} className="relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border border-white/20 group">
                      <img src={URL.createObjectURL(img)} className="w-full h-full object-cover" alt="thumb" />
                      <button
                        onClick={() => setFormData(prev => ({...prev, images: prev.images.filter((_, idx) => idx !== i)}))}
                        className="absolute top-0 right-0 w-full h-full bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs transition"
                      >
                        حذف
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* --- مرحله ۵: توضیحات تکمیلی --- */}
          {step === 5 && (
            <motion.div key="step5" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <FileText className="text-emerald-400" />
                توضیحات تکمیلی
              </h3>
              <div className="space-y-4">
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex gap-3">
                  <Info className="text-emerald-400 flex-shrink-0" />
                  <p className="text-sm text-emerald-100">
                    سعی کنید ویژگی‌های خاص ملک مثل نورگیری، دسترسی به مترو، متریال استفاده شده و بازسازی‌های اخیر را اینجا بنویسید.
                  </p>
                </div>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="توضیحات ملک را اینجا بنویسید..."
                  className="w-full bg-white/20 border border-white/10 rounded-xl py-4 px-4 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition h-40 resize-none"
                />
              </div>
            </motion.div>
          )}

          {/* دکمه‌های ناوبری پایین فرم */}
          <div className="flex justify-between mt-10 pt-6 border-t border-white/10">
            <button
              onClick={handleBack}
              disabled={step === 1}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl transition font-bold
              ${step === 1 ? 'opacity-50 cursor-not-allowed text-white/40' : 'bg-white/10 hover:bg-white/20 text-white'}`}
            >
              <ChevronRight size={20} />
              قبلی
            </button>

            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 rounded-xl font-bold shadow-lg shadow-emerald-500/30 transition transform active:scale-95"
            >
              {step === 5 ? 'پیش‌نمایش آگهی' : 'مرحله بعد'}
              {step < 5 && <ChevronLeft size={20} />}
            </button>
          </div>
        </motion.div>
      </div>

      {/* استایل برای اسکرول بار افقی */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.3); border-radius: 10px; }
      `}</style>
    </div>
  );
}