'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { PRICING_TIERS, PricingTier } from '@/types';
import { cn } from '@/lib/utils';

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PaywallModal({ isOpen, onClose }: PaywallModalProps) {
  const [loading, setLoading] = useState<PricingTier | null>(null);

  const handlePurchase = async (tier: PricingTier) => {
    setLoading(tier);
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier })
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      setLoading(null);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-2xl">
      <div className="p-6">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Get More Generations
          </h2>
          <p className="text-gray-600 mt-2">
            Choose a credit pack to continue exploring your future face
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {(Object.entries(PRICING_TIERS) as [PricingTier, typeof PRICING_TIERS[PricingTier]][]).map(
            ([key, tier]) => (
              <div
                key={key}
                className={cn(
                  'relative rounded-xl border-2 p-5 transition-all',
                  tier.highlighted
                    ? 'border-blue-500 bg-blue-50 shadow-lg scale-105'
                    : 'border-gray-200 hover:border-gray-300'
                )}
              >
                {tier.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    Most Popular
                  </div>
                )}

                <div className="text-center">
                  <h3 className="font-semibold text-lg text-gray-900">
                    {tier.name}
                  </h3>
                  <div className="mt-2">
                    <span className="text-3xl font-bold text-gray-900">
                      {tier.price}
                    </span>
                  </div>
                  <p className="text-gray-600 mt-1">
                    {tier.credits} generations
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {tier.pricePerGeneration} per image
                  </p>

                  <Button
                    onClick={() => handlePurchase(key)}
                    loading={loading === key}
                    disabled={loading !== null}
                    variant={tier.highlighted ? 'primary' : 'outline'}
                    fullWidth
                    className="mt-4"
                  >
                    Select
                  </Button>
                </div>
              </div>
            )
          )}
        </div>

        <p className="text-center text-xs text-gray-500 mt-6">
          Secure payment powered by Stripe. One-time purchase, no subscription.
        </p>
      </div>
    </Modal>
  );
}
