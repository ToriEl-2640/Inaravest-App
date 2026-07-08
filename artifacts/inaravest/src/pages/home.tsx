import { Link } from "wouter";
import { useGetPlatformStats } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles, ArrowRight, Gift, TrendingUp, ShieldCheck } from "lucide-react";
import { formatNaira } from "@/hooks/use-local-registries";

export default function Home() {
  const { data: stats, isLoading } = useGetPlatformStats();

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden">
        <div className="absolute inset-0 pattern-bg opacity-30"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-semibold text-sm mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <Sparkles className="w-4 h-4 mr-2" />
              The future of gifting is investment
            </div>
            
            <h1 className="text-5xl md:text-7xl font-display font-bold leading-[1.1] mb-8 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-150">
              Turn celebratory gifts into <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">generational wealth</span>.
            </h1>
            
            <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300">
              Whether it's a wedding, graduation, or a business launch, skip the blenders and cash envelopes. Let your guests fund your stocks, business capital, or high-yield savings.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-500">
              <Button asChild size="lg" className="w-full sm:w-auto text-lg px-8">
                <Link href="/create">
                  Start Your Registry <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto text-lg px-8">
                <Link href="/my-registries">
                  Manage Registries
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-card/40 border-y border-border/40">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-bold">Join the Movement</h2>
            <p className="text-muted-foreground mt-4">Real wealth being built, one celebration at a time.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <StatCard 
              label="Total Wealth Pooled" 
              value={stats ? formatNaira(stats.totalAmountPooled) : null} 
              isLoading={isLoading} 
              delay="delay-100"
            />
            <StatCard 
              label="Registries Created" 
              value={stats?.totalRegistries.toLocaleString()} 
              isLoading={isLoading} 
              delay="delay-200"
            />
            <StatCard 
              label="First-Time Investors" 
              value={stats?.totalContributors.toLocaleString()} 
              isLoading={isLoading} 
              delay="delay-300"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-display font-bold mb-4">How it works</h2>
            <p className="text-xl text-muted-foreground">Zero financial literacy required from your guests.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Gift className="w-8 h-8 text-primary" />}
              title="1. Create a Registry"
              description="Choose your occasion and investment goal—stocks, business capital, or high-yield savings."
            />
            <FeatureCard 
              icon={<TrendingUp className="w-8 h-8 text-primary" />}
              title="2. Share the Link"
              description="Friends and family simply tap your link, choose an amount in Naira, and leave a heartfelt note."
            />
            <FeatureCard 
              icon={<ShieldCheck className="w-8 h-8 text-primary" />}
              title="3. Build Wealth"
              description="The pooled cash goes directly into your chosen investment vehicle, building your actual future."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value, isLoading, delay }: { label: string, value: string | null | undefined, isLoading: boolean, delay: string }) {
  return (
    <Card className={`bg-background/50 backdrop-blur border-primary/20 animate-in fade-in slide-in-from-bottom-8 duration-700 ${delay}`}>
      <CardContent className="p-8 text-center">
        {isLoading ? (
          <Skeleton className="h-12 w-32 mx-auto mb-2 bg-primary/20" />
        ) : (
          <div className="text-4xl font-display font-bold text-foreground mb-2">{value || "0"}</div>
        )}
        <div className="text-sm font-semibold text-primary uppercase tracking-wider">{label}</div>
      </CardContent>
    </Card>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-8 rounded-2xl bg-card border border-border/50 hover:border-primary/50 transition-colors">
      <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-2xl font-display font-bold mb-4">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );
}
