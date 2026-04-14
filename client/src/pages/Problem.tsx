import { Link } from 'wouter';
import { FileX, Zap, HelpCircle, RefreshCcw, ArrowRight, AlertTriangle } from 'lucide-react';
import { usePageTracking, trackCtaClick } from '@/lib/analytics';
import { usePageContent } from '@/hooks/use-page-content';
import Newsletter from '@/components/Newsletter';

interface ProblemContent {
  title: string;
  subtitle: string;
  description: string;
  problems: Array<{ title: string; description: string }>;
  ctas: string[];
}

const problemVisuals = [
  { icon: FileX, color: 'from-red-500 to-rose-600', emoji: '📄' },
  { icon: Zap, color: 'from-orange-500 to-amber-600', emoji: '⚡' },
  { icon: HelpCircle, color: 'from-purple-500 to-violet-600', emoji: '❓' },
  { icon: RefreshCcw, color: 'from-cyan-500 to-teal-600', emoji: '🔄' },
];

export default function Problem() {
  usePageTracking('problem');
  const { data: content, isLoading } = usePageContent<ProblemContent>('problem');

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const problems = (content?.problems || []).map((p, i) => ({
    ...problemVisuals[i],
    title: p.title,
    description: p.description,
  }));

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-40 right-10 w-80 h-80 bg-red-400 blob animate-float opacity-20" />
        <div className="absolute bottom-40 left-20 w-64 h-64 bg-orange-400 blob animate-float-delayed opacity-20" />
      </div>

      <div className="max-w-5xl mx-auto relative">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-100 text-red-700 text-sm font-medium mb-6">
            <AlertTriangle className="w-4 h-4" />
            {content?.subtitle || ''}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-6xl font-bold mb-6" data-testid="heading-problem">
            {content?.title || ''}
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {content?.description || ''}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-12 sm:mb-16">
          {problems.map((problem, index) => (
            <div
              key={problem.title || index}
              className="group glass-card rounded-2xl p-5 sm:p-8 hover:scale-[1.02] transition-all duration-300"
              data-testid={`card-problem-${index + 1}`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${problem.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform flex-shrink-0`}>
                  <span className="text-2xl">{problem.emoji}</span>
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold mb-2">{problem.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{problem.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="glass-card rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-pink-500/5" />
          <div className="relative z-10">
            <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold mb-4">
              Sound Familiar?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              The good news: these aren't AI problems. They're operations problems. And we know how to solve those.
            </p>
            <Link
              href="/framework"
              onClick={() => trackCtaClick('see_solution', 'problem-page')}
              className="group inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
              data-testid="button-see-solution"
            >
              {content?.ctas?.[0] || 'See the Solution'}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      <Newsletter source="problem-page-footer" />
    </div>
  );
}
