import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Dash-SSOT - Control Plane & Runtime Variables',
  description: 'BThwani Platform Control Plane Dashboard for Runtime Variables and Feature Flags Management',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" dir="rtl">
      <body className={`${inter.className} bg-gray-50 text-gray-900`}>
        <div className="min-h-screen flex">
          {/* Sidebar */}
          <aside className="w-64 bg-white shadow-lg">
            <div className="p-6">
              <h1 className="text-xl font-bold text-primary-600">Dash-SSOT</h1>
              <p className="text-sm text-gray-600 mt-1">Control Plane</p>
            </div>
            <nav className="px-4">
              <ul className="space-y-2">
                <li>
                  <a
                    href="/"
                    className="block px-4 py-2 text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary-700 rounded-lg transition-colors"
                  >
                    Runtime Variables
                  </a>
                </li>
                <li>
                  <a
                    href="/feature-flags"
                    className="block px-4 py-2 text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary-700 rounded-lg transition-colors"
                  >
                    Feature Flags
                  </a>
                </li>
                <li>
                  <a
                    href="/providers"
                    className="block px-4 py-2 text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary-700 rounded-lg transition-colors"
                  >
                    Providers & Integrations
                  </a>
                </li>
                <li>
                  <a
                    href="/security"
                    className="block px-4 py-2 text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary-700 rounded-lg transition-colors"
                  >
                    Security & Headers
                  </a>
                </li>
                <li>
                  <a
                    href="/audit"
                    className="block px-4 py-2 text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary-700 rounded-lg transition-colors"
                  >
                    Audit Trail
                  </a>
                </li>
              </ul>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <header className="bg-white shadow-sm border-b border-gray-200">
              <div className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Control Plane Dashboard
                  </h2>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600">Welcome, Admin</span>
                    <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">A</span>
                    </div>
                  </div>
                </div>
              </div>
            </header>

            <div className="p-6">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
