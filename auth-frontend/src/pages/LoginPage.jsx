import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { GoogleLogin } from '@react-oauth/google';

import AuthLayout from '../components/layout/AuthLayout';
import AuthCard from '../components/ui/AuthCard';
import FloatingInput from '../components/ui/FloatingInput';
import Checkbox from '../components/ui/Checkbox';
import AuthButton from '../components/ui/AuthButton';
import Divider from '../components/ui/Divider';
import PageTransition from '../components/motion/PageTransition';
import { staggerContainer, staggerItem, shakeVariant } from '../components/motion/variants';
import { loginSchema } from '../lib/validators';
import { applyServerFieldErrors } from '../lib/utils';
import { extractErrorMessage, extractFieldErrors } from '../api/axiosClient';
import { useAuth } from '../hooks/useAuth';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginWithGoogle } = useAuth();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values) => {
    try {
      await login(values);
      toast.success('Welcome back.');
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setShakeKey((k) => k + 1);
      const fieldErrors = extractFieldErrors(err);
      if (fieldErrors.length) applyServerFieldErrors(fieldErrors, setError);
      else toast.error(extractErrorMessage(err));
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      await loginWithGoogle(credentialResponse.credential);
      toast.success('Welcome back.');
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setShakeKey((k) => k + 1);
      toast.error(extractErrorMessage(err));
    }
  };
 
  const handleGoogleError = () => {
    toast.error('Google sign-in was cancelled or failed. Please try again.');
  };

  return (
    <AuthLayout>
      <PageTransition>
        <motion.div variants={shakeVariant} animate={shakeKey ? 'shake' : 'initial'} key={shakeKey}>
          <AuthCard>
            <motion.div variants={staggerContainer} initial="initial" animate="animate">
              <motion.h1
                variants={staggerItem}
                className="font-display text-3xl font-semibold tracking-tight"
                style={{ color: 'var(--auth-text)' }}
              >
                Welcome back
              </motion.h1>
              <motion.p variants={staggerItem} className="mt-2 text-sm" style={{ color: 'var(--auth-text-muted)' }}>
                Sign in to continue where you left off.
              </motion.p>

              <motion.form
                variants={staggerItem}
                onSubmit={handleSubmit(onSubmit)}
                className="mt-8 flex flex-col gap-5"
                noValidate
              >
                <FloatingInput
                  label="Email"
                  type="email"
                  autoComplete="email"
                  icon={<FiMail size={16} />}
                  error={errors.email?.message}
                  {...register('email')}
                />

                <FloatingInput
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  icon={<FiLock size={16} />}
                  error={errors.password?.message}
                  rightSlot={
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="transition-colors"
                      style={{ color: 'var(--auth-text-muted)' }}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                    </button>
                  }
                  {...register('password')}
                />

                <div className="flex items-center justify-between">
                  <Checkbox label="Remember me" {...register('rememberMe')} />
                  <Link
                    to="/forgot-password"
                    className="font-mono text-xs text-signal-cyan transition-colors hover:brightness-125"
                  >
                    Forgot password?
                  </Link>
                </div>

                <AuthButton
                  type="submit"
                  variant="gradient"
                  loading={isSubmitting}
                  className="mt-1"
                  icon={<FiArrowRight size={16} />}
                >
                  Sign in
                </AuthButton>

                <Divider label="or continue with" />

                 <div className="relative">
                  <AuthButton type="button" variant="glass" icon={<FcGoogle size={18} />}>
                    Continue with Google
                  </AuthButton>
                  <div className="absolute inset-0 overflow-hidden rounded-xl opacity-0 [&>div]:!h-full [&>div]:!w-full [&_iframe]:!h-full [&_iframe]:!w-full">
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={handleGoogleError}
                      useOneTap={false}
                      width="320"
                    />
                  </div>
                </div>
              </motion.form>

              <motion.p
                variants={staggerItem}
                className="mt-8 text-center text-sm"
                style={{ color: 'var(--auth-text-muted)' }}
              >
                New here?{' '}
                <Link to="/register" className="font-medium underline-offset-4 hover:underline" style={{ color: 'var(--auth-text)' }}>
                  Create an account
                </Link>
              </motion.p>
            </motion.div>
          </AuthCard>
        </motion.div>
      </PageTransition>
    </AuthLayout>
  );
}
