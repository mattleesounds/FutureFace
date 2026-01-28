/* eslint-disable @next/next/no-img-element */
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ComparisonSlider } from '@/components/ComparisonSlider';
import { ImageLoadingState } from '@/components/LoadingState';
import { PaywallModal } from '@/components/PaywallModal';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toaster';
import { GenerationSettings, UserProfile } from '@/types';
import { formatCredits } from '@/lib/utils';

export default function ResultPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [, setUser] = useState<{ id: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [settings, setSettings] = useState<GenerationSettings | null>(null);

  const [currentPathImage, setCurrentPathImage] = useState<string | null>(null);
  const [healthyPathImage, setHealthyPathImage] = useState<string | null>(null);
  const [currentPathLoading, setCurrentPathLoading] = useState(false);
  const [healthyPathLoading, setHealthyPathLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showPaywall, setShowPaywall] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  // Check auth and load data from sessionStorage
  useEffect(() => {
    const init = async () => {
      const supabase = createClient();
      const { data: { user: authUser } } = await supabase.auth.getUser();

      if (!authUser) {
        router.push('/upload');
        return;
      }

      setUser({ id: authUser.id });

      // Load data from sessionStorage
      const storedImage = sessionStorage.getItem('futureface_image');
      const storedSettings = sessionStorage.getItem('futureface_settings');

      if (!storedImage || !storedSettings) {
        router.push('/upload');
        return;
      }

      setImageBase64(storedImage);
      setSettings(JSON.parse(storedSettings));

      // Fetch profile
      const response = await fetch('/api/user');
      if (response.ok) {
        const profileData = await response.json();
        setProfile(profileData);
      }
    };

    init();
  }, [router]);

  const generateImages = useCallback(async () => {
    if (!imageBase64 || !settings || hasGenerated) return;

    setHasGenerated(true);
    setCurrentPathLoading(true);
    setHealthyPathLoading(true);
    setError(null);

    try {
      // Generate current path image
      const currentResponse = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          settings,
          path: 'current'
        })
      });

      if (!currentResponse.ok) {
        const errorData = await currentResponse.json();
        if (currentResponse.status === 402) {
          setShowPaywall(true);
          setCurrentPathLoading(false);
          setHealthyPathLoading(false);
          return;
        }
        throw new Error(errorData.error || 'Failed to generate current path image');
      }

      const currentData = await currentResponse.json();
      setCurrentPathImage(currentData.imageUrl);
      setCurrentPathLoading(false);

      // Update profile
      setProfile({
        credits: currentData.credits,
        hasUsedFreeGeneration: currentData.hasUsedFreeGeneration,
        canGenerate: !currentData.hasUsedFreeGeneration || currentData.credits > 0
      });

      // Generate healthy path image (only if we have credits or it's free)
      if (!currentData.hasUsedFreeGeneration || currentData.credits > 0) {
        const healthyResponse = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64,
            settings,
            path: 'healthy'
          })
        });

        if (!healthyResponse.ok) {
          const errorData = await healthyResponse.json();
          if (healthyResponse.status === 402) {
            setShowPaywall(true);
            setHealthyPathLoading(false);
            return;
          }
          throw new Error(errorData.error || 'Failed to generate healthy path image');
        }

        const healthyData = await healthyResponse.json();
        setHealthyPathImage(healthyData.imageUrl);

        // Update profile again
        setProfile({
          credits: healthyData.credits,
          hasUsedFreeGeneration: healthyData.hasUsedFreeGeneration,
          canGenerate: !healthyData.hasUsedFreeGeneration || healthyData.credits > 0
        });
      }

      setHealthyPathLoading(false);
    } catch (err) {
      console.error('Generation error:', err);
      setError(err instanceof Error ? err.message : 'Generation failed');
      setCurrentPathLoading(false);
      setHealthyPathLoading(false);
      toast('Failed to generate images. Please try again.', 'error');
    }
  }, [imageBase64, settings, hasGenerated, toast]);

  // Start generation when data is ready
  useEffect(() => {
    if (imageBase64 && settings && !hasGenerated) {
      generateImages();
    }
  }, [imageBase64, settings, hasGenerated, generateImages]);

  const handleDownload = async (imageUrl: string, filename: string) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast('Image downloaded!', 'success');
    } catch {
      toast('Failed to download image.', 'error');
    }
  };

  const handleTryDifferentSettings = () => {
    // Clear generated images but keep the uploaded image
    setCurrentPathImage(null);
    setHealthyPathImage(null);
    setHasGenerated(false);
    router.push('/upload');
  };

  const handleGenerateAnother = () => {
    if (!profile?.canGenerate) {
      setShowPaywall(true);
      return;
    }
    // Clear everything and go back to upload
    sessionStorage.removeItem('futureface_image');
    sessionStorage.removeItem('futureface_settings');
    router.push('/upload');
  };

  // Loading state for initial page load
  if (!imageBase64 || !settings) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-200 rounded-full animate-spin border-t-blue-600" />
      </div>
    );
  }

  const targetAge = settings.currentAge + settings.yearsForward;

  return (
    <main className="min-h-screen p-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Your Future at Age {targetAge}
          </h1>
          <p className="text-gray-600">
            Based on your current lifestyle choices
          </p>
          {profile && (
            <p className="text-sm text-gray-500 mt-2">
              {!profile.hasUsedFreeGeneration
                ? 'Using your free generation'
                : profile.credits > 0
                ? `${formatCredits(profile.credits)} remaining`
                : 'No credits remaining'}
            </p>
          )}
        </div>

        {/* Error state */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6 text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={() => {
              setHasGenerated(false);
              setError(null);
            }}>
              Try Again
            </Button>
          </div>
        )}

        {/* Loading states */}
        {(currentPathLoading || healthyPathLoading) && !error && (
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-3 text-center">
                Current Path
              </h2>
              {currentPathLoading ? (
                <ImageLoadingState message="Generating current path..." />
              ) : currentPathImage ? (
                <div className="aspect-square rounded-2xl overflow-hidden">
                  <img
                    src={currentPathImage}
                    alt="Current path aging"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : null}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-3 text-center">
                Healthy Path
              </h2>
              {healthyPathLoading ? (
                <ImageLoadingState message="Generating healthy path..." />
              ) : healthyPathImage ? (
                <div className="aspect-square rounded-2xl overflow-hidden">
                  <img
                    src={healthyPathImage}
                    alt="Healthy path aging"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* Results with comparison slider */}
        {currentPathImage && healthyPathImage && !currentPathLoading && !healthyPathLoading && (
          <>
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 text-center">
                Compare Your Paths
              </h2>
              <ComparisonSlider
                beforeImage={currentPathImage}
                afterImage={healthyPathImage}
                beforeLabel="Current Path"
                afterLabel="Healthy Path"
              />
              <p className="text-sm text-gray-500 text-center mt-4">
                Drag the slider to compare your current lifestyle path with a healthier future
              </p>
            </div>

            {/* Individual images */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-2xl shadow-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3 text-center">Current Path</h3>
                <div className="aspect-square rounded-xl overflow-hidden mb-3">
                  <img
                    src={currentPathImage}
                    alt="Current path aging"
                    className="w-full h-full object-cover"
                  />
                </div>
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => handleDownload(currentPathImage, `future-face-current-${targetAge}.jpg`)}
                >
                  Download
                </Button>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3 text-center">Healthy Path</h3>
                <div className="aspect-square rounded-xl overflow-hidden mb-3">
                  <img
                    src={healthyPathImage}
                    alt="Healthy path aging"
                    className="w-full h-full object-cover"
                  />
                </div>
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => handleDownload(healthyPathImage, `future-face-healthy-${targetAge}.jpg`)}
                >
                  Download
                </Button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                variant="outline"
                onClick={handleTryDifferentSettings}
              >
                Try Different Settings
              </Button>
              <Button
                onClick={handleGenerateAnother}
                disabled={!profile?.canGenerate}
              >
                {profile?.canGenerate ? 'Generate Another' : 'Get Credits'}
              </Button>
            </div>
          </>
        )}

        {/* Only current image (no credits for healthy) */}
        {currentPathImage && !healthyPathImage && !currentPathLoading && !healthyPathLoading && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 text-center">
              Current Path at Age {targetAge}
            </h2>
            <div className="aspect-square max-w-md mx-auto rounded-2xl overflow-hidden mb-4">
              <img
                src={currentPathImage}
                alt="Current path aging"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-center">
              <p className="text-gray-600 mb-4">
                Get credits to see your healthy path comparison!
              </p>
              <Button onClick={() => setShowPaywall(true)}>
                Get Credits
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Paywall Modal */}
      <PaywallModal
        isOpen={showPaywall}
        onClose={() => setShowPaywall(false)}
      />
    </main>
  );
}
