import { useRoute } from "wouter";
import { Link } from "wouter";
import { useState, useRef, useEffect, useCallback } from "react";
import { useGetRegistryForManagement, useUpdateRegistry, getGetRegistryForManagementQueryKey } from "@workspace/api-client-react";
import { useLocalRegistries, formatNaira } from "@/hooks/use-local-registries";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { InvestmentType } from "@workspace/api-client-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ExternalLink, Copy, AlertTriangle, Loader2, Save } from "lucide-react";
import { format } from "date-fns";

const INVESTMENT_LABELS: Record<InvestmentType, string> = {
  [InvestmentType.stocks_etfs]: "Stocks & ETFs",
  [InvestmentType.high_yield_savings]: "High-Yield Savings",
  [InvestmentType.business_capital]: "Business Capital",
  [InvestmentType.crypto]: "Crypto",
};

export default function RegistryManage() {
  const [, params] = useRoute("/r/:slug/manage");
  const slug = params?.slug;
  const { getEditToken, addRegistry, registries } = useLocalRegistries();

  // 1. Try to get token from local storage
  const [tokenInput, setTokenInput] = useState("");
  const [submittedToken, setSubmittedToken] = useState<string | null>(null);
  const localToken = slug ? getEditToken(slug) : null;
  const activeToken = localToken || submittedToken;

  if (!slug) return <div>Invalid Registry URL</div>;

  const handleSubmitToken = () => {
    const trimmed = tokenInput.trim();
    if (!trimmed) return;
    // Remember it locally so future visits on this device skip the prompt.
    addRegistry({
      id: slug,
      slug,
      title: registries.find((r) => r.slug === slug)?.title ?? slug,
      editToken: trimmed,
      createdAt: new Date().toISOString(),
    });
    setSubmittedToken(trimmed);
  };

  // Wait for user to submit a token if not already saved on this device
  if (!activeToken) {
    return (
      <div className="container max-w-md mx-auto px-4 py-24">
        <Card>
          <CardHeader>
            <CardTitle>Management Access Required</CardTitle>
            <CardDescription>
              We don't have the edit token for this registry saved on this device. Please enter it below.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Edit Token</Label>
              <Input
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSubmitToken();
                }}
                placeholder="Paste token here..."
                type="password"
              />
            </div>
            <Button onClick={handleSubmitToken} disabled={!tokenInput.trim()} className="w-full">
              Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <ManageDashboard slug={slug} editToken={activeToken} />;
}

