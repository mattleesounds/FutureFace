'use client';

import { Suspense } from 'react';
import { UploadPageContent } from './UploadPageContent';

export default function UploadPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-200 rounded-full animate-spin border-t-blue-600" />
      </div>
    }>
      <UploadPageContent />
    </Suspense>
  );
}
