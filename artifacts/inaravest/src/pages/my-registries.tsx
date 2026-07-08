import { useLocalRegistries, formatNaira } from "@/hooks/use-local-registries";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Settings, ExternalLink } from "lucide-react";
import { format } from "date-fns";

export default function MyRegistries() {
  const { registries } = useLocalRegistries();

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

      {registries.length === 0 ? (
        <Card className="border-dashed bg-transparent border-2">
          <CardContent className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
              <Settings className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">No registries found on this device</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              If you created a registry on another device, you'll need the management link. Otherwise, start a new one!
            </p>
            <Button asChild size="lg">
              <Link href="/create">Create a Registry</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {registries.map((reg) => (
            <Card key={reg.id} className="hover:border-primary/50 transition-colors">
              <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h3 className="text-2xl font-display font-bold mb-2">{reg.title}</h3>
                  <div className="text-sm text-muted-foreground">
                    Created {format(new Date(reg.createdAt), "MMM d, yyyy")}
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Button asChild variant="outline">
                    <Link href={`/r/${reg.slug}`}>
                      <ExternalLink className="w-4 h-4 mr-2" /> View Public Page
                    </Link>
                  </Button>
                  <Button asChild>
                    <Link href={`/r/${reg.slug}/manage`}>
                      Manage <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
