'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ImageUpload } from '@/components/ImageUpload';
import {
  SunExposureSelector,
  SmokingSelector,
  AlcoholSelector,
  SleepSelector,
  TimeJumpSelector
} from '@/components/FactorSelector';
import { Button } from '@/components/ui/Button';
import { SignInButton, SignOutButton } from '@/components/AuthButton';
import { useToast } from '@/components/ui/Toaster';
import { GenerationSettings, UserProfile } from '@/types';
import { formatCredits } from '@/lib/utils';

export function UploadPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageBase64, setImageBase64] = useState<string | null>(null);

  const [settings, setSettings] = useState<GenerationSettings>({
    currentAge: 30,
    yearsForward: 20,
    sunExposure: 'medium',
    smoking: 'no',
    alcohol: 'low',
    sleep: 'okay'
  });

  // Check auth state and fetch profile
  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient();
      const { data: { user: authUser } } = await supabase.auth.getUser();

      if (authUser) {
        setUser({ id: authUser.id, email: authUser.email || '' });

        // Fetch profile
        const response = await fetch('/api/user');
        if (response.ok) {
          const profileData = await response.json();
          setProfile(profileData);
        }
      }

      setLoading(false);
    };

    checkAuth();
  }, []);

  // Handle payment success/canceled
  useEffect(() => {
    const success = searchParams.get('success');
    const canceled = searchParams.get('canceled');

    if (success === 'true') {
      toast('Payment successful! Credits added to your account.', 'success');
      // Refresh profile
      fetch('/api/user')
        .then(res => res.json())
        .then(data => setProfile(data));
      // Clean URL
      router.replace('/upload');
    } else if (canceled === 'true') {
      toast('Payment canceled.', 'info');
      router.replace('/upload');
    }
  }, [searchParams, toast, router]);

  const handleGenerate = () => {
    if (!imageBase64) {
      toast('Please upload a photo first.', 'error');
      return;
    }

    if (settings.currentAge < 18 || settings.currentAge > 80) {
      toast('Please enter an age between 18 and 80.', 'error');
      return;
    }

    // Store data in sessionStorage
    sessionStorage.setItem('futureface_image', imageBase64);
    sessionStorage.setItem('futureface_settings', JSON.stringify(settings));

    // Navigate to result page
    router.push('/result');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-200 rounded-full animate-spin border-t-blue-600" />
      </div>
    );
  }

  // Not signed in
  if (!user) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="max-w-md mx-auto text-center">
          <h1 className="text-3xl font-bold mb-4 text-gray-900">
            See Your Future Face
          </h1>
          <p className="text-gray-600 mb-8">
            Sign in with Google to upload your photo and see how lifestyle choices will age you.
          </p>
          <SignInButton />
          <p className="mt-6 text-sm text-gray-500">
            Your first generation is free!
          </p>
        </div>
      </main>
    );
  }

  // Signed in - show upload interface
  return (
    <main className="min-h-screen p-4 py-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Upload Your Photo</h1>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-600">
              {profile && (
                <>
                  {!profile.hasUsedFreeGeneration ? (
                    <span className="text-green-600 font-medium">1 free generation</span>
                  ) : profile.credits > 0 ? (
                    <span>{formatCredits(profile.credits)}</span>
                  ) : (
                    <span className="text-orange-600">No credits</span>
                  )}
                </>
              )}
            </div>
            <SignOutButton />
          </div>
        </div>

        {/* Image Upload */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Your Photo</h2>
          <ImageUpload
            onImageSelect={setImageBase64}
            currentImage={imageBase64}
            onRemove={() => setImageBase64(null)}
          />
          <p className="text-xs text-gray-500 mt-3 text-center">
            For best results, use a front-facing photo with good lighting
          </p>
        </div>

        {/* Settings */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Your Details</h2>

          {/* Age input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your current age
            </label>
            <input
              type="number"
              min={18}
              max={80}
              value={settings.currentAge}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  currentAge: parseInt(e.target.value) || 18
                }))
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          {/* Time jump */}
          <div className="mb-6">
            <TimeJumpSelector
              value={settings.yearsForward}
              onChange={(value) =>
                setSettings((s) => ({
                  ...s,
                  yearsForward: value as 10 | 20 | 30
                }))
              }
            />
          </div>

          <p className="text-sm text-gray-600 mb-4">
            You&apos;ll see yourself at age{' '}
            <span className="font-semibold text-blue-600">
              {settings.currentAge + settings.yearsForward}
            </span>
          </p>
        </div>

        {/* Lifestyle Factors */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Lifestyle Factors</h2>
          <p className="text-sm text-gray-600 mb-6">
            These factors affect skin aging based on dermatology research
          </p>

          <div className="space-y-6">
            <SunExposureSelector
              value={settings.sunExposure}
              onChange={(value) =>
                setSettings((s) => ({
                  ...s,
                  sunExposure: value as 'low' | 'medium' | 'high'
                }))
              }
            />

            <SmokingSelector
              value={settings.smoking}
              onChange={(value) =>
                setSettings((s) => ({
                  ...s,
                  smoking: value as 'no' | 'yes'
                }))
              }
            />

            <AlcoholSelector
              value={settings.alcohol}
              onChange={(value) =>
                setSettings((s) => ({
                  ...s,
                  alcohol: value as 'low' | 'moderate' | 'heavy'
                }))
              }
            />

            <SleepSelector
              value={settings.sleep}
              onChange={(value) =>
                setSettings((s) => ({
                  ...s,
                  sleep: value as 'poor' | 'okay' | 'good'
                }))
              }
            />
          </div>
        </div>

        {/* Generate Button */}
        <Button
          onClick={handleGenerate}
          disabled={!imageBase64 || (profile?.hasUsedFreeGeneration && !profile?.canGenerate)}
          size="lg"
          fullWidth
          className="py-4 text-lg"
        >
          {!profile?.hasUsedFreeGeneration
            ? 'See My Future (Free)'
            : profile?.credits > 0
            ? 'See My Future'
            : 'Get Credits to Continue'}
        </Button>

        {profile?.hasUsedFreeGeneration && !profile?.canGenerate && (
          <p className="text-center text-sm text-gray-600 mt-3">
            You&apos;ve used your free generation.{' '}
            <button
              onClick={() => router.push('/result')}
              className="text-blue-600 hover:underline"
            >
              Get credits to continue
            </button>
          </p>
        )}
      </div>
    </main>
  );
}
