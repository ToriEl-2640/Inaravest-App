import { Link, useLocation } from "wouter";
import { Sparkles, Menu, X, LogOut, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { Show, useClerk, useUser } from "@clerk/react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export function Layout({ children }: { children: React.ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { signOut } = useClerk();
  const { user } = useUser();
  const [, setLocation] = useLocation();

  const handleSignOut = () => {
    signOut({ redirectUrl: basePath || "/" });
    setIsMenuOpen(false);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col relative">
      <div className="noise-overlay" />

      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-background/80 border-b border-border/40">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground transform group-hover:scale-105 transition-transform duration-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight text-foreground">
              Inara<span className="text-primary">Vest</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6 font-medium text-sm">
            <Show when="signed-in">
              <Link
                href="/my-registries"
                className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                My Registries
              </Link>
              <Link
                href="/create"
                className="bg-primary text-primary-foreground px-5 py-2 rounded-full font-bold hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 shadow-md"
              >
                New Registry
              </Link>
              {user && (
                <div className="flex items-center gap-3 pl-2 border-l border-border">
                  <span className="text-xs text-muted-foreground truncate max-w-[140px]">
                    {user.primaryEmailAddress?.emailAddress ?? user.fullName}
                  </span>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-1.5 text-muted-foreground hover:text-destructive transition-colors text-sm"
                    title="Sign out"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </Show>

            <Show when="signed-out">
              <Link
                href="/sign-in"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="bg-primary text-primary-foreground px-5 py-2 rounded-full font-bold hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 shadow-md"
              >
                Get Started
              </Link>
            </Show>
          </nav>

          {/* Mobile Toggle */}
          <button
            className="md:hidden p-2 text-foreground"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 w-full bg-background border-b border-border p-4 flex flex-col gap-3 shadow-xl z-50">
            <Show when="signed-in">
              <Link
                href="/my-registries"
                className="px-4 py-3 rounded-lg hover:bg-secondary text-foreground font-medium flex items-center gap-2"
                onClick={() => setIsMenuOpen(false)}
              >
                <LayoutDashboard className="w-4 h-4" /> My Registries
              </Link>
              <Link
                href="/create"
                className="px-4 py-3 rounded-lg bg-primary text-primary-foreground font-bold text-center"
                onClick={() => setIsMenuOpen(false)}
              >
                New Registry
              </Link>
              <button
                onClick={handleSignOut}
                className="px-4 py-3 rounded-lg hover:bg-secondary text-muted-foreground font-medium text-left flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </Show>

            <Show when="signed-out">
              <Link
                href="/sign-in"
                className="px-4 py-3 rounded-lg hover:bg-secondary text-foreground font-medium text-center"
                onClick={() => setIsMenuOpen(false)}
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="px-4 py-3 rounded-lg bg-primary text-primary-foreground font-bold text-center"
                onClick={() => setIsMenuOpen(false)}
              >
                Get Started
              </Link>
            </Show>
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col">{children}</main>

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
