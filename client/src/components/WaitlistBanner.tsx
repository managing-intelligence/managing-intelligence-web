import { useState } from 'react';
import { Sparkles, ArrowRight, CheckCircle, Loader2 } from 'lucide-react';
import { joinWaitlist } from '@/lib/api';
import { trackFormSuccess, trackFormError, trackCtaClick } from '@/lib/analytics';

interface WaitlistBannerProps {
  source?: string;
}

export default function WaitlistBanner({ source = 'hero-banner' }: WaitlistBannerProps) {
  const [email, setEmail] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    trackCtaClick('waitlist_join', source);

    try {
      const result = await joinWaitlist(email, source);
      if (result.success) {
        setStatus('success');
        trackFormSuccess('waitlist', source);
      } else {
        setStatus('error');
        trackFormError('waitlist', result.message);
      }
    } catch (error) {
      setStatus('error');
      trackFormError('waitlist', 'network_error');
    }
  };

  if (status === 'success') {
    return (
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 text-green-700 text-sm font-medium" data-testid="waitlist-success">
        <CheckCircle className="w-4 h-4" />
        You're on the waitlist!
      </div>
    );
  }

  if (showForm) {
    return (
      <form onSubmit={handleSubmit} className="inline-flex items-center gap-2" data-testid="waitlist-form">
        <input
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="px-4 py-2 rounded-full border border-purple-200 bg-white/90 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all"
          required
          disabled={status === 'loading'}
          autoFocus
          data-testid="input-waitlist-email"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="px-4 py-2 rounded-full bg-purple-600 text-white text-sm font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 flex items-center gap-1"
          data-testid="button-waitlist-submit"
        >
          {status === 'loading' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              Join
              <ArrowRight className="w-3 h-3" />
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => setShowForm(false)}
          className="text-purple-500 text-sm hover:text-purple-700"
        >
          ×
        </button>
      </form>
    );
  }

  return (
    <button
      onClick={() => setShowForm(true)}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 text-sm font-medium animate-pulse-slow hover:from-purple-200 hover:to-pink-200 transition-colors cursor-pointer"
      data-testid="banner-coming-soon"
    >
      <Sparkles className="w-4 h-4" />
      Coming Soon: Full Agent Operations System — Join Waitlist
      <Sparkles className="w-4 h-4" />
    </button>
  );
}
