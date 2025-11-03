import { createFileRoute } from '@tanstack/react-router';
import LoginButton from '../components/LoginButton';

export const Route = createFileRoute('/')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Card Container */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-8 space-y-8">
          {/* Logo/Brand Section */}
          <div className="text-center space-y-3">
            {/* <div className="flex justify-center">
              <div className="w-16 h-16 bg-linear-to-br from-blue-400 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                <svg
                  className="w-10 h-10 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
              </div>
            </div> */}
            <h1 className="text-4xl font-bold text-white">
              Welcome to{' '}
              <span className="bg-linear-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent">
                Cramr
              </span>
            </h1>{' '}
            <p className="text-gray-300">Make learning easier</p>
          </div>

          {/* Divider */}
          <div className="space-y-4">
            <div className="text-center text-sm text-gray-300">Get started</div>
            <div className="w-full border-t border-white/20"></div>
          </div>

          {/* Login Button */}
          <div className="space-y-8 flex flex-col items-center">
            <LoginButton />
          </div>
        </div>
      </div>
    </div>
  );
}