function ManageDashboard({ slug, editToken }: { slug: string, editToken: string }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Headers needed for both GET and PATCH
  const headers = { 'X-Edit-Token': editToken };

  const { data: registry, isLoading, error } = useGetRegistryForManagement(
    slug, 
    { request: { headers } }
  );

  const updateRegistry = useUpdateRegistry({ request: { headers } });
  const mutateFnRef = useRef(updateRegistry.mutate);
  mutateFnRef.current = updateRegistry.mutate;

  // Local state for editing
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [goalAmount, setGoalAmount] = useState<number>(0);
  const [investmentType, setInvestmentType] = useState<InvestmentType>(InvestmentType.stocks_etfs);
  const [hasChanges, setHasChanges] = useState(false);

  // Initialize local state when data arrives
  const initializedForId = useRef<string | null>(null);
  useEffect(() => {
    if (registry && initializedForId.current !== registry.id) {
      initializedForId.current = registry.id;
      setTitle(registry.title);
      setDescription(registry.description);
      setGoalAmount(registry.goalAmount);
      setInvestmentType(registry.investmentType);
    }
  }, [registry]);

  // Check for changes
  useEffect(() => {
    if (!registry) return;
    const changed = 
      title !== registry.title || 
      description !== registry.description || 
      goalAmount !== registry.goalAmount || 
      investmentType !== registry.investmentType;
    setHasChanges(changed);
  }, [title, description, goalAmount, investmentType, registry]);

  const handleSave = () => {
    mutateFnRef.current(
      {
        slug,
        data: {
          title,
          description,
          goalAmount,
          investmentType
        }
      },
      {
        onSuccess: (updatedData) => {
          toast({ title: "Changes saved successfully!" });
          setHasChanges(false);
          queryClient.invalidateQueries({ queryKey: getGetRegistryForManagementQueryKey(slug) });
        },
        onError: (err: any) => {
          toast({ title: "Failed to save", description: err.error, variant: "destructive" });
        }
      }
    );
  };

  const copyLink = () => {
    const url = `${window.location.origin}/r/${slug}`;
    navigator.clipboard.writeText(url);
    toast({ title: "Link copied to clipboard!" });
  };

  if (isLoading) {
    return (
      <div className="container max-w-5xl mx-auto px-4 py-12">
        <Skeleton className="h-10 w-64 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <Skeleton className="h-96 w-full" />
          </div>
          <div><Skeleton className="h-64 w-full" /></div>
        </div>
      </div>
    );
  }

  if (error || !registry) {
    return (
      <div className="container max-w-md mx-auto px-4 py-24 text-center">
        <AlertTriangle className="w-12 h-12 text-destructive mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
        <p className="text-muted-foreground mb-6">The edit token provided is invalid or the registry does not exist.</p>
        <Button asChild><Link href="/">Go Home</Link></Button>
      </div>
    );
  }

  const publicUrl = `${window.location.origin}/r/${slug}`;

  return (
    <div className="container max-w-6xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold mb-2">Creator Dashboard</h1>
          <p className="text-muted-foreground">Manage your registry and track your investments.</p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={copyLink} className="bg-background">
            <Copy className="w-4 h-4 mr-2" /> Copy Public Link
          </Button>
          <Button asChild variant="secondary">
            <Link href={`/r/${slug}`}>
              <ExternalLink className="w-4 h-4 mr-2" /> View Live Page
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Stats & Contributions */}
        <div className="lg:col-span-2 space-y-8">
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="bg-primary text-primary-foreground border-transparent">
              <CardContent className="p-6">
                <div className="text-sm font-semibold opacity-80 mb-1">Total Pooled</div>
                <div className="text-3xl font-display font-bold">{formatNaira(registry.currentAmount)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-sm font-semibold text-muted-foreground mb-1">Total Goal</div>
                <div className="text-3xl font-display font-bold text-foreground">{formatNaira(registry.goalAmount)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-sm font-semibold text-muted-foreground mb-1">Contributors</div>
                <div className="text-3xl font-display font-bold text-foreground">{registry.contributorCount}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Contributions</CardTitle>
              <CardDescription>A chronological list of all gifts received.</CardDescription>
            </CardHeader>
            <CardContent>
              {registry.contributions && registry.contributions.length > 0 ? (
                <div className="divide-y divide-border border rounded-xl overflow-hidden">
                  {registry.contributions.map((c) => (
                    <div key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-background">
                      <div>
                        <div className="font-bold text-lg">{c.contributorName || "Anonymous"}</div>
                        {c.message && <div className="text-muted-foreground text-sm italic mt-1">"{c.message}"</div>}
                        <div className="text-xs text-muted-foreground/60 mt-2">
                          {format(new Date(c.createdAt), "MMM d, yyyy 'at' h:mm a")}
                        </div>
                      </div>
                      <div className="text-xl font-bold text-primary whitespace-nowrap">
                        +{formatNaira(c.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 border border-dashed rounded-xl text-muted-foreground">
                  No contributions yet. Share your link to get started!
                </div>
              )}
            </CardContent>
          </Card>

        </div>

        {/* Right Column: Settings */}
        <div className="space-y-6">
          <Card className="sticky top-24">
            <CardHeader className="bg-muted/50 border-b pb-4 mb-4">
              <div className="flex items-center justify-between">
                <CardTitle>Settings</CardTitle>
                {hasChanges && (
                  <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-500/50">Unsaved Changes</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              
              <div className="space-y-2">
                <Label>Registry Title</Label>
                <Input value={title} onChange={e => setTitle(e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea 
                  value={description} 
                  onChange={e => setDescription(e.target.value)}
                  className="min-h-[150px]"
                />
              </div>

              <div className="space-y-2">
                <Label>Goal Amount (₦)</Label>
                <Input 
                  type="number" 
                  value={goalAmount} 
                  onChange={e => setGoalAmount(Number(e.target.value))} 
                />
              </div>

              <div className="space-y-2">
                <Label>Investment Vehicle</Label>
                <Select value={investmentType} onValueChange={(v: InvestmentType) => setInvestmentType(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(INVESTMENT_LABELS).map(([val, label]) => (
                      <SelectItem key={val} value={val}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleSave} 
                disabled={!hasChanges || updateRegistry.isPending} 
                className="w-full"
              >
                {updateRegistry.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                Save Changes
              </Button>

            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
