import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Key, Plus, Copy, CheckCircle, XCircle, Clock, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const AdminLicenses = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [licenses, setLicenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLicenses();
  }, []);

  const fetchLicenses = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("licenses")
        .select(`
          *,
          products (name),
          profiles (email, full_name)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setLicenses(data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredLicenses = licenses.filter(
    (license) =>
      license.license_key?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      license.products?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      license.profiles?.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: licenses.length,
    active: licenses.filter((l) => l.status === "active").length,
    expired: licenses.filter((l) => new Date(l.expires_at) < new Date()).length,
    revoked: licenses.filter((l) => l.status === "revoked").length,
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { label: string; className: string; icon: any }> = {
      active: { label: "Active", className: "bg-success/10 text-success border-success/20", icon: CheckCircle },
      expired: { label: "Expired", className: "bg-warning/10 text-warning border-warning/20", icon: Clock },
      revoked: { label: "Revoked", className: "bg-destructive/10 text-destructive border-destructive/20", icon: XCircle },
    };
    
    const config = variants[status] || variants.active;
    const Icon = config.icon;
    
    return (
      <Badge variant="outline" className={config.className}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const copyLicenseKey = (key: string) => {
    navigator.clipboard.writeText(key);
    toast({
      title: "License Key Copied",
      description: "License key has been copied to clipboard",
    });
  };

  const handleGenerateLicense = () => {
    toast({
      title: "Generate License",
      description: "License generation feature will be implemented soon",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Licenses</h1>
          <p className="text-muted-foreground">Manage product licenses and activations</p>
        </div>
        <Button onClick={handleGenerateLicense} className="gap-2">
          <Plus className="h-4 w-4" />
          Generate License
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by license key, product, or customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Licenses</CardDescription>
            <CardTitle className="text-2xl">{stats.total}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Active</CardDescription>
            <CardTitle className="text-2xl text-success">{stats.active}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Expired</CardDescription>
            <CardTitle className="text-2xl text-warning">{stats.expired}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Revoked</CardDescription>
            <CardTitle className="text-2xl text-destructive">{stats.revoked}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Licenses List */}
      <Card>
        <CardHeader>
          <CardTitle>License Keys</CardTitle>
          <CardDescription>All generated license keys</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <div className="space-y-4">
              {filteredLicenses.map((license) => (
              <div
                key={license.id}
                className="p-4 border rounded-lg hover:bg-muted/50 transition-colors space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <Key className="h-4 w-4 text-muted-foreground" />
                      <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                        {license.license_key}
                      </code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyLicenseKey(license.license_key)}
                        className="h-6 w-6 p-0"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                    <p className="text-sm font-medium">{license.products?.name || "N/A"}</p>
                    <p className="text-xs text-muted-foreground">
                      {license.profiles?.full_name || "Unknown"} ({license.profiles?.email || "N/A"})
                    </p>
                  </div>
                  {getStatusBadge(license.status)}
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground pt-2 border-t">
                  <div>
                    <span className="block">Created</span>
                    <span className="font-medium text-foreground">
                      {new Date(license.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="block">Expires</span>
                    <span className="font-medium text-foreground">
                      {license.expires_at ? new Date(license.expires_at).toLocaleDateString() : "N/A"}
                    </span>
                  </div>
                </div>
              </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLicenses;
