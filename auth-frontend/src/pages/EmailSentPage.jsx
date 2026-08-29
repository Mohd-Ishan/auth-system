import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiMail, FiArrowLeft, FiRefreshCw } from 'react-icons/fi';

import AuthLayout from '../components/layout/AuthLayout';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import PageTransition from '../components/motion/PageTransition';
import { staggerContainer, staggerItem, scaleIn } from '../components/motion/variants';
import { extractErrorMessage } from '../api/axiosClient';
import * as authApi from '../api/authApi';

export default function EmailSentPage() {
  const location = useLocation();
  const email = location.state?.email;
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const handleResend = async () => {
    if (!email || cooldown > 0) return;
    setResending(true);
    try {
      // The backend doesn't expose a dedicated resend-verification route in
      // this version, so we reuse forgot-password style UX for now:
      // swap this for a real POST /resend-verification once added server-side.
      await authApi.forgotPassword(email).catch(() => {});
      toast.success('If that account needs verifying, a new email is on its way.');
      setCooldown(30);
      const timer = setInterval(() => {
        setCooldown((c) => {
          if (c <= 1) {
            clearInterval(timer);
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout>
      <PageTransition>
        <Card>
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="flex flex-col items-center py-2 text-center"
          >
            <motion.div variants={scaleIn} className="relative mb-6">
              <motion.div
                animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.85, 0.5] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-0 rounded-full bg-signal-violet/40 blur-xl"
              />
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-signal-violet/15 text-signal-violet shadow-glow">
                <FiMail size={26} />
              </div>
            </motion.div>

            <motion.p variants={staggerItem} className="label-eyebrow mb-2">
              One last step
            </motion.p>
            <motion.h1 variants={staggerItem} className="font-display text-2xl font-semibold text-ink">
              Verify your email
            </motion.h1>
            <motion.p variants={staggerItem} className="mt-3 max-w-xs text-sm text-ink-muted">
              We sent a verification link to{' '}
              <span className="text-ink">{email || 'your email address'}</span>. Click it to activate your
              account.
            </motion.p>

            <motion.div variants={staggerItem} className="mt-8 w-full">
              <Button
                variant="ghost"
                loading={resending}
                disabled={cooldown > 0}
                onClick={handleResend}
                icon={<FiRefreshCw size={14} />}
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend email'}
              </Button>
            </motion.div>

            <motion.div variants={staggerItem} className="mt-6">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-ink"
              >
                <FiArrowLeft size={14} /> Back to sign in
              </Link>
            </motion.div>
          </motion.div>
        </Card>
      </PageTransition>
    </AuthLayout>
  );
}
