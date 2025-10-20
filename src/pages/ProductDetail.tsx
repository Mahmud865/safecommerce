import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, Download, ShoppingCart, Shield, RefreshCw, HeadphonesIcon, Check, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/hooks/useCart";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setProduct(data);
    } catch (error) {
      console.error("Error fetching product:", error);
      toast({
        title: "Error",
        description: "Failed to load product details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to add items to cart",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    try {
      await addToCart(id!);
      toast({
        title: "Added to Cart",
        description: `${product.name} has been added to your cart`,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to add to cart",
        variant: "destructive",
      });
    }
  };

  const handleBuyNow = async () => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to purchase products",
      });
      navigate("/auth");
      return;
    }

    try {
      setOrdering(true);
      await addToCart(id!);
      navigate("/cart");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setOrdering(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
        <Button onClick={() => navigate("/products")}>Back to Products</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Product Header */}
        <section className="py-12 bg-gradient-hero">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Image */}
              <div className="space-y-4">
                <div className="rounded-xl overflow-hidden border shadow-lg">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-auto"
                  />
                </div>
              </div>

              {/* Product Info */}
              <div className="space-y-6">
                <div>
                  <Badge variant="outline" className="mb-4">
                    {product.category}
                  </Badge>
                  <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
                  <p className="text-lg text-muted-foreground">{product.description}</p>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center">
                    <Star className="h-5 w-5 fill-secondary text-secondary mr-1" />
                    <span className="font-medium">{product.rating || 0}</span>
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <Download className="h-4 w-4 mr-1" />
                    {product.downloads || 0} downloads
                  </div>
                </div>

                {/* Price and CTA */}
                <div className="bg-card rounded-xl p-6 border shadow-md space-y-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-primary">
                      ৳{Number(product.price).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex gap-3">
                    <Button 
                      size="lg" 
                      variant="hero" 
                      className="flex-1"
                      onClick={handleBuyNow}
                      disabled={ordering}
                    >
                      {ordering ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        "Buy Now"
                      )}
                    </Button>
                    <Button 
                      size="lg" 
                      variant="outline" 
                      className="flex-1"
                      onClick={handleAddToCart}
                    >
                      <ShoppingCart className="mr-2 h-5 w-5" />
                      Add to Cart
                    </Button>
                  </div>
                </div>

                {/* Trust Badges */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center space-y-2">
                    <Shield className="h-8 w-8 text-primary mx-auto" />
                    <p className="text-xs text-muted-foreground">Secure Payment</p>
                  </div>
                  <div className="text-center space-y-2">
                    <RefreshCw className="h-8 w-8 text-accent mx-auto" />
                    <p className="text-xs text-muted-foreground">Free Updates</p>
                  </div>
                  <div className="text-center space-y-2">
                    <HeadphonesIcon className="h-8 w-8 text-secondary mx-auto" />
                    <p className="text-xs text-muted-foreground">24/7 Support</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Product Details Tabs */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <Tabs defaultValue="features" className="space-y-8">
              <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
                <TabsTrigger value="features">Features</TabsTrigger>
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="changelog">Changelog</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>

              <TabsContent value="features" className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4">Product Description</h2>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {product.description || "No description available"}
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="details" className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4">Product Details</h2>
                  <div className="bg-muted/30 rounded-lg p-6 space-y-4">
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-muted-foreground">Category</span>
                      <span className="font-medium">{product.category || "Uncategorized"}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-muted-foreground">Price</span>
                      <span className="font-medium">৳{Number(product.price).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Downloads</span>
                      <span className="font-medium">{product.downloads || 0}</span>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="changelog" className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4">Version History</h2>
                  <div className="space-y-6">
                    <div className="border-l-2 border-primary pl-6">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge>v2.5.0</Badge>
                        <span className="text-sm text-muted-foreground">2 days ago</span>
                      </div>
                      <ul className="text-muted-foreground space-y-1">
                        <li>• Added multi-vendor support</li>
                        <li>• Improved performance by 40%</li>
                        <li>• Fixed checkout issues</li>
                      </ul>
                    </div>
                    <div className="border-l-2 border-muted pl-6">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline">v2.4.0</Badge>
                        <span className="text-sm text-muted-foreground">1 month ago</span>
                      </div>
                      <ul className="text-muted-foreground space-y-1">
                        <li>• New payment gateway integration</li>
                        <li>• UI improvements</li>
                        <li>• Bug fixes</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="reviews" className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4">Customer Reviews</h2>
                  <div className="space-y-6">
                    {[1, 2, 3].map((review) => (
                      <div key={review} className="bg-muted/30 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                              U
                            </div>
                            <div>
                              <p className="font-medium">User {review}</p>
                              <p className="text-sm text-muted-foreground">2 weeks ago</p>
                            </div>
                          </div>
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="h-4 w-4 fill-secondary text-secondary" />
                            ))}
                          </div>
                        </div>
                        <p className="text-muted-foreground">
                          Excellent product! Easy to customize and well documented. The support team is very responsive.
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetail;
