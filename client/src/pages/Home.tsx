import { useState } from 'react';
import { Link } from 'wouter';
import { ArrowRight, Zap, Target, AlertTriangle, Eye, GitBranch, BarChart3, Layers, CheckCircle, Send, Loader2 } from 'lucide-react';
import { usePageTracking, trackCtaClick, trackFormSuccess, trackFormError } from '@/lib/analytics';
import { usePageContent } from '@/hooks/use-page-content';
import { submitContactForm } from '@/lib/api';
import Newsletter from '@/components/Newsletter';
import WaitlistBanner from '@/components/WaitlistBanner';

interface HomeContent {
  title: string;
  subtitle: string;
  description: string;
  badges: string[];
  ctas: string[];
  sections: Array<{
    name: string;
    heading?: string;
    cards?: Array<{ title: string; description: string }>;
  }>;
}

interface AboutContent {
  title: string;
  subtitle: string;
  description: string;
  coreInsight: string;
  principles: Array<{ title: string; description: string }>;
  values: string[];
  ctas: string[];
  replitMention: string;
}

const badgeVisuals = [
  { icon: Zap, color: 'from-purple-500 to-violet-600' },
  { icon: Target, color: 'from-pink-500 to-rose-600' },
  { icon: AlertTriangle, color: 'from-orange-500 to-amber-600' },
  { icon: Eye, color: 'from-cyan-500 to-teal-600' },
  { icon: GitBranch, color: 'from-green-500 to-emerald-600' },
];

const cardEmojis = ['📋', '📊', '🔄'];

const principleVisuals = [
  { icon: Target, emoji: '🎯', color: 'from-purple-500 to-violet-600' },
  { icon: BarChart3, emoji: '📊', color: 'from-pink-500 to-rose-600' },
  { icon: GitBranch, emoji: '📋', color: 'from-orange-500 to-amber-600' },
  { icon: Layers, emoji: '🔄', color: 'from-cyan-500 to-teal-600' },
];

