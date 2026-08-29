import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiMail, FiArrowRight, FiArrowLeft, FiCheck } from 'react-icons/fi';

import AuthLayout from '../components/layout/AuthLayout';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import PageTransition from '../components/motion/PageTransition';
import { staggerContainer, staggerItem, scaleIn, shakeVariant } from '../components/motion/variants';
import { forgotPasswordSchema } from '../lib/validators';
import { extractErrorMessage } from '../api/axiosClient';
import * as authApi from '../api/authApi';

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [sentEmail, setSentEmail] = useState('');
  const [ctaHover, setCtaHover] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = async ({ email }) => {
    try {
      await authApi.forgotPassword(email);
      setSentEmail(email);
      setSent(true);
    } catch (err) {
      setShakeKey((k) => k + 1);
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <AuthLayout excited={ctaHover}>
      <PageTransition>
        <motion.div variants={shakeVariant} animate={shakeKey ? 'shake' : 'initial'} key={shakeKey}>
          <Card>
            <AnimatePresence mode="wait">
              {!sent ? (
                <motion.div
                  key="form"
                  variants={staggerContainer}
                  initial="initial"
                  animate="animate"
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                >
                  <motion.p variants={staggerItem} className="label-eyebrow mb-3">
                    Recovery
                  </motion.p>
                  <motion.h1 variants={staggerItem} className="font-display text-3xl font-semibold text-ink">
                    Forgot your password?
                  </motion.h1>
                  <motion.p variants={staggerItem} className="mt-2 text-sm text-ink-muted">
                    Enter the email tied to your account and we'll send a reset link.
                  </motion.p>

                  <motion.form
                    variants={staggerItem}
                    onSubmit={handleSubmit(onSubmit)}
                    className="mt-8 flex flex-col gap-5"
                    noValidate
                  >
                    <Input
                      label="Email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      icon={<FiMail size={16} />}
                      error={errors.email?.message}
                      {...register('email')}
                    />

                    <Button
                      type="submit"
                      loading={isSubmitting}
                      onMouseEnter={() => setCtaHover(true)}
                      onMouseLeave={() => setCtaHover(false)}
                      className="group mt-1"
                      icon={<FiArrowRight size={16} />}
                    >
                      Send reset link
                    </Button>
                  </motion.form>

                  <motion.div variants={staggerItem} className="mt-8 text-center">
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-ink"
                    >
                      <FiArrowLeft size={14} /> Back to sign in
                    </Link>
                  </motion.div>
                </motion.div>
              ) : (
                <motion.div
                  key="success"
                  variants={scaleIn}
                  initial="initial"
                  animate="animate"
                  className="flex flex-col items-center py-4 text-center"
                >
                  <motion.div
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-signal-cyan/15 text-signal-cyan shadow-glow-cyan"
                  >
                    <FiCheck size={28} />
                  </motion.div>
                  <h1 className="font-display text-2xl font-semibold text-ink">Check your inbox</h1>
                  <p className="mt-2 max-w-xs text-sm text-ink-muted">
                    If an account exists for <span className="text-ink">{sentEmail}</span>, a reset link is on
                    its way.
                  </p>
                  <Link to="/login" className="mt-8 w-full">
                    <Button variant="ghost" icon={<FiArrowLeft size={14} />}>
                      Back to sign in
                    </Button>
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </motion.div>
      </PageTransition>
    </AuthLayout>
  );
}
