import { Link } from 'wouter';
import { ClipboardList, FileText, Headphones, TrendingUp, Code, Shield, ArrowRight, Briefcase } from 'lucide-react';
import { usePageTracking, trackCtaClick } from '@/lib/analytics';
import { usePageContent } from '@/hooks/use-page-content';
import Newsletter from '@/components/Newsletter';
import StarterKitCta from '@/components/StarterKitCta';

interface UseCasesContent {
  title: string;
  subtitle: string;
  description: string;
  useCases: Array<{
    title: string;
    description: string;
    benefits: string[];
  }>;
  ctas: string[];
}

const useCaseVisuals = [
  { icon: ClipboardList, color: 'from-blue-500 to-indigo-600', emoji: '📋' },
  { icon: FileText, color: 'from-purple-500 to-violet-600', emoji: '📝' },
  { icon: Headphones, color: 'from-pink-500 to-rose-600', emoji: '🎧' },
  { icon: TrendingUp, color: 'from-orange-500 to-amber-600', emoji: '📈' },
  { icon: Code, color: 'from-green-500 to-emerald-600', emoji: '⚙️' },
  { icon: Shield, color: 'from-cyan-500 to-teal-600', emoji: '🛡️' },
];

export default function UseCases() {
  usePageTracking('use-cases');
  const { data: content, isLoading } = usePageContent<UseCasesContent>('use-cases');

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const useCases = (content?.useCases || []).map((uc, i) => ({
    ...useCaseVisuals[i],
    title: uc.title,
    description: uc.description,
    benefits: uc.benefits,
  }));

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-400 blob animate-float opacity-20" />
        <div className="absolute bottom-40 right-20 w-80 h-80 bg-purple-400 blob animate-float-delayed opacity-20" />
      </div>

      <div className="max-w-6xl mx-auto relative">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-100 text-cyan-700 text-sm font-medium mb-6">
            <Briefcase className="w-4 h-4" />
            {content?.subtitle || ''}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-6xl font-bold mb-6" data-testid="heading-use-cases">
            {content?.title || ''}
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {content?.description || ''}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-12 sm:mb-16">
          {useCases.map((useCase, index) => (
            <div
              key={useCase.title || index}
              className="group glass-card rounded-2xl p-5 sm:p-6 hover:scale-[1.02] transition-all duration-300 flex flex-col"
              data-testid={`card-use-case-${index + 1}`}
            >
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${useCase.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform mb-4`}>
                <span className="text-2xl">{useCase.emoji}</span>
              </div>
              
              <h3 className="font-display text-xl font-bold mb-3">{useCase.title}</h3>
              <p className="text-muted-foreground text-sm mb-4 flex-1">{useCase.description}</p>
              
              <div className="space-y-2">
                {(useCase.benefits || []).map((benefit) => (
                  <div key={benefit} className="flex items-center gap-2 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500" />
                    <span className="text-muted-foreground">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <StarterKitCta source="use-cases-page" />
      </div>

      <Newsletter source="use-cases-page-footer" />
    </div>
  );
}
