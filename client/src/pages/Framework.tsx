import { Link } from 'wouter';
import { BookOpen, FileCode, Shield, BarChart3, TrendingUp, ArrowRight, ArrowDown, Layers, Package, Play, GitBranch, Repeat } from 'lucide-react';
import { usePageTracking, trackCtaClick } from '@/lib/analytics';
import { usePageContent } from '@/hooks/use-page-content';
import Newsletter from '@/components/Newsletter';

interface OperatingModelContent {
  title: string;
  subtitle: string;
  description: string;
  layers: Array<{
    title: string;
    subtitle: string;
    description: string;
    items: string[];
  }>;
  ctas: string[];
}

interface HowItWorksContent {
  title: string;
  subtitle: string;
  description: string;
  steps: Array<{
    number: number;
    title: string;
    subtitle: string;
    description: string;
    details: string[];
  }>;
  ctas: string[];
}

const layerVisuals = [
  { icon: BookOpen, color: 'from-blue-500 to-indigo-600', emoji: '📚' },
  { icon: FileCode, color: 'from-purple-500 to-violet-600', emoji: '⚙️' },
  { icon: Shield, color: 'from-pink-500 to-rose-600', emoji: '🛡️' },
  { icon: BarChart3, color: 'from-orange-500 to-amber-600', emoji: '📊' },
  { icon: TrendingUp, color: 'from-green-500 to-emerald-600', emoji: '📈' },
];

const stepVisuals = [
  { icon: FileCode, color: 'from-purple-500 to-violet-600', emoji: '📋' },
  { icon: Package, color: 'from-blue-500 to-indigo-600', emoji: '📦' },
  { icon: Play, color: 'from-pink-500 to-rose-600', emoji: '▶️' },
  { icon: BarChart3, color: 'from-orange-500 to-amber-600', emoji: '📊' },
  { icon: GitBranch, color: 'from-green-500 to-emerald-600', emoji: '🔄' },
];

