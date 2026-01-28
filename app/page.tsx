import Link from 'next/link';

export default function Landing() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          See How Your Lifestyle Will Age You
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Upload a photo and discover your future face based on real dermatology research.
          See the difference between your current path and a healthier future.
        </p>

        <Link
          href="/upload"
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-4 rounded-full text-lg transition-colors"
        >
          See Your Future Face
        </Link>

        <p className="mt-4 text-sm text-gray-500">
          First generation free - No credit card required
        </p>
      </div>

      {/* Example comparisons section */}
      <div className="mt-16 max-w-4xl mx-auto">
        <h2 className="text-xl font-semibold text-center mb-6 text-gray-700">
          See the difference lifestyle makes
        </h2>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl shadow-lg p-4">
            <div className="aspect-square bg-gradient-to-br from-gray-200 to-gray-300 rounded-lg mb-3 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-16 w-16 mx-auto mb-2 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <span className="text-sm">Current Path</span>
              </div>
            </div>
            <p className="text-sm text-gray-600 text-center">High sun exposure, smoking</p>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-4">
            <div className="aspect-square bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg mb-3 flex items-center justify-center text-blue-500">
              <div className="text-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-16 w-16 mx-auto mb-2 text-blue-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <span className="text-sm">Healthy Path</span>
              </div>
            </div>
            <p className="text-sm text-gray-600 text-center">Sun protection, healthy habits</p>
          </div>
        </div>
      </div>

      {/* How it works section */}
      <div className="mt-16 max-w-3xl mx-auto text-center pb-12">
        <h2 className="text-xl font-semibold mb-8 text-gray-700">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-blue-600 font-bold">1</span>
            </div>
            <h3 className="font-medium text-gray-800 mb-1">Upload Photo</h3>
            <p className="text-sm text-gray-600">Take a selfie or upload a front-facing photo</p>
          </div>
          <div className="p-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-blue-600 font-bold">2</span>
            </div>
            <h3 className="font-medium text-gray-800 mb-1">Set Lifestyle</h3>
            <p className="text-sm text-gray-600">Choose your sun, smoking, alcohol, and sleep habits</p>
          </div>
          <div className="p-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-blue-600 font-bold">3</span>
            </div>
            <h3 className="font-medium text-gray-800 mb-1">See Your Future</h3>
            <p className="text-sm text-gray-600">Compare your current path vs. a healthier future</p>
          </div>
        </div>
      </div>
    </main>
  );
}
