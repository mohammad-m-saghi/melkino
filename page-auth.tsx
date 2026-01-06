'use client';

import { useState } from 'react';
import { motion } from "framer-motion";
import { CheckCircle, Phone, Shield } from "lucide-react";

export default function AuthPage() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1: شماره، 2: کد
  const [timer, setTimer] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const sendOTP = () => {
    if (!phone.match(/^09[0-9]{9}$/)) {
      setError('شماره موبایل معتبر وارد کنید (مثل 09123456789)');
      return;
    }

    setLoading(true);
    setError('');

    // شبیه‌سازی ارسال پیامک (در نسخه واقعی اینجا API پنل وبیکس فراخوانی می‌شه)
    setTimeout(() => {
      setLoading(false);
      setStep(2);
      setTimer(120);
      setAttempts(0);

      const interval = setInterval(() => {
        setTimer((t) => {
          if (t <= 1) {
            clearInterval(interval);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }, 1500);
  };

const verifyOTP = () => {
  if (otp.length === 6) {
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userPhone', phone);

    setSuccess(true);
    setTimeout(() => {
      const urlParams = new URLSearchParams(window.location.search);
      const redirect = urlParams.get('redirect');
      window.location.href = redirect || '/';
    }, 2000);
  } else {
    setAttempts(attempts + 1);
    if (attempts + 1 >= 5) {
      setError('حداکثر تلاش مجاز رسیده. بعداً امتحان کنید.');
    } else {
      setError(`کد اشتباه است. ${5 - (attempts + 1)} تلاش باقی‌مانده`);
    }
  }
};
  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-[#0A3D62] via-[#0A3D62]/90 to-[#6C5CE7] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-md"
      >
        <div className="bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl p-8 border border-white/20">
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-block p-4 bg-emerald-500/20 rounded-full mb-6"
            >
              <Shield className="w-12 h-12 text-emerald-400" />
            </motion.div>
            <h2 className="text-3xl font-black text-white mb-2">ورود امن به ملکینو</h2>
            <p className="text-white/70">بدون رمز عبور – فقط با کد پیامکی</p>
          </div>

          {success ? (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5 }}
              className="text-center py-12"
            >
              <CheckCircle className="w-24 h-24 text-emerald-400 mx-auto mb-6" />
              <p className="text-2xl font-bold text-white">ورود موفق!</p>
              <p className="text-lg text-white/80 mt-4">خوش آمدید 👋</p>
            </motion.div>
          ) : step === 1 ? (
            <>
              <div className="relative mb-6">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-white/60" />
                <input
                  type="text"
                  placeholder="شماره موبایل (مثل 09123456789)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                  maxLength={11}
                  className="w-full py-5 pr-4 pl-14 rounded-2xl bg-white/20 border border-white/30 text-white placeholder:text-white/60 focus:outline-none focus:ring-4 focus:ring-emerald-500/50 transition-all text-lg"
                />
              </div>

              {error && <p className="text-red-400 text-center mb-4">{error}</p>}

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={sendOTP}
                disabled={loading || phone.length < 11}
                className="w-full py-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-2xl font-bold text-xl"
              >
                {loading ? 'در حال ارسال...' : 'ارسال کد تأیید'}
              </motion.button>
            </>
          ) : (
            <>
              <p className="text-center mb-6 text-white/80">
                کد ۶ رقمی ارسال شده به <span className="font-bold">{phone}</span> را وارد کنید
              </p>
              {timer > 0 && (
                <p className="text-center text-emerald-400 font-bold mb-4">
                  زمان باقی‌مانده: {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}
                </p>
              )}

              <input
                type="text"
                placeholder="------"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                maxLength={6}
                className="w-full py-5 px-6 rounded-2xl bg-white/20 border border-white/30 text-white text-center text-3xl tracking-widest mb-6 focus:outline-none focus:ring-4 focus:ring-emerald-500/50"
              />

              {error && <p className="text-red-400 text-center mb-4">{error}</p>}

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={verifyOTP}
                disabled={otp.length < 6}
                className="w-full py-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-2xl font-bold text-xl mb-4"
              >
                تأیید کد
              </motion.button>

              <button
                onClick={() => setStep(1)}
                className="w-full text-white/70 hover:text-white transition text-center"
              >
                تغییر شماره موبایل
              </button>
            </>
          )}
        </div>

        <p className="text-white/60 text-center mt-8 text-sm">
          با ورود به ملکینو، <a href="#" className="text-emerald-400 hover:underline">قوانین و شرایط</a> را می‌پذیرید
        </p>
      </motion.div>
    </div>
  );
}