export default function Home() {
  usePageTracking('home');
  const { data: homeContent, isLoading: homeLoading } = usePageContent<HomeContent>('home');
  const { data: aboutContent, isLoading: aboutLoading } = usePageContent<AboutContent>('about');

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [formData, setFormData] = useState({ name: '', email: '' });

  const handleCtaClick = (ctaName: string) => {
    trackCtaClick(ctaName, 'home-hero');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    trackCtaClick('contact_form_submit', 'home-contact');

    try {
      const result = await submitContactForm({ email: formData.email, name: formData.name });
      if (result.success) {
        setStatus('success');
        trackFormSuccess('contact_form', 'home-contact');
      } else {
        setStatus('error');
        trackFormError('contact_form', result.message);
      }
    } catch (error) {
      setStatus('error');
      trackFormError('contact_form', 'network_error');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (homeLoading || aboutLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const badges = (homeContent?.badges || []).map((label, i) => ({
    ...badgeVisuals[i],
    label,
  }));

  const previewCards = homeContent?.sections?.[1]?.cards || [];

  const principles = (aboutContent?.principles || []).map((p, i) => ({
    ...principleVisuals[i],
    title: p.title,
    description: p.description,
  }));

  const values = aboutContent?.values || [];

  return (
    <div className="min-h-screen pt-16">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-400 blob animate-float opacity-30" />
        <div className="absolute top-40 right-20 w-96 h-96 bg-pink-400 blob animate-float-delayed opacity-25" />
        <div className="absolute bottom-40 left-1/4 w-64 h-64 bg-cyan-400 blob animate-float opacity-20" />
        <div className="absolute bottom-20 right-1/3 w-48 h-48 bg-orange-400 blob animate-float-delayed opacity-25" />

        <div className="confetti-dot bg-purple-500" style={{ top: '15%', left: '20%', animationDelay: '0s' }} />
        <div className="confetti-dot bg-pink-500" style={{ top: '25%', left: '80%', animationDelay: '0.5s' }} />
        <div className="confetti-dot bg-orange-500" style={{ top: '60%', left: '10%', animationDelay: '1s' }} />
        <div className="confetti-dot bg-cyan-500" style={{ top: '70%', left: '90%', animationDelay: '1.5s' }} />
        <div className="confetti-dot bg-green-500" style={{ top: '40%', left: '50%', animationDelay: '2s' }} />
      </div>

      <section className="relative py-12 md:py-24 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <WaitlistBanner source="home-hero" />

          <h1 className="font-display text-3xl sm:text-5xl md:text-7xl font-bold mb-6 leading-tight mt-8" data-testid="heading-hero">
            <span className="gradient-text">{homeContent?.title || ''}</span>
            <br />
            <span className="text-foreground">{homeContent?.subtitle || ''}</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10" data-testid="text-hero-description">
            {homeContent?.description || ''}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-10 sm:mb-12">
            {badges.map((badge) => (
              <div
                key={badge.label}
                className="group flex items-center gap-2 px-4 py-2 rounded-full glass-card hover:scale-105 transition-all duration-200 cursor-default"
                data-testid={`badge-${badge.label.toLowerCase()}`}
              >
                <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${badge.color} flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow`}>
                  <badge.icon className="w-4 h-4 text-white" />
                </div>
                <span className="font-medium text-sm">{badge.label}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/framework"
              onClick={() => handleCtaClick('learn_framework')}
              className="group px-8 py-4 rounded-full bg-white border-2 border-border hover:border-primary/30 font-semibold shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2"
              data-testid="button-learn-framework"
            >
              Learn the Framework
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#contact"
              onClick={() => handleCtaClick('get_early_access')}
              className="group px-8 py-4 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 flex items-center gap-2"
              data-testid="button-get-early-access"
            >
              Get Early Access
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>
      </section>

      <section className="py-16 px-4" data-testid="section-preview">
        <div className="max-w-6xl mx-auto">
          <div className="glass-card rounded-3xl p-8 md:p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-orange-500/5" />
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              {previewCards.map((card, i) => (
                <div key={i} className="text-center p-6">
                  <div className="text-5xl mb-4">{cardEmojis[i] || ''}</div>
                  <h3 className="font-display text-xl font-bold mb-2">{card.title}</h3>
                  <p className="text-muted-foreground text-sm">{card.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4" data-testid="section-about">
        <div className="max-w-5xl mx-auto">
          <div className="glass-card rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 mb-8 sm:mb-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-pink-500/5" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center shadow-lg">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <h2 className="font-display text-2xl md:text-3xl font-bold">The Core Insight</h2>
              </div>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                {aboutContent?.coreInsight || ''}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-8 sm:mb-12">
            {principles.map((principle, index) => (
              <div
                key={principle.title || index}
                className="group glass-card rounded-2xl p-5 sm:p-6 hover:scale-[1.02] transition-all duration-300"
                data-testid={`card-principle-${index + 1}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${principle.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform flex-shrink-0`}>
                    <span className="text-2xl">{principle.emoji}</span>
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold mb-2">{principle.title}</h3>
                    <p className="text-muted-foreground">{principle.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="glass-card rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-transparent to-blue-500/5" />
            <div className="relative z-10">
              <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold mb-4 sm:mb-6 text-center">What We Believe</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
                {values.map((value) => (
                  <div key={value} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4" id="contact" data-testid="section-contact">
        <div className="max-w-2xl mx-auto">
          <div className="glass-card rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-pink-500/5" />
            <div className="relative z-10">
              <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold mb-3 text-center">Get Early Access</h2>
              <p className="text-muted-foreground text-center mb-8">
                Join the waitlist and be the first to experience the framework.
              </p>

              {status === 'success' ? (
                <div className="text-center py-8">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle className="w-10 h-10 text-green-600" />
                  </div>
                  <h3 className="font-display text-2xl font-bold mb-3" data-testid="text-contact-success">You're on the List!</h3>
                  <p className="text-muted-foreground">
                    We'll reach out with early access details soon.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium mb-2">
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-white/80 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      placeholder="Jane Smith"
                      data-testid="input-name"
                      disabled={status === 'loading'}
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-border bg-white/80 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      placeholder="jane@company.com"
                      data-testid="input-email"
                      disabled={status === 'loading'}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="w-full px-8 py-4 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
                    data-testid="button-submit-contact"
                  >
                    {status === 'loading' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        Get Early Access
                        <Send className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  {status === 'error' && (
                    <p className="text-red-600 text-sm text-center">Something went wrong. Please try again.</p>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <Newsletter source="home-footer" />
    </div>
  );
}
