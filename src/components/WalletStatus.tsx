'use client';

import { useAccount } from 'wagmi';
import { useEffect, useState } from 'react';
import { SignIn } from './SignIn';

interface WalletStatusProps {
  children: React.ReactNode;
}

export function WalletStatus({ children }: WalletStatusProps) {
  const { isConnected } = useAccount();
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Don't render anything until mounted to prevent hydration issues
  if (!mounted) {
    return <SignIn />;
  }

  // Always show SignIn if user hasn't explicitly chosen to connect
  if (!hasUserInteracted || !isConnected) {
    return <SignIn onUserInteraction={() => setHasUserInteracted(true)} />;
  }

  return <>{children}</>;
}