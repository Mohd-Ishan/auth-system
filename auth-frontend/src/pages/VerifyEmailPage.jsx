import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiCheckCircle, FiXCircle, FiArrowRight } from 'react-icons/fi';

import AuthLayout from '../components/layout/AuthLayout';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import PageTransition from '../components/motion/PageTransition';
import { scaleIn } from '../components/motion/variants';
import { extractErrorMessage } from '../api/axiosClient';
import * as authApi from '../api/authApi';

// 'loading' | 'success' | 'failed'
export default function VerifyEmailPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  // The verification token is single-use on the backend (deleted once
  // consumed), but React 18 Strict Mode intentionally runs effects twice on
  // mount in development. Without this guard, the second run would call the
  // API again with an already-consumed token and flip a genuinely successful
  // verification to a false "invalid or expired" — this ref makes sure we
  // only ever call verifyEmail once per token, in both dev and prod.
  const firedTokenRef = useRef(null);

  useEffect(() => {
    if (firedTokenRef.current === token) return;
    firedTokenRef.current = token;

    (async () => {
      try {
        const res = await authApi.verifyEmail(token);
        setMessage(res.message);
        setStatus('success');
      } catch (err) {
        setMessage(extractErrorMessage(err));
        setStatus('failed');
      }
    })();
  }, [token]);

  return (
    <AuthLayout>
      <PageTransition>
        <Card>
          <AnimatePresence mode="wait">
            {status === 'loading' && (
              <motion.div
                key="loading"
                variants={scaleIn}
                initial="initial"
                animate="animate"
                exit={{ opacity: 0 }}
                className="flex flex-col items-center py-8 text-center"
              >
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-signal-violet/15 text-signal-violet">
                  <Spinner size={26} />
                </div>
                <p className="label-eyebrow mb-2">Verifying</p>
                <h1 className="font-display text-2xl font-semibold text-ink">Confirming your email…</h1>
                <p className="mt-2 max-w-xs text-sm text-ink-muted">This only takes a second.</p>
              </motion.div>
            )}

            {status === 'success' && (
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
                  <FiCheckCircle size={28} />
                </motion.div>
                <p className="label-eyebrow mb-2">Verified</p>
                <h1 className="font-display text-2xl font-semibold text-ink">You're all set</h1>
                <p className="mt-2 max-w-xs text-sm text-ink-muted">{message || 'Your email has been verified.'}</p>
                <Button className="mt-8" onClick={() => navigate('/login')} icon={<FiArrowRight size={16} />}>
                  Continue to sign in
                </Button>
              </motion.div>
            )}

            {status === 'failed' && (
              <motion.div
                key="failed"
                variants={scaleIn}
                initial="initial"
                animate="animate"
                className="flex flex-col items-center py-4 text-center"
              >
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-signal-pink/15 text-signal-pink">
                  <FiXCircle size={28} />
                </div>
                <p className="label-eyebrow mb-2">Link expired or invalid</p>
                <h1 className="font-display text-2xl font-semibold text-ink">We couldn't verify that</h1>
                <p className="mt-2 max-w-xs text-sm text-ink-muted">
                  {message || 'This verification link is invalid or has expired.'}
                </p>
                <div className="mt-8 flex w-full flex-col gap-3">
                  <Button variant="ghost" onClick={() => navigate('/register')}>
                    Create a new account
                  </Button>
                  <Link
                    to="/login"
                    className="text-center text-sm text-ink-muted transition-colors hover:text-ink"
                  >
                    Back to sign in
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </PageTransition>
    </AuthLayout>
  );
}