import { useRoute } from "wouter";
import { Link } from "wouter";
import { 
  useGetRegistry, 
  getGetRegistryQueryKey,
  useListContributions, 
  useCreateContribution 
} from "@workspace/api-client-react";
import { formatNaira } from "@/hooks/use-local-registries";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Heart, TrendingUp, Users, Calendar, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const PRESET_AMOUNTS = [5000, 10000, 20000, 50000, 100000];

const giftSchema = z.object({
  amount: z.coerce.number().min(1000, "Minimum gift is ₦1,000"),
  contributorName: z.string().optional(),
  message: z.string().optional(),
});

type GiftForm = z.infer<typeof giftSchema>;

export default function RegistryPublic() {
  const [, params] = useRoute("/r/:slug");
  const slug = params?.slug;

  if (!slug) return <div>Invalid Registry URL</div>;

  const { data: registry, isLoading: loadingReg, error: regError } = useGetRegistry(slug);
  const { data: contributions, isLoading: loadingContribs } = useListContributions(slug);

  if (loadingReg) {
    return <RegistrySkeleton />;
  }

  if (regError || !registry) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-display font-bold mb-4">Registry Not Found</h1>
        <p className="text-muted-foreground mb-8">This registry might have been removed or the URL is incorrect.</p>
        <Button asChild><Link href="/">Go Home</Link></Button>
      </div>
    );
  }

  const progressPercent = Math.min(100, (registry.currentAmount / registry.goalAmount) * 100);

  return (
    <div className="container max-w-5xl mx-auto px-4 py-12">
      
      {/* Header Area */}
      <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <Badge variant="outline" className="mb-4 text-primary border-primary/30 px-4 py-1">
          {registry.occasion === 'custom' ? registry.customOccasionLabel : registry.occasion.replace('_', ' ').toUpperCase()}
        </Badge>
        <h1 className="text-4xl md:text-6xl font-display font-bold mb-6">{registry.title}</h1>
        <p className="text-xl text-muted-foreground mb-4">
          By {registry.creatorName}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content (Left) */}
        <div className="lg:col-span-7 space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-150">
          
          <Card className="border-border/50 bg-card/40 backdrop-blur">
            <CardContent className="p-8">
              <h3 className="text-2xl font-display font-bold mb-4">The Story</h3>
              <p className="text-lg leading-relaxed text-foreground/80 whitespace-pre-wrap">
                {registry.description}
              </p>
            </CardContent>
          </Card>

          <div>
            <h3 className="text-2xl font-display font-bold mb-6 flex items-center gap-2">
              <Heart className="text-primary w-6 h-6" /> Recent Gifts
            </h3>
            {loadingContribs ? (
              <div className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : contributions && contributions.length > 0 ? (
              <div className="space-y-4">
                {contributions.map((c) => (
                  <Card key={c.id} className="bg-background">
                    <CardContent className="p-6 flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                        <span className="font-bold text-lg">
                          {(c.contributorName || "A")[0].toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-bold text-lg">{c.contributorName || "Anonymous"}</h4>
                          <span className="font-bold text-primary">{formatNaira(c.amount)}</span>
                        </div>
                        {c.message && (
                          <p className="text-muted-foreground italic">"{c.message}"</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-dashed bg-transparent">
                <CardContent className="p-12 text-center text-muted-foreground">
                  No gifts yet. Be the first to invest in their future!
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Sidebar (Right) */}
        <div className="lg:col-span-5 space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
          
          <Card className="border-primary/30 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-orange-400 to-primary"></div>
            <CardContent className="p-8">
              
              <div className="mb-8">
                <div className="text-4xl font-display font-bold text-foreground mb-2">
                  {formatNaira(registry.currentAmount)}
                </div>
                <div className="text-muted-foreground">
                  pooled of {formatNaira(registry.goalAmount)} goal
                </div>
              </div>

              <Progress value={progressPercent} className="h-3 mb-4" />
              
              <div className="flex justify-between text-sm font-medium mb-8">
                <span className="text-primary">{progressPercent.toFixed(1)}% Funded</span>
                <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {registry.contributorCount} investors</span>
              </div>

              <div className="bg-secondary/50 rounded-xl p-4 mb-8 flex items-start gap-3">
                <TrendingUp className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <div className="font-bold text-sm mb-1">Investment Vehicle</div>
                  <div className="text-sm text-muted-foreground">
                    Funds will be directed to <span className="text-foreground font-semibold">{registry.investmentType.replace('_', ' ').toUpperCase()}</span>.
                  </div>
                </div>
              </div>

              <GiftFlow slug={slug} />

            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}

function GiftFlow({ slug }: { slug: string }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createContribution = useCreateContribution();
  const [isOpen, setIsOpen] = useState(false);
  
  const form = useForm<GiftForm>({
    resolver: zodResolver(giftSchema),
    defaultValues: {
      amount: 10000,
      contributorName: "",
      message: "",
    }
  });

  const onSubmit = (data: GiftForm) => {
    createContribution.mutate(
      { slug, data },
      {
        onSuccess: () => {
          toast({ title: "Gift Sent!", description: "Thank you for investing in their future." });
          setIsOpen(false);
          form.reset();
          // Invalidate registry and contributions to reflect new totals
          queryClient.invalidateQueries({ queryKey: getGetRegistryQueryKey(slug) });
          // Note: using prefix match to invalidate contributions list
          queryClient.invalidateQueries({ queryKey: [`/api/registries/${slug}/contributions`] });
        },
        onError: (err: any) => {
          toast({ title: "Failed to send gift", description: err.error, variant: "destructive" });
        }
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="w-full text-lg h-14">
          Gift an Investment
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">Make an Investment</DialogTitle>
          <DialogDescription>
            Your gift goes directly into their chosen investment vehicle.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
            
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gift Amount (₦)</FormLabel>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {PRESET_AMOUNTS.map(preset => (
                      <Button
                        key={preset}
                        type="button"
                        variant={field.value === preset ? "default" : "outline"}
                        size="sm"
                        onClick={() => form.setValue("amount", preset)}
                        className="flex-1"
                      >
                        {formatNaira(preset).replace('.00', '')}
                      </Button>
                    ))}
                  </div>
                  <FormControl>
                    <Input 
                      type="number" 
                      className="text-lg font-bold" 
                      {...field} 
                      onChange={e => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contributorName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Name (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Leave blank to be anonymous" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Add a congratulatory note..." 
                      className="resize-none"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" size="lg" className="w-full h-14 text-lg" disabled={createContribution.isPending}>
              {createContribution.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
              Send {formatNaira(form.watch("amount") || 0)}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}


function RegistrySkeleton() {
  return (
    <div className="container max-w-5xl mx-auto px-4 py-12">
      <div className="text-center mb-12 flex flex-col items-center">
        <Skeleton className="h-6 w-32 mb-4 rounded-full" />
        <Skeleton className="h-16 w-3/4 mb-6" />
        <Skeleton className="h-6 w-48" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7">
          <Skeleton className="h-64 w-full mb-8 rounded-2xl" />
          <Skeleton className="h-32 w-full mb-4 rounded-xl" />
          <Skeleton className="h-32 w-full mb-4 rounded-xl" />
        </div>
        <div className="lg:col-span-5">
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  )
}
