import { createConfig } from 'wagmi';
import { base, baseSepolia } from 'wagmi/chains';
import { coinbaseWallet } from 'wagmi/connectors';
import { http } from 'viem';

export const config = createConfig({
  chains: [base, baseSepolia],
  connectors: [
    coinbaseWallet({
      appName: 'History Onchain',
      preference: 'smartWalletOnly',
    }),
  ],
  transports: {
    [base.id]: http(),
    [baseSepolia.id]: http(),
  },
  ssr: true,
});

export const CDP_PROJECT_ID = process.env.NEXT_PUBLIC_CDP_PROJECT_ID!;
export const ONCHAINKIT_API_KEY = process.env.NEXT_PUBLIC_ONCHAINKIT_API_KEY!;

// Environment variables validation
if (!process.env.NEXT_PUBLIC_CDP_PROJECT_ID) {
  throw new Error('NEXT_PUBLIC_CDP_PROJECT_ID is not set');
}

if (!process.env.NEXT_PUBLIC_ONCHAINKIT_API_KEY) {
  throw new Error('NEXT_PUBLIC_ONCHAINKIT_API_KEY is not set');
}

export const cdpConfig = {
  projectId: process.env.NEXT_PUBLIC_CDP_PROJECT_ID,
  ethereum: {
    createOnLogin: "smart" as const,
  },
  solana: {
    createOnLogin: true,
  },
};