export default function Framework() {
  usePageTracking('framework');
  const { data: omContent, isLoading: omLoading } = usePageContent<OperatingModelContent>('operating-model');
  const { data: hiwContent, isLoading: hiwLoading } = usePageContent<HowItWorksContent>('how-it-works');

  if (omLoading || hiwLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const layers = (omContent?.layers || []).map((layer, i) => ({
    ...layerVisuals[i],
    title: layer.title,
    subtitle: layer.subtitle,
    description: layer.description,
    items: layer.items,
  }));

  const steps = (hiwContent?.steps || []).map((step, i) => ({
    ...stepVisuals[i],
    number: step.number,
    title: step.title,
    subtitle: step.subtitle,
    description: step.description,
    details: step.details,
  }));

  return (
    <div className="min-h-screen pt-24 pb-16 px-4" data-testid="page-framework">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400 blob animate-float opacity-20" />
        <div className="absolute bottom-40 right-20 w-80 h-80 bg-green-400 blob animate-float-delayed opacity-20" />
        <div className="absolute top-[60%] right-10 w-72 h-72 bg-purple-400 blob animate-float opacity-20" />
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-pink-400 blob animate-float-delayed opacity-20" />
      </div>

      <div className="max-w-5xl mx-auto relative">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 text-purple-700 text-sm font-medium mb-6">
            <Layers className="w-4 h-4" />
            {omContent?.subtitle || 'Operating Model + Continuous Loop'}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-6xl font-bold mb-6" data-testid="heading-framework">
            The Framework
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {omContent?.description || 'A 5-layer operating model and continuous improvement loop for building reliable AI agents.'}
          </p>
        </div>

        <div className="space-y-4 mb-16">
          {layers.map((layer, index) => (
            <div key={layer.title || index}>
              <div
                className="group glass-card rounded-2xl p-6 md:p-8 hover:scale-[1.01] transition-all duration-300"
                data-testid={`card-layer-${index + 1}`}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${layer.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform flex-shrink-0`}>
                    <span className="text-3xl">{layer.emoji}</span>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Layer {index + 1}</span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs font-medium text-primary">{layer.subtitle}</span>
                    </div>
                    <h3 className="font-display text-2xl font-bold mb-2">{layer.title}</h3>
                    <p className="text-muted-foreground mb-4">{layer.description}</p>

                    <div className="flex flex-wrap gap-2">
                      {(layer.items || []).map((item) => (
                        <span
                          key={item}
                          className="px-3 py-1 rounded-full bg-muted text-sm text-muted-foreground"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {index < layers.length - 1 && (
                <div className="flex justify-center py-2">
                  <ArrowDown className="w-6 h-6 text-muted-foreground/50" />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="relative mb-16">
          <div className="flex items-center gap-4 mb-2">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-purple-300 to-transparent" />
          </div>
          <div className="text-center py-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 text-green-700 text-sm font-medium mb-4">
              <Repeat className="w-4 h-4" />
              {hiwContent?.subtitle || 'Continuous Improvement'}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-3" data-testid="heading-putting-into-practice">
              Putting It Into Practice
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {hiwContent?.description || 'See how the 5-step continuous improvement loop brings the operating model to life.'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-pink-300 to-transparent" />
          </div>
        </div>

        <div className="relative mb-16">
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-500 via-pink-500 to-green-500 -translate-x-1/2" />

          <div className="space-y-6 md:space-y-0">
            {steps.map((step, index) => (
              <div
                key={step.title || index}
                className={`md:flex items-center gap-8 ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}
                data-testid={`card-step-${step.number}`}
              >
                <div className={`flex-1 ${index % 2 === 0 ? 'md:text-right' : 'md:text-left'}`}>
                  <div className={`glass-card rounded-2xl p-6 md:p-8 mb-4 md:mb-0 hover:scale-[1.02] transition-all duration-300 ${index % 2 === 0 ? 'md:mr-8' : 'md:ml-8'}`}>
                    <div className={`flex items-center gap-3 mb-4 ${index % 2 === 0 ? 'md:justify-end' : ''}`}>
                      <span className={`md:hidden inline-flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br ${step.color} text-white text-xs font-bold shadow-md flex-shrink-0`}>{step.number}</span>
                      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Step {step.number}</span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs font-medium text-primary">{step.subtitle}</span>
                    </div>

                    <div className={`flex items-center gap-4 mb-4 ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
                      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg flex-shrink-0`}>
                        <span className="text-2xl">{step.emoji}</span>
                      </div>
                      <h3 className="font-display text-2xl font-bold">{step.title}</h3>
                    </div>

                    <p className="text-muted-foreground mb-4">{step.description}</p>

                    <div className={`flex flex-wrap gap-2 ${index % 2 === 0 ? 'md:justify-end' : ''}`}>
                      {(step.details || []).map((detail) => (
                        <span
                          key={detail}
                          className="px-3 py-1 rounded-full bg-muted text-xs text-muted-foreground"
                        >
                          {detail}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="hidden md:flex w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 items-center justify-center shadow-xl z-10 flex-shrink-0">
                  <span className="text-white font-display text-xl font-bold">{step.number}</span>
                </div>

                <div className="flex-1 hidden md:block" />
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-3xl p-8 md:p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-orange-500/5" />
          <div className="relative z-10">
            <div className="text-5xl mb-6">🔁</div>
            <h2 className="font-display text-2xl md:text-3xl font-bold mb-4">
              Then Repeat
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Each cycle through the loop makes your agents more reliable. Lean/Six Sigma principles, applied to AI.
            </p>
            <Link
              href="/use-cases"
              onClick={() => trackCtaClick('see_use_cases', 'framework-page')}
              className="group inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
              data-testid="button-see-use-cases"
            >
              {hiwContent?.ctas?.[0] || 'See Use Cases'}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      <Newsletter source="framework-page-footer" />
    </div>
  );
}
