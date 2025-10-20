import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

const Checkout = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { items, getTotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    customerName: "",
    shippingPhone: "",
    shippingAddress: "",
    paymentPhone: "",
    transactionId: "",
  });

  useEffect(() => {
    if (user && items.length === 0) {
      navigate("/cart");
    }
  }, [user, items]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('bn-BD', {
      style: 'currency',
      currency: 'BDT',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.customerName || !formData.shippingPhone || !formData.shippingAddress || !formData.paymentPhone || !formData.transactionId) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // Create order
      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user?.id,
          product_id: items[0].product_id, // For compatibility
          amount: getTotal(),
          status: "pending",
          payment_method: "bkash",
          payment_transaction_id: formData.transactionId,
          payment_phone: formData.paymentPhone,
          shipping_address: formData.shippingAddress,
          shipping_phone: formData.shippingPhone,
          customer_name: formData.customerName,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Create order items
      const orderItems = items.map((item) => ({
        order_id: orderData.id,
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.product?.price || 0,
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // Clear cart
      await clearCart();

      toast({
        title: "Order Placed Successfully!",
        description: "Your order has been received. We will verify your payment and process your order soon.",
      });

      navigate("/dashboard");
    } catch (error: any) {
      console.error("Error placing order:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to place order",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const total = getTotal();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <section className="bg-gradient-hero py-12 border-b">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold mb-4">Checkout</h1>
            <p className="text-muted-foreground text-lg">
              Complete your order
            </p>
          </div>
        </section>

        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Checkout Form */}
              <div className="lg:col-span-2">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Shipping Information */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Shipping Information</CardTitle>
                      <CardDescription>Enter your delivery details</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="customerName">Full Name *</Label>
                        <Input
                          id="customerName"
                          name="customerName"
                          value={formData.customerName}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="shippingPhone">Phone Number *</Label>
                        <Input
                          id="shippingPhone"
                          name="shippingPhone"
                          value={formData.shippingPhone}
                          onChange={handleInputChange}
                          placeholder="01XXXXXXXXX"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="shippingAddress">Shipping Address *</Label>
                        <Textarea
                          id="shippingAddress"
                          name="shippingAddress"
                          value={formData.shippingAddress}
                          onChange={handleInputChange}
                          rows={3}
                          required
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Payment Information */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Payment Information</CardTitle>
                      <CardDescription>
                        Send payment to: <strong>01XXXXXXXXX</strong> (bKash Personal)
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="bg-muted p-4 rounded-lg mb-4">
                        <h4 className="font-semibold mb-2">Payment Instructions:</h4>
                        <ol className="list-decimal list-inside space-y-1 text-sm">
                          <li>Open your bKash app</li>
                          <li>Select "Send Money"</li>
                          <li>Enter: 01XXXXXXXXX</li>
                          <li>Amount: {formatPrice(total)}</li>
                          <li>Complete the transaction</li>
                          <li>Enter transaction ID below</li>
                        </ol>
                      </div>
                      <div>
                        <Label htmlFor="paymentPhone">Your bKash Number *</Label>
                        <Input
                          id="paymentPhone"
                          name="paymentPhone"
                          value={formData.paymentPhone}
                          onChange={handleInputChange}
                          placeholder="01XXXXXXXXX"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="transactionId">bKash Transaction ID *</Label>
                        <Input
                          id="transactionId"
                          name="transactionId"
                          value={formData.transactionId}
                          onChange={handleInputChange}
                          placeholder="Enter TrxID"
                          required
                        />
                      </div>
                    </CardContent>
                  </Card>

                  <Button type="submit" size="lg" className="w-full" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Place Order
                  </Button>
                </form>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <Card className="sticky top-4">
                  <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>
                          {item.product?.name} x{item.quantity}
                        </span>
                        <span>{formatPrice((item.product?.price || 0) * item.quantity)}</span>
                      </div>
                    ))}
                    <div className="border-t pt-4 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="font-medium">{formatPrice(total)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Delivery</span>
                        <span className="font-medium">Free</span>
                      </div>
                      <div className="flex justify-between text-lg font-bold border-t pt-2">
                        <span>Total</span>
                        <span>{formatPrice(total)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Checkout;
