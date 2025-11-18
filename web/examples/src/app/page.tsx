export default function ExamplesPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            BThwani Platform - Examples
          </h1>
          <p className="text-lg text-gray-600">
            Examples and demo components for BThwani Platform
          </p>
        </header>

        <main className="space-y-8">
          <section className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Welcome to Examples
            </h2>
            <p className="text-gray-600 mb-4">
              This is a demonstration surface for showcasing BThwani Platform components,
              patterns, and best practices.
            </p>
            <div className="mt-6">
              <h3 className="text-lg font-medium text-gray-700 mb-2">
                Available Examples:
              </h3>
              <ul className="list-disc list-inside space-y-2 text-gray-600">
                <li>Component examples</li>
                <li>Integration patterns</li>
                <li>Best practices</li>
                <li>Code samples</li>
              </ul>
            </div>
          </section>

          <section className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Getting Started
            </h2>
            <p className="text-gray-600">
              This examples surface is designed to help developers understand
              how to use BThwani Platform components and patterns effectively.
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}

