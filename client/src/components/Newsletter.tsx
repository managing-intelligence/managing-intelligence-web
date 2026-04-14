import { useState } from 'react';
import { Mail, ArrowRight, CheckCircle, Loader2 } from 'lucide-react';
import { subscribeNewsletter } from '@/lib/api';
import { trackFormSuccess, trackFormError, trackCtaClick } from '@/lib/analytics';

interface NewsletterProps {
  source?: string;
  variant?: 'default' | 'compact';
}

export default function Newsletter({ source = 'newsletter-section', variant = 'default' }: NewsletterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    trackCtaClick('newsletter_subscribe', source);

    try {
      const result = await subscribeNewsletter(email, source);
      if (result.success) {
        setStatus('success');
        setMessage(result.message);
        trackFormSuccess('newsletter', source);
      } else {
        setStatus('error');
        setMessage(result.message || 'Something went wrong');
        trackFormError('newsletter', result.message);
      }
    } catch (error) {
      setStatus('error');
      setMessage('Something went wrong. Please try again.');
      trackFormError('newsletter', 'network_error');
    }
  };

  if (variant === 'compact') {
    return (
      <div className="max-w-md" data-testid="newsletter-compact">
        {status === 'success' ? (
          <div className="flex items-center gap-2 text-green-600 text-sm">
            <CheckCircle className="w-4 h-4" />
            <span>You're on the list!</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 px-4 py-2 rounded-full border border-border bg-white/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              data-testid="input-newsletter-email-compact"
              required
              disabled={status === 'loading'}
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white text-sm font-medium shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200 disabled:opacity-50"
              data-testid="button-newsletter-submit-compact"
            >
              {status === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Join'}
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <section className="py-16 px-4" data-testid="section-newsletter">
      <div className="max-w-2xl mx-auto text-center">
        <div className="glass-card rounded-3xl p-8 md:p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-400 to-pink-400 blob opacity-30" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-br from-cyan-400 to-blue-400 blob opacity-30" />
          
          <div className="relative z-10">
            <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center shadow-lg">
              <Mail className="w-8 h-8 text-white" />
            </div>
            
            <h3 className="font-display text-2xl md:text-3xl font-bold mb-3">
              Get Early Access Updates
            </h3>
            <p className="text-muted-foreground mb-2">
              Join the waitlist for framework guides, case studies, and early access to the Starter Kit.
            </p>
            <p className="text-sm text-muted-foreground/70 mb-8">
              Educational content every 2 weeks. Unsubscribe anytime.
            </p>

            {status === 'success' ? (
              <div className="flex items-center justify-center gap-2 text-green-600 bg-green-50 rounded-full py-4 px-6">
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
                  className="flex-1 px-5 py-3 rounded-full border border-border bg-white/80 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  data-testid="input-newsletter-email"
                  required
                  disabled={status === 'loading'}
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="px-6 py-3 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
                  data-testid="button-newsletter-submit"
                >
                  {status === 'loading' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      Join Waitlist
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {status === 'error' && (
              <p className="mt-4 text-red-600 text-sm">{message}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
