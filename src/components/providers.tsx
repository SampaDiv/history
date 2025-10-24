'use client';

import { OnchainKitProvider } from '@coinbase/onchainkit';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { base } from 'wagmi/chains';
import { WagmiProvider } from 'wagmi';
import { ReactNode, useState } from 'react';
import { config, cdpConfig, CDP_PROJECT_ID, ONCHAINKIT_API_KEY } from '@/lib/cdp';
import { CDPHooksProvider } from '@coinbase/cdp-hooks';

type Props = {
  children: ReactNode;
};

export function Providers({ children }: Props) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <OnchainKitProvider
          apiKey={ONCHAINKIT_API_KEY}
          chain={base}
          projectId={CDP_PROJECT_ID}
        >
          <CDPHooksProvider config={cdpConfig}>
            {children}
          </CDPHooksProvider>
        </OnchainKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}