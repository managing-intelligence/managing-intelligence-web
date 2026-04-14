import { Link } from 'wouter';
import { BookOpen, FileText, AlertTriangle, Target, Users, ArrowRight, GraduationCap } from 'lucide-react';
import { usePageTracking, trackCtaClick } from '@/lib/analytics';
import { usePageContent } from '@/hooks/use-page-content';
import Newsletter from '@/components/Newsletter';
import StarterKitCta from '@/components/StarterKitCta';

interface LearnContent {
  title: string;
  subtitle: string;
  description: string;
  lessons: Array<{
    title: string;
    description: string;
    readTime: string;
    keyPoints: string[];
  }>;
  ctas: string[];
}

const lessonVisuals = [
  { icon: FileText, color: 'from-blue-500 to-indigo-600', emoji: '📄' },
  { icon: AlertTriangle, color: 'from-orange-500 to-amber-600', emoji: '⚠️' },
  { icon: Target, color: 'from-purple-500 to-violet-600', emoji: '🎯' },
  { icon: Users, color: 'from-pink-500 to-rose-600', emoji: '👥' },
];

export default function Learn() {
  usePageTracking('learn');
  const { data: content, isLoading } = usePageContent<LearnContent>('learn');

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const lessons = (content?.lessons || []).map((lesson, i) => ({
    ...lessonVisuals[i],
    title: lesson.title,
    description: lesson.description,
    readTime: lesson.readTime,
    keyPoints: lesson.keyPoints,
  }));

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-40 right-10 w-72 h-72 bg-blue-400 blob animate-float opacity-20" />
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-orange-400 blob animate-float-delayed opacity-20" />
      </div>

      <div className="max-w-5xl mx-auto relative">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mb-6">
            <GraduationCap className="w-4 h-4" />
            {content?.subtitle || ''}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-6xl font-bold mb-6" data-testid="heading-learn">
            {content?.title || ''}
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {content?.description || ''}
          </p>
        </div>

        <div className="mb-12" data-testid="card-starter-kit-cta">
          <StarterKitCta source="learn-page-top" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-12 sm:mb-16">
          {lessons.map((lesson, index) => (
            <div
              key={lesson.title || index}
              className="group glass-card rounded-2xl p-5 sm:p-6 hover:scale-[1.02] transition-all duration-300"
              data-testid={`card-lesson-${index + 1}`}
            >
              <div className="flex items-start gap-4 mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${lesson.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform flex-shrink-0`}>
                  <span className="text-xl">{lesson.emoji}</span>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">{lesson.readTime}</span>
                  <h3 className="font-display text-xl font-bold">{lesson.title}</h3>
                </div>
              </div>
              
              <p className="text-muted-foreground text-sm mb-4">{lesson.description}</p>
              
              <div className="space-y-2 pt-4 border-t border-border">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Key Points</span>
                {(lesson.keyPoints || []).map((point) => (
                  <div key={point} className="flex items-start gap-2 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 mt-1.5 flex-shrink-0" />
                    <span className="text-muted-foreground">{point}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="glass-card rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-purple-500/5" />
          <div className="relative z-10">
            <div className="text-4xl sm:text-5xl mb-4 sm:mb-6">🚀</div>
            <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold mb-4">
              Ready to Apply What You've Learned?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              See real examples of these concepts in action with our use case library.
            </p>
            <Link
              href="/use-cases"
              onClick={() => trackCtaClick('view_use_cases', 'learn-page')}
              className="group inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
              data-testid="button-view-use-cases-learn"
            >
              {content?.ctas?.[0] || 'View Use Cases'}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      <Newsletter source="learn-page-footer" />
    </div>
  );
}
