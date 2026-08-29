import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft } from 'react-icons/fi';
import BackgroundFX from '../components/layout/BackgroundFX';
import Button from '../components/ui/Button';
import PageTransition from '../components/motion/PageTransition';

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center px-6">
      <BackgroundFX />
      <PageTransition>
        <div className="flex flex-col items-center text-center">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="font-display text-[120px] font-bold leading-none text-transparent bg-clip-text bg-gradient-to-br from-signal-violet via-white to-signal-cyan sm:text-[160px]"
          >
            404
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="label-eyebrow mt-2"
          >
            Signal lost
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-2 font-display text-xl font-semibold text-ink"
          >
            This route doesn't exist
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="mt-2 max-w-xs text-sm text-ink-muted"
          >
            Check the link, or head back somewhere that does.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="mt-8 w-full max-w-[220px]"
          >
            <Link to="/login">
              <Button variant="ghost" icon={<FiArrowLeft size={14} />}>
                Back to sign in
              </Button>
            </Link>
          </motion.div>
        </div>
      </PageTransition>
    </div>
  );
}
