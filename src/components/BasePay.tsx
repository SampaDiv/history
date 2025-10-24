'use client';

import React, { useState } from 'react';
import { pay, getPaymentStatus } from '@base-org/account';
import { SignInWithBaseButton, BasePayButton } from '@base-org/account-ui/react';
import { CreditCard, CheckCircle, Clock } from 'lucide-react';

interface BasePayProps {
  theme?: 'light' | 'dark';
  recipientAddress?: string;
  amount?: string;
}

export default function BasePay({ 
  theme = 'light', 
  recipientAddress = '0x742d35Cc6634C0532925a3b8D4C9db96C4b5Da5e',
  amount = '0.01'
}: BasePayProps) {
  const [paymentStatus, setPaymentStatus] = useState('');
  const [paymentId, setPaymentId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // One-tap USDC payment using the pay() function - MAINNET
  const handlePayment = async () => {
    try {
      setIsProcessing(true);
      setPaymentStatus('Initiating payment...');
      
      const { id } = await pay({
        amount: amount, // USD – SDK quotes equivalent USDC
        to: recipientAddress,
        testnet: false // Mainnet
      });

      setPaymentId(id);
      setPaymentStatus('Payment initiated successfully! 🚀 Click "Check Status" to see the result.');
    } catch (error) {
      console.error('Payment failed:', error);
      setPaymentStatus('Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Check payment status using stored payment ID
  const handleCheckStatus = async () => {
    if (!paymentId) {
      setPaymentStatus('No payment ID found. Please make a payment first.');
      return;
    }

    try {
      setIsProcessing(true);
      const { status } = await getPaymentStatus({ id: paymentId });
      setPaymentStatus(`Payment status: ${status}`);
    } catch (error) {
      console.error('Status check failed:', error);
      setPaymentStatus('Status check failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const isDark = theme === 'dark';
  
  return (
    <div className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl p-6 border shadow-lg max-w-sm mx-auto`}>
      <div className={`flex items-center gap-2 mb-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>
        <CreditCard size={20} />
        <h3 className="text-lg font-bold">Base Pay</h3>
      </div>
      
      <p className={`text-sm mb-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
        Seamless USDC payments on Base mainnet
      </p>
      
      <div className={`text-sm mb-6 p-3 rounded-lg ${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-50 text-gray-600'}`}>
        Payment: ${amount} USD → USDC on Base Mainnet
      </div>
      
      <div className="flex flex-col gap-3 items-center">
        <SignInWithBaseButton />
        
        <BasePayButton 
          onClick={handlePayment}
        />
        
        {paymentId && (
          <button 
            onClick={handleCheckStatus}
            disabled={isProcessing}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
              isDark 
                ? 'bg-gray-700 border-gray-600 text-white hover:bg-gray-600' 
                : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
            } ${isProcessing ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {isProcessing ? <Clock size={16} /> : <CheckCircle size={16} />}
            Check Payment Status
          </button>
        )}
      </div>

      {paymentStatus && (
        <div className={`mt-4 p-3 rounded-lg text-sm ${
          isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-700'
        } border`}>
          {paymentStatus}
        </div>
      )}
    </div>
  );
}