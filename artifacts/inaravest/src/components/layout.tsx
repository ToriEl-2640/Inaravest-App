import { Link } from "wouter";
import { Sparkles, Menu, X } from "lucide-react";
import { useState } from "react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="min-h-[100dvh] flex flex-col relative">
      <div className="noise-overlay" />
      
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-background/80 border-b border-border/40">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground transform group-hover:scale-105 transition-transform duration-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight text-foreground">
              Inara<span className="text-primary">Vest</span>
            </span>
          </Link>
          
          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 font-medium text-sm">
            <Link href="/my-registries" className="text-muted-foreground hover:text-foreground transition-colors">
              My Registries
            </Link>
            <Link href="/create" className="bg-primary text-primary-foreground px-6 py-2.5 rounded-full font-bold hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(245,158,11,0.3)]">
              Start a Registry
            </Link>
          </nav>

          {/* Mobile Nav Toggle */}
          <button 
            className="md:hidden p-2 text-foreground"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Nav Menu */}
        {isMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 w-full bg-background border-b border-border p-4 flex flex-col gap-4 shadow-xl">
            <Link 
              href="/my-registries" 
              className="px-4 py-3 rounded-lg hover:bg-secondary text-foreground font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              My Registries
            </Link>
            <Link 
              href="/create" 
              className="px-4 py-3 rounded-lg bg-primary text-primary-foreground font-bold text-center"
              onClick={() => setIsMenuOpen(false)}
            >
              Start a Registry
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col">
        {children}
      </main>

      <footer className="border-t border-border/40 py-12 mt-auto bg-card/50">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="font-display font-bold text-xl">InaraVest</span>
          </div>
          <p className="text-muted-foreground text-sm font-medium">
            The future of gifting is investment.
          </p>
          <p className="text-muted-foreground/60 text-xs mt-4">
            &copy; {new Date().getFullYear()} InaraVest. Empowering Nigerian celebrations.
          </p>
        </div>
      </footer>
    </div>
  );
}
