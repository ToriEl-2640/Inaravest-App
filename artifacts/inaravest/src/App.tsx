import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { Layout } from '@/components/layout';

import Home from '@/pages/home';
import CreateRegistry from '@/pages/create';
import RegistryPublic from '@/pages/registry-public';
import RegistryManage from '@/pages/registry-manage';
import MyRegistries from '@/pages/my-registries';

const queryClient = new QueryClient();

function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-6xl font-display font-bold text-primary mb-4">404</h1>
      <h2 className="text-2xl font-bold mb-4">Page not found</h2>
      <p className="text-muted-foreground mb-8">The page you're looking for doesn't exist or has been moved.</p>
      <a href="/" className="bg-primary text-primary-foreground px-6 py-3 rounded-full font-bold">Return Home</a>
    </div>
  );
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/create" component={CreateRegistry} />
        <Route path="/my-registries" component={MyRegistries} />
        <Route path="/r/:slug/manage" component={RegistryManage} />
        <Route path="/r/:slug" component={RegistryPublic} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Router />
      </WouterRouter>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
