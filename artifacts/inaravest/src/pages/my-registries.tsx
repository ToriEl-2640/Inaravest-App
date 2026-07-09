import { useListMyRegistries } from "@workspace/api-client-react";
import { formatNaira } from "@/lib/format-naira";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Settings, ExternalLink, TrendingUp, AlertTriangle } from "lucide-react";
import { format } from "date-fns";

export default function MyRegistries() {
  const { data: registries, isLoading, error } = useListMyRegistries();

  return (
    <div className="container max-w-4xl mx-auto px-4 py-12">
      <div className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-display font-bold mb-2">My Registries</h1>
          <p className="text-lg text-muted-foreground">Manage your active investment funds.</p>
        </div>
        <Button asChild>
          <Link href="/create">Create New</Link>
        </Button>
      </div>

      {isLoading && (
        <div className="grid gap-6">
          {[1, 2].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-8 w-64 mb-3" />
                <Skeleton className="h-4 w-40 mb-4" />
                <div className="flex gap-3">
                  <Skeleton className="h-9 w-32" />
                  <Skeleton className="h-9 w-24" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {error && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="p-8 text-center flex flex-col items-center">
            <AlertTriangle className="w-10 h-10 text-destructive mb-4" />
            <h3 className="text-lg font-bold mb-2">Failed to load registries</h3>
            <p className="text-muted-foreground text-sm">
              Please refresh the page. If the problem persists, sign out and sign back in.
            </p>
          </CardContent>
        </Card>
      )}

      {!isLoading && !error && registries?.length === 0 && (
        <Card className="border-dashed bg-transparent border-2">
          <CardContent className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
              <Settings className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">No registries yet</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Create your first investment registry and start collecting meaningful gifts for your
              milestone.
            </p>
            <Button asChild size="lg">
              <Link href="/create">Create a Registry</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {!isLoading && !error && registries && registries.length > 0 && (
        <div className="grid gap-6">
          {registries.map((reg) => {
            const progressPct = Math.min(
              100,
              Math.round((reg.currentAmount / reg.goalAmount) * 100)
            );
            return (
              <Card key={reg.id} className="hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-2xl font-display font-bold mb-1 truncate">
                        {reg.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Created {format(new Date(reg.createdAt), "MMM d, yyyy")}
                      </p>

                      {/* Progress bar */}
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <TrendingUp className="w-3.5 h-3.5" />
                          {formatNaira(reg.currentAmount)} raised
                        </span>
                        <span className="font-semibold text-primary">{progressPct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-secondary overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Goal: {formatNaira(reg.goalAmount)} · {reg.contributorCount} contributor
                        {reg.contributorCount !== 1 ? "s" : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <Button asChild variant="outline">
                        <Link href={`/r/${reg.slug}`}>
                          <ExternalLink className="w-4 h-4 mr-2" /> View
                        </Link>
                      </Button>
                      <Button asChild>
                        <Link href={`/r/${reg.slug}/manage`}>
                          Manage <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
