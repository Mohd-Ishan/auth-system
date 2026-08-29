import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiLock, FiEye, FiEyeOff, FiArrowRight, FiCheck } from 'react-icons/fi';

import AuthLayout from '../components/layout/AuthLayout';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import PasswordStrengthMeter from '../components/ui/PasswordStrengthMeter';
import PageTransition from '../components/motion/PageTransition';
import { staggerContainer, staggerItem, scaleIn, shakeVariant } from '../components/motion/variants';
import { resetPasswordSchema } from '../lib/validators';
import { extractErrorMessage } from '../api/axiosClient';
import * as authApi from '../api/authApi';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [ctaHover, setCtaHover] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(resetPasswordSchema) });

  const password = watch('password', '');

  const onSubmit = async ({ password }) => {
    try {
      await authApi.resetPassword(token, password);
      setDone(true);
      setTimeout(() => navigate('/login', { replace: true }), 2600);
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
              {!done ? (
                <motion.div key="form" variants={staggerContainer} initial="initial" animate="animate">
                  <motion.p variants={staggerItem} className="label-eyebrow mb-3">
                    Recovery · Step 2
                  </motion.p>
                  <motion.h1 variants={staggerItem} className="font-display text-3xl font-semibold text-ink">
                    Set a new password
                  </motion.h1>
                  <motion.p variants={staggerItem} className="mt-2 text-sm text-ink-muted">
                    Make it something you haven't used before.
                  </motion.p>

                  <motion.form
                    variants={staggerItem}
                    onSubmit={handleSubmit(onSubmit)}
                    className="mt-8 flex flex-col gap-5"
                    noValidate
                  >
                    <div>
                      <Input
                        label="New password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="••••••••"
                        icon={<FiLock size={16} />}
                        error={errors.password?.message}
                        rightSlot={
                          <button
                            type="button"
                            onClick={() => setShowPassword((s) => !s)}
                            className="text-ink-faint transition-colors hover:text-ink"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                          >
                            {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                          </button>
                        }
                        {...register('password')}
                      />
                      <PasswordStrengthMeter password={password} />
                    </div>

                    <Input
                      label="Confirm new password"
                      type={showConfirm ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="••••••••"
                      icon={<FiLock size={16} />}
                      error={errors.confirmPassword?.message}
                      rightSlot={
                        <button
                          type="button"
                          onClick={() => setShowConfirm((s) => !s)}
                          className="text-ink-faint transition-colors hover:text-ink"
                          aria-label={showConfirm ? 'Hide password' : 'Show password'}
                        >
                          {showConfirm ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                        </button>
                      }
                      {...register('confirmPassword')}
                    />

                    <Button
                      type="submit"
                      loading={isSubmitting}
                      onMouseEnter={() => setCtaHover(true)}
                      onMouseLeave={() => setCtaHover(false)}
                      className="group mt-1"
                      icon={<FiArrowRight size={16} />}
                    >
                      Reset password
                    </Button>
                  </motion.form>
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
                  <h1 className="font-display text-2xl font-semibold text-ink">Password updated</h1>
                  <p className="mt-2 max-w-xs text-sm text-ink-muted">
                    Redirecting you to sign in with your new password…
                  </p>
                  <Link to="/login" className="mt-8 text-sm text-signal-cyan hover:text-white">
                    Go now instead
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
