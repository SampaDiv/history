'use client';

import { ConnectWallet, Wallet, WalletDropdown, WalletDropdownLink, WalletDropdownDisconnect } from '@coinbase/onchainkit/wallet';
import { Address, Avatar, Name, Identity, EthBalance } from '@coinbase/onchainkit/identity';
import { useState } from 'react';
import { useSignInWithEmail, useSignInWithSms, useVerifyEmailOTP, useVerifySmsOTP } from '@coinbase/cdp-hooks';

interface SignInProps {
  onUserInteraction?: () => void;
}

export function SignIn({ onUserInteraction }: SignInProps = {}) {
  const [authMethod, setAuthMethod] = useState<'wallet' | 'email' | 'sms'>('wallet');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'input' | 'verify'>('input');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flowId, setFlowId] = useState<string | null>(null);

  const { signInWithEmail } = useSignInWithEmail();
  const { signInWithSms } = useSignInWithSms();
  const { verifyEmailOTP } = useVerifyEmailOTP();
  const { verifySmsOTP } = useVerifySmsOTP();

  const handleEmailAuth = async () => {
    if (!email) return;
    setIsLoading(true);
    setError(null);
    onUserInteraction?.();
    
    try {
      console.log('Attempting to sign in with email:', email);
      const result = await signInWithEmail({ email });
      console.log('Sign in result:', result);
      setFlowId(result.flowId);
      setStep('verify');
    } catch (err) {
      console.error('Email auth error details:', err);
      console.error('Error type:', typeof err);
      console.error('Error message:', err instanceof Error ? err.message : String(err));
      
      // More specific error handling
      let errorMessage = 'Failed to send verification email. Please try again.';
      if (err instanceof Error) {
        if (err.message.includes('network') || err.message.includes('fetch')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else if (err.message.includes('unauthorized') || err.message.includes('401')) {
          errorMessage = 'Authentication failed. Please check your configuration.';
        } else if (err.message.includes('invalid') || err.message.includes('400')) {
          errorMessage = 'Invalid email address. Please check and try again.';
        }
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSMSAuth = async () => {
    if (!phone) return;
    setIsLoading(true);
    setError(null);
    onUserInteraction?.();
    
    try {
      const result = await signInWithSms({ phoneNumber: phone });
      setFlowId(result.flowId);
      setStep('verify');
    } catch (err) {
      setError('Failed to send SMS verification. Please try again.');
      console.error('SMS auth error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!code || !flowId) return;
    setIsLoading(true);
    setError(null);
    onUserInteraction?.();
    
    try {
      if (authMethod === 'email') {
        await verifyEmailOTP({ otp: code, flowId });
      } else if (authMethod === 'sms') {
        await verifySmsOTP({ otp: code, flowId });
      }
      // Successful verification will automatically sign in the user
    } catch (err) {
      setError('Invalid verification code. Please try again.');
      console.error('Verification error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWalletConnect = () => {
    onUserInteraction?.();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 max-w-md w-full text-center border border-white/20">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            History Onchain
          </h1>
          <p className="text-gray-300 text-lg">
            Discover historical monuments through your camera and earn rewards
          </p>
        </div>
        
        <div className="mb-8">
          <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
            <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="text-2xl font-semibold text-white mb-2">
            Sign In to Continue
          </h2>
          <p className="text-gray-400">
            Choose your preferred sign-in method
          </p>
        </div>

        {/* Authentication Method Tabs */}
        <div className="flex mb-6 bg-white/5 rounded-lg p-1">
          <button
            onClick={() => setAuthMethod('wallet')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              authMethod === 'wallet'
                ? 'bg-white/20 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Wallet
          </button>
          <button
            onClick={() => setAuthMethod('email')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              authMethod === 'email'
                ? 'bg-white/20 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Email
          </button>
          <button
            onClick={() => setAuthMethod('sms')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              authMethod === 'sms'
                ? 'bg-white/20 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            SMS
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-200 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          {authMethod === 'wallet' && (
            <Wallet>
              <ConnectWallet 
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg font-semibold transition-colors"
                onConnect={handleWalletConnect}
              >
                <Avatar className="h-6 w-6" />
                <Name />
              </ConnectWallet>
              <WalletDropdown>
                <Identity className="px-4 pt-3 pb-2" hasCopyAddressOnClick>
                  <Avatar />
                  <Name />
                  <Address />
                  <EthBalance />
                </Identity>
                <WalletDropdownLink
                  icon="wallet"
                  href="https://keys.coinbase.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Wallet
                </WalletDropdownLink>
                <WalletDropdownDisconnect />
              </WalletDropdown>
            </Wallet>
          )}

          {authMethod === 'email' && (
            <div className="space-y-4">
              {step === 'input' ? (
                <>
                  <input
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleEmailAuth}
                    disabled={!email || isLoading}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-3 px-6 rounded-lg font-semibold transition-colors"
                  >
                    {isLoading ? 'Sending...' : 'Send Verification Code'}
                  </button>
                </>
              ) : (
                <>
                  <p className="text-gray-300 text-sm">
                    We sent a verification code to {email}
                  </p>
                  <input
                    type="text"
                    placeholder="Enter verification code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleVerifyCode}
                    disabled={!code || !flowId || isLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-3 px-6 rounded-lg font-semibold transition-colors"
                  >
                    {isLoading ? 'Verifying...' : 'Verify & Sign In'}
                  </button>
                  <button
                    onClick={() => setStep('input')}
                    className="w-full text-gray-400 hover:text-white text-sm"
                  >
                    ← Back to email input
                  </button>
                </>
              )}
            </div>
          )}

          {authMethod === 'sms' && (
            <div className="space-y-4">
              {step === 'input' ? (
                <>
                  <input
                    type="tel"
                    placeholder="Enter your phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleSMSAuth}
                    disabled={!phone || isLoading}
                    className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-3 px-6 rounded-lg font-semibold transition-colors"
                  >
                    {isLoading ? 'Sending...' : 'Send SMS Code'}
                  </button>
                </>
              ) : (
                <>
                  <p className="text-gray-300 text-sm">
                    We sent a verification code to {phone}
                  </p>
                  <input
                    type="text"
                    placeholder="Enter verification code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleVerifyCode}
                    disabled={!code || !flowId || isLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-3 px-6 rounded-lg font-semibold transition-colors"
                  >
                    {isLoading ? 'Verifying...' : 'Verify & Sign In'}
                  </button>
                  <button
                    onClick={() => setStep('input')}
                    className="w-full text-gray-400 hover:text-white text-sm"
                  >
                    ← Back to phone input
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="mt-8 text-sm text-gray-400">
          <p>
            By signing in, you agree to our terms of service and privacy policy.
          </p>
        </div>
      </div>
    </div>
  );
}