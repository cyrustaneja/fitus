import Link from 'next/link';
import { Shield, Lock, Trash2, Download, ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy | FitUs',
  description: 'FitUs health data protection, storage, and privacy commitments under DPDPA and GDPR.',
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
      </Link>

      <div className="card p-6 md:p-8 space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-6 h-6 text-emerald-600" />
            <h1 className="font-heading font-black text-2xl md:text-3xl" style={{ color: 'var(--text-primary)' }}>
              Privacy Policy & Health Data Notice
            </h1>
          </div>
          <p className="text-xs text-gray-500">Effective Date: August 22, 2026 · Compliant with DPDPA 2023 & GDPR</p>
        </div>

        <section className="space-y-3">
          <h2 className="font-heading font-bold text-lg text-gray-900">1. Information We Collect</h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            FitUs collects personal and health-related metrics strictly to deliver evidence-based AI nutrition and fitness coaching:
          </p>
          <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
            <li><strong>Account Data:</strong> Email address, name, authentication credentials.</li>
            <li><strong>Physical & Health Metrics:</strong> Age, biological sex, height, weight, waist circumference, and activity level.</li>
            <li><strong>Daily Lifestyle Logs:</strong> Voice/text food logs, exercise performance, sleep duration, and self-reported stress/energy ratings.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-heading font-bold text-lg text-gray-900">2. How Your Data Is Processed (AI & LLM Boundary)</h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            All nutritional calculations (BMR, TDEE, macronutrient distributions) are performed using <strong>deterministic mathematical algorithms</strong>. When natural language parsing is requested (e.g. voice logging), anonymized logs are processed through enterprise API tiers with zero retention for LLM training.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-heading font-bold text-lg text-gray-900">3. Multi-Tenant Security & Storage</h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            User datasets are strictly isolated using PostgreSQL Row Level Security (RLS) policies. Health data is encrypted both in transit (TLS 1.3) and at rest (AES-256). We never sell, rent, or monetize your health data with third-party advertisers or insurance brokers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-heading font-bold text-lg text-gray-900">4. Your Rights: Export & Deletion</h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            Under India's Digital Personal Data Protection Act (DPDPA 2023) and GDPR, you retain total ownership of your records:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-sm text-gray-900">
                <Download className="w-4 h-4 text-emerald-600" /> Right to Portability
              </div>
              <p className="text-xs text-gray-600">Export your complete lifetime logs in standardized JSON format via our API.</p>
            </div>
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-sm text-gray-900">
                <Trash2 className="w-4 h-4 text-red-600" /> Right to Erasure
              </div>
              <p className="text-xs text-gray-600">Request complete cascading deletion of all profile, log, and audit records with one click.</p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-heading font-bold text-lg text-gray-900">5. Contact Data Protection Officer</h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            For privacy inquiries or compliance requests, contact: <span className="font-mono text-emerald-700">privacy@fitus.app</span>
          </p>
        </section>
      </div>
    </div>
  );
}
