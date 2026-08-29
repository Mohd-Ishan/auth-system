import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiLogOut, FiShield } from 'react-icons/fi';
import BackgroundFX from '../components/layout/BackgroundFX';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import PageTransition from '../components/motion/PageTransition';
import { staggerContainer, staggerItem } from '../components/motion/variants';
import { useAuth } from '../hooks/useAuth';

export default function DashboardPage() {
  const { user, logout, logoutAll } = useAuth();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out.');
  };

  const handleLogoutAll = async () => {
    await logoutAll();
    toast.success('Logged out from every device.');
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center px-6 py-12">
      <BackgroundFX />
      <PageTransition>
        <Card className="w-full max-w-md">
          <motion.div variants={staggerContainer} initial="initial" animate="animate">
            <motion.div
              variants={staggerItem}
              className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-signal-cyan/15 text-signal-cyan shadow-glow-cyan"
            >
              <FiShield size={20} />
            </motion.div>
            <motion.p variants={staggerItem} className="label-eyebrow mb-2">
              Authenticated session
            </motion.p>
            <motion.h1 variants={staggerItem} className="font-display text-2xl font-semibold text-ink">
              Welcome, {user?.name?.split(' ')[0] || 'there'}.
            </motion.h1>
            <motion.p variants={staggerItem} className="mt-2 text-sm text-ink-muted">
              {user?.email}
            </motion.p>

            <motion.div variants={staggerItem} className="mt-8 flex flex-col gap-3">
              <Button variant="ghost" onClick={handleLogout} icon={<FiLogOut size={14} />}>
                Log out
              </Button>
              <Button variant="ghost" onClick={handleLogoutAll} icon={<FiLogOut size={14} />}>
                Log out of all devices
              </Button>
            </motion.div>
          </motion.div>
        </Card>
      </PageTransition>
    </div>
  );
}
