import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useLocation } from "wouter";
import { useCreateRegistry } from "@workspace/api-client-react";
import { useLocalRegistries, formatNaira } from "@/hooks/use-local-registries";
import { useToast } from "@/hooks/use-toast";
import { OccasionType, InvestmentType } from "@workspace/api-client-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Sparkles, Loader2 } from "lucide-react";

const createRegistrySchema = z.object({
  creatorName: z.string().min(2, "Name must be at least 2 characters."),
  occasion: z.nativeEnum(OccasionType),
  customOccasionLabel: z.string().optional(),
  title: z.string().min(5, "Title must be at least 5 characters."),
  description: z.string().min(10, "Please provide a slightly longer description."),
  goalAmount: z.number().min(10000, "Goal must be at least ₦10,000."),
  investmentType: z.nativeEnum(InvestmentType),
});

type CreateRegistryForm = z.infer<typeof createRegistrySchema>;

const OCCASION_LABELS: Record<OccasionType, string> = {
  [OccasionType.wedding]: "Wedding",
  [OccasionType.graduation]: "Graduation",
  [OccasionType.baby_arrival]: "Baby Arrival",
  [OccasionType.business_launch]: "Business Launch",
  [OccasionType.housewarming]: "Housewarming",
  [OccasionType.birthday]: "Birthday",
  [OccasionType.retirement]: "Retirement",
  [OccasionType.custom]: "Custom Occasion",
};

const INVESTMENT_LABELS: Record<InvestmentType, string> = {
  [InvestmentType.stocks_etfs]: "Stocks & ETFs",
  [InvestmentType.high_yield_savings]: "High-Yield Savings",
  [InvestmentType.business_capital]: "Business Capital",
  [InvestmentType.crypto]: "Crypto",
};

export default function CreateRegistry() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createRegistry = useCreateRegistry();
  const { addRegistry } = useLocalRegistries();

  const form = useForm<CreateRegistryForm>({
    resolver: zodResolver(createRegistrySchema),
    defaultValues: {
      creatorName: "",
      occasion: OccasionType.wedding,
      customOccasionLabel: "",
      title: "",
      description: "",
      goalAmount: 500000,
      investmentType: InvestmentType.stocks_etfs,
    },
  });

  const occasion = form.watch("occasion");
  const goalAmount = form.watch("goalAmount");

  const onSubmit = (data: CreateRegistryForm) => {
    createRegistry.mutate(
      { data },
      {
        onSuccess: (registry) => {
          // Save to local storage
          addRegistry({
            id: registry.id,
            slug: registry.slug,
            title: registry.title,
            editToken: registry.editToken,
            createdAt: registry.createdAt,
          });

          toast({
            title: "Registry Created!",
            description: "Your investment registry is live and ready to share.",
          });

          // Redirect to the management page (which will display the share link)
          setLocation(`/r/${registry.slug}/manage`);
        },
        onError: (err: any) => {
          toast({
            title: "Creation Failed",
            description: err.error || "An unexpected error occurred.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="container max-w-3xl mx-auto px-4 py-12">
      <div className="mb-10">
        <h1 className="text-4xl font-display font-bold mb-4">Start Your Registry</h1>
        <p className="text-lg text-muted-foreground">
          Set up your celebration fund in minutes. Tell your story, set a goal, and choose how you want to invest.
        </p>
      </div>

      <Card className="border-primary/20 shadow-2xl">
        <CardHeader className="bg-primary/5 border-b border-border/50 pb-8">
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="w-6 h-6 text-primary" />
            Registry Details
          </CardTitle>
          <CardDescription className="text-base">
            This is what your guests will see when they visit your page.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="creatorName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Adebayo & Chiamaka" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="occasion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Occasion</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select an occasion" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.entries(OCCASION_LABELS).map(([val, label]) => (
                            <SelectItem key={val} value={val}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {occasion === OccasionType.custom && (
                <FormField
                  control={form.control}
                  name="customOccasionLabel"
                  render={({ field }) => (
                    <FormItem className="animate-in fade-in slide-in-from-top-2">
                      <FormLabel>Custom Occasion Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. 5th Anniversary" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Registry Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Adebayo & Chiamaka's Future Fund" {...field} />
                    </FormControl>
                    <FormDescription>Make it catchy and welcoming.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>The Story</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Tell your guests why this investment matters to you..."
                        className="resize-none"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>A heartfelt note increases contributions.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="p-6 rounded-2xl bg-secondary/30 border border-border">
                <FormField
                  control={form.control}
                  name="goalAmount"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between mb-4">
                        <FormLabel className="text-lg">Funding Goal</FormLabel>
                        <div className="text-2xl font-display font-bold text-primary">
                          {formatNaira(goalAmount)}
                        </div>
                      </div>
                      <FormControl>
                        <Slider
                          min={10000}
                          max={10000000}
                          step={10000}
                          value={[field.value]}
                          onValueChange={(vals) => field.onChange(vals[0])}
                          className="py-4"
                        />
                      </FormControl>
                      <FormDescription className="text-right mt-2">
                        You can adjust this later.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="investmentType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg">Investment Vehicle</FormLabel>
                    <FormDescription className="mb-4">Where should the pooled funds go?</FormDescription>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.entries(INVESTMENT_LABELS).map(([val, label]) => {
                        const isSelected = field.value === val;
                        return (
                          <div 
                            key={val}
                            onClick={() => field.onChange(val)}
                            className={`cursor-pointer p-4 rounded-xl border-2 transition-all ${
                              isSelected 
                                ? "border-primary bg-primary/10 shadow-[0_0_15px_rgba(245,158,11,0.1)]" 
                                : "border-border hover:border-primary/50 bg-background"
                            }`}
                          >
                            <div className="font-bold text-lg mb-1">{label}</div>
                            <div className="text-sm text-muted-foreground">
                              {val === InvestmentType.stocks_etfs && "Build long-term wealth through global equities."}
                              {val === InvestmentType.high_yield_savings && "Safe, steady interest on your principal."}
                              {val === InvestmentType.business_capital && "Direct funding for your entrepreneurial venture."}
                              {val === InvestmentType.crypto && "High-growth potential in digital assets."}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-6">
                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full text-lg h-14"
                  disabled={createRegistry.isPending}
                >
                  {createRegistry.isPending ? (
                    <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Creating Registry...</>
                  ) : (
                    "Launch Registry"
                  )}
                </Button>
              </div>

            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
