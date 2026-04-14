import { Link } from 'wouter';
import { Sparkles, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-border bg-white/50 py-12 px-4" data-testid="footer-main">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold gradient-text">Managing-Intelligence</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors" data-testid="link-footer-home">Home</Link>
            <Link href="/problem" className="hover:text-foreground transition-colors" data-testid="link-footer-problem">Problem</Link>
            <Link href="/framework" className="hover:text-foreground transition-colors" data-testid="link-footer-framework">Framework</Link>
            <Link href="/use-cases" className="hover:text-foreground transition-colors" data-testid="link-footer-use-cases">Use Cases</Link>
            <Link href="/learn" className="hover:text-foreground transition-colors" data-testid="link-footer-learn">Learn</Link>
          </div>

          <div className="text-sm text-muted-foreground flex items-center gap-1">
            Built with <Heart className="w-4 h-4 text-pink-500 fill-pink-500" /> on
            <a href="https://replit.com" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
              Replit
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
