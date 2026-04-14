import { useState } from 'react';
import { Download, ArrowRight, CheckCircle, Loader2, Sparkles } from 'lucide-react';
import { requestStarterKit } from '@/lib/api';
import { trackFormSuccess, trackFormError, trackCtaClick } from '@/lib/analytics';

interface StarterKitCtaProps {
  source?: string;
  variant?: 'hero' | 'inline' | 'card';
}

export default function StarterKitCta({ source = 'starter-kit-cta', variant = 'card' }: StarterKitCtaProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    trackCtaClick('starter_kit_request', source);

    try {
      const result = await requestStarterKit(email, source);
      if (result.success) {
        setStatus('success');
        trackFormSuccess('starter_kit', source);
      } else {
        setStatus('error');
        trackFormError('starter_kit', result.message);
      }
    } catch (error) {
      setStatus('error');
      trackFormError('starter_kit', 'network_error');
    }
  };

  if (variant === 'inline') {
    return (
      <div className="inline-flex flex-col sm:flex-row gap-2" data-testid="starter-kit-inline">
        {status === 'success' ? (
          <div className="flex items-center gap-2 text-green-600 bg-green-50 rounded-full py-2 px-4">
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm font-medium">Check your inbox!</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-4 py-2 rounded-full border border-border bg-white/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              required
              disabled={status === 'loading'}
              data-testid="input-starter-kit-email-inline"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="px-5 py-2 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white text-sm font-semibold shadow-md hover:shadow-lg hover:scale-105 transition-all disabled:opacity-50 flex items-center gap-1"
              data-testid="button-starter-kit-submit-inline"
            >
              {status === 'loading' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>Get Kit</>
              )}
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="glass-card rounded-3xl p-8 md:p-12 relative overflow-hidden" data-testid="starter-kit-card">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-orange-500/10" />
      <div className="absolute top-4 right-4">
        <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-medium flex items-center gap-1">
          <Sparkles className="w-3 h-3" />
          Early Access
        </span>
      </div>
      
      <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center shadow-xl flex-shrink-0">
          <Download className="w-10 h-10 text-white" />
        </div>
        
        <div className="flex-1 text-center md:text-left">
          <h2 className="font-display text-2xl md:text-3xl font-bold mb-2">
            Get the Starter Kit
          </h2>
          <p className="text-muted-foreground mb-2">
            Templates, examples, and a complete walkthrough to build your first agent operation.
          </p>
          <p className="text-sm text-muted-foreground/70 mb-6">
            Currently in early access. Join the waitlist for priority access.
          </p>

          {status === 'success' ? (
            <div className="flex items-center justify-center md:justify-start gap-2 text-green-600 bg-green-50 rounded-full py-3 px-6">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">You're on the early access list!</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 max-w-sm px-5 py-3 rounded-full border border-border bg-white/80 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                required
                disabled={status === 'loading'}
                data-testid="input-starter-kit-email"
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="px-8 py-3 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
                data-testid="button-starter-kit-submit"
              >
                {status === 'loading' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Join Early Access
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
