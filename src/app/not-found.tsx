import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg px-4">
      <div className="text-center max-w-md">
        <p className="text-6xl font-heading font-bold text-primary mb-4">404</p>
        <h1 className="font-heading font-bold text-2xl text-text-primary mb-3">
          Page not found
        </h1>
        <p className="text-text-secondary mb-6">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-5 py-2.5 bg-primary text-white font-medium text-sm rounded-lg hover:bg-primary-dark transition-colors"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
