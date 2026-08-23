import Link from 'next/link';
import { FileText, AlertTriangle, ArrowLeft, HeartPulse } from 'lucide-react';

export const metadata = {
  title: 'Terms of Service | FitUs',
  description: 'FitUs terms of service, medical disclaimer, and platform usage guidelines.',
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
      </Link>

      <div className="card p-6 md:p-8 space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-6 h-6 text-emerald-600" />
            <h1 className="font-heading font-black text-2xl md:text-3xl" style={{ color: 'var(--text-primary)' }}>
              Terms of Service & Medical Disclaimer
            </h1>
          </div>
          <p className="text-xs text-gray-500">Effective Date: August 22, 2026</p>
        </div>

        {/* Medical Alert Banner */}
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-bold text-sm text-amber-900">Mandatory Medical & Health Disclaimer</h3>
            <p className="text-xs text-amber-800 leading-relaxed">
              FitUs is an artificial intelligence wellness, nutrition, and exercise tracking platform. <strong>FitUs is NOT a medical device, hospital, or licensed healthcare provider.</strong> Information provided by our AI agents does not constitute medical diagnosis, clinical treatment, or prescription therapy. Consult a physician before starting any significant dietary deficit or vigorous exercise regimen.
            </p>
          </div>
        </div>

        <section className="space-y-3">
          <h2 className="font-heading font-bold text-lg text-gray-900">1. User Eligibility & Safety Commitments</h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            By creating an account, you affirm that you are at least 18 years of age (or have verified parental/guardian consent under applicable local laws) and have no medical conditions that make standard calorie restriction or resistance training hazardous to your health.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-heading font-bold text-lg text-gray-900">2. Prohibited Exploitation & Rate Limits</h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            Users must not attempt prompt injection attacks, automated scraping, API credential abuse, or circumvention of rate-limiting protections. Accounts engaging in abusive AI token consumption or unauthorized security penetration will be terminated immediately.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-heading font-bold text-lg text-gray-900">3. Deterministic Safety Floors</h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            FitUs enforces strict health safety floors (minimum 1000 kcal/day for females, 1450 kcal/day for males). The platform will refuse user prompts requesting dangerous starvation diets or extreme compensatory restriction.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-heading font-bold text-lg text-gray-900">4. Service Availability & Scaling</h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            While we target 99.9% uptime across our global CDN and cloud infrastructure, FitUs provides services on an "as is" and "as available" basis.
          </p>
        </section>
      </div>
    </div>
  );
}
