import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Download, Key, User, Settings, LogOut, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/hooks/useAuth";
import { signOut } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [licenses, setLicenses] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    } else if (user) {
      fetchUserData();
    }
  }, [user, loading, navigate]);

  const fetchUserData = async () => {
    if (!user) return;

    try {
      setDataLoading(true);

      // Fetch profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      setProfile(profileData);

      // Fetch orders
      const { data: ordersData } = await supabase
        .from("orders")
        .select(`
          *,
          products (name, file_url)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      setOrders(ordersData || []);

      // Fetch licenses
      const { data: licensesData } = await supabase
        .from("licenses")
        .select(`
          *,
          products (name)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      setLicenses(licensesData || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setDataLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    toast({
      title: "Logged out",
      description: "You have been logged out successfully.",
    });
    navigate("/");
  };

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      completed: "bg-success/10 text-success border-success/20",
      pending: "bg-warning/10 text-warning border-warning/20",
      cancelled: "bg-destructive/10 text-destructive border-destructive/20",
    };
    return variants[status] || variants.pending;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-12">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
            <p className="text-muted-foreground">Manage your orders, downloads, and licenses</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <aside className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center text-primary-foreground text-2xl font-bold">
                      U
                    </div>
                    <div>
                      <CardTitle>{profile?.full_name || "User"}</CardTitle>
                      <CardDescription>{user.email}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="ghost" className="w-full justify-start">
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </Button>
                  <Button variant="ghost" className="w-full justify-start">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start text-destructive hover:text-destructive"
                    onClick={handleLogout}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </Button>
                </CardContent>
              </Card>
            </aside>

            {/* Main Content */}
            <div className="lg:col-span-3">
              <Tabs defaultValue="orders" className="space-y-6">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="orders">
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    Orders
                  </TabsTrigger>
                  <TabsTrigger value="downloads">
                    <Download className="h-4 w-4 mr-2" />
                    Downloads
                  </TabsTrigger>
                  <TabsTrigger value="licenses">
                    <Key className="h-4 w-4 mr-2" />
                    Licenses
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="orders" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>My Orders</CardTitle>
                      <CardDescription>View and manage your purchase history</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {orders.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">No orders yet</p>
                      ) : (
                        <div className="space-y-4">
                          {orders.map((order) => (
                          <div
                            key={order.id}
                            className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                          >
                            <div className="space-y-1">
                              <p className="font-medium">{order.products?.name || "Product"}</p>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span>Order #{order.id.slice(0, 8)}</span>
                                <span>•</span>
                                <span>{new Date(order.created_at).toLocaleDateString()}</span>
                              </div>
                            </div>
                            <div className="text-right space-y-2">
                              <p className="font-semibold text-primary">৳{Number(order.amount).toLocaleString()}</p>
                              <Badge variant="outline" className={getStatusBadge(order.status)}>
                                {order.status}
                              </Badge>
                            </div>
                          </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="downloads" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Available Downloads</CardTitle>
                      <CardDescription>Download your purchased products</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {orders.filter(o => o.status === "completed").length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">No downloads available</p>
                      ) : (
                        <div className="space-y-4">
                          {orders.filter(o => o.status === "completed").map((order) => (
                          <div
                            key={order.id}
                            className="flex items-center justify-between p-4 border rounded-lg"
                          >
                            <div className="space-y-1">
                              <p className="font-medium">{order.products?.name || "Product"}</p>
                              <p className="text-sm text-muted-foreground">
                                Purchased: {new Date(order.created_at).toLocaleDateString()}
                              </p>
                            </div>
                            {order.products?.file_url ? (
                              <Button variant="hero" asChild>
                                <a href={order.products.file_url} download>
                                  <Download className="mr-2 h-4 w-4" />
                                  Download
                                </a>
                              </Button>
                            ) : (
                              <Button variant="outline" disabled>
                                No File Available
                              </Button>
                            )}
                          </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="licenses" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>License Keys</CardTitle>
                      <CardDescription>Manage your product licenses</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {licenses.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">No licenses yet</p>
                      ) : (
                        <div className="space-y-4">
                          {licenses.map((license) => (
                          <div
                            key={license.id}
                            className="p-4 border rounded-lg space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <p className="font-medium">{license.products?.name || "Product"}</p>
                              <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                                {license.status}
                              </Badge>
                            </div>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">License Key:</span>
                                <span className="font-mono text-xs">{license.license_key}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Expires:</span>
                                <span>
                                  {license.expires_at
                                    ? new Date(license.expires_at).toLocaleDateString()
                                    : "Never"}
                                </span>
                              </div>
                            </div>
                            <div className="flex gap-2 pt-2">
                              <Button variant="outline" size="sm">
                                Manage Domain
                              </Button>
                              <Button variant="outline" size="sm">
                                View Details
                              </Button>
                            </div>
                          </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;
