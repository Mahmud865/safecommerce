import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Code, Shield, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const LicenseAPI = () => {
  const { toast } = useToast();
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const apiUrl = `${window.location.origin.replace('lovable.app', 'lovable.dev').replace('localhost:5173', 'localhost:54321')}/functions/v1/verify-license`;

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast({
      title: "Copied!",
      description: "Code copied to clipboard",
    });
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const codeExamples = {
    php: `<?php
// WordPress Plugin/Theme Example
function verify_license($license_key, $product_id = null) {
    $api_url = '${apiUrl}';
    
    $body = array(
        'license_key' => $license_key
    );
    
    if ($product_id) {
        $body['product_id'] = $product_id;
    }
    
    $response = wp_remote_post($api_url, array(
        'headers' => array('Content-Type' => 'application/json'),
        'body' => json_encode($body),
        'timeout' => 15
    ));
    
    if (is_wp_error($response)) {
        return array('valid' => false, 'error' => 'Connection failed');
    }
    
    $result = json_decode(wp_remote_retrieve_body($response), true);
    return $result;
}

// Usage
$license_key = get_option('my_plugin_license_key');
$result = verify_license($license_key);

if ($result['valid']) {
    // License is valid - activate features
    echo "Welcome! License expires: " . $result['license']['expires_at'];
} else {
    // Invalid license - show error
    echo "Error: " . $result['error'];
}
?>`,
    javascript: `// JavaScript/Node.js Example
async function verifyLicense(licenseKey, productId = null) {
    const apiUrl = '${apiUrl}';
    
    const body = {
        license_key: licenseKey
    };
    
    if (productId) {
        body.product_id = productId;
    }
    
    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });
        
        const result = await response.json();
        return result;
    } catch (error) {
        return { valid: false, error: 'Connection failed' };
    }
}

// Usage
const licenseKey = 'XXXX-XXXX-XXXX-XXXX';
const result = await verifyLicense(licenseKey);

if (result.valid) {
    console.log('License is valid!');
    console.log('Product:', result.license.product.name);
    console.log('Expires:', result.license.expires_at);
} else {
    console.error('Invalid license:', result.error);
}`,
    python: `# Python Example
import requests
import json

def verify_license(license_key, product_id=None):
    api_url = '${apiUrl}'
    
    body = {
        'license_key': license_key
    }
    
    if product_id:
        body['product_id'] = product_id
    
    try:
        response = requests.post(
            api_url,
            headers={'Content-Type': 'application/json'},
            data=json.dumps(body),
            timeout=15
        )
        
        return response.json()
    except Exception as e:
        return {'valid': False, 'error': str(e)}

# Usage
license_key = 'XXXX-XXXX-XXXX-XXXX'
result = verify_license(license_key)

if result['valid']:
    print(f"License is valid!")
    print(f"Product: {result['license']['product']['name']}")
    print(f"Expires: {result['license']['expires_at']}")
else:
    print(f"Invalid license: {result['error']}")`,
    curl: `# cURL Example
curl -X POST '${apiUrl}' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "license_key": "XXXX-XXXX-XXXX-XXXX",
    "product_id": "optional-product-id"
  }'

# Response (Valid License):
{
  "valid": true,
  "license": {
    "license_key": "XXXX-XXXX-XXXX-XXXX",
    "status": "active",
    "expires_at": "2025-10-19T00:00:00Z",
    "created_at": "2024-10-19T00:00:00Z",
    "product": {
      "id": "uuid",
      "name": "Product Name",
      "category": "Category"
    }
  }
}

# Response (Invalid License):
{
  "valid": false,
  "error": "Invalid license key"
}`
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-hero py-16 border-b">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <Badge variant="outline" className="mb-4">
                <Code className="h-3 w-3 mr-1" />
                Developer API
              </Badge>
              <h1 className="text-5xl font-bold mb-6">License Verification API</h1>
              <p className="text-xl text-muted-foreground mb-8">
                আপনার থিম, প্লাগিন এবং সফটওয়্যার প্রোডাক্ট লাইসেন্স দিয়ে প্রটেক্ট করুন
              </p>
              <div className="flex items-center justify-center gap-4">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  <span className="text-sm">Secure</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-accent" />
                  <span className="text-sm">Fast</span>
                </div>
                <div className="flex items-center gap-2">
                  <Code className="h-5 w-5 text-secondary" />
                  <span className="text-sm">Easy Integration</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* API Endpoint */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <Card className="max-w-4xl mx-auto mb-8">
              <CardHeader>
                <CardTitle>API Endpoint</CardTitle>
                <CardDescription>লাইসেন্স ভেরিফিকেশনের জন্য এই endpoint ব্যবহার করুন</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted p-4 rounded-lg font-mono text-sm flex items-center justify-between">
                  <code className="flex-1">{apiUrl}</code>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyToClipboard(apiUrl, -1)}
                  >
                    {copiedIndex === -1 ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <div className="mt-4 space-y-2">
                  <p className="text-sm text-muted-foreground">
                    <strong>Method:</strong> POST
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <strong>Content-Type:</strong> application/json
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Request/Response */}
            <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Request Body</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto">
{`{
  "license_key": "XXXX-XXXX-XXXX-XXXX",
  "product_id": "optional"
}`}
                  </pre>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Response (Success)</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto">
{`{
  "valid": true,
  "license": {
    "status": "active",
    "expires_at": "2025-10-19",
    "product": {
      "name": "Product Name"
    }
  }
}`}
                  </pre>
                </CardContent>
              </Card>
            </div>

            {/* Code Examples */}
            <Card className="max-w-4xl mx-auto">
              <CardHeader>
                <CardTitle>Integration Examples</CardTitle>
                <CardDescription>বিভিন্ন প্রোগ্রামিং ল্যাঙ্গুয়েজে কিভাবে ব্যবহার করবেন</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="php" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="php">PHP</TabsTrigger>
                    <TabsTrigger value="javascript">JavaScript</TabsTrigger>
                    <TabsTrigger value="python">Python</TabsTrigger>
                    <TabsTrigger value="curl">cURL</TabsTrigger>
                  </TabsList>

                  {Object.entries(codeExamples).map(([key, code], index) => (
                    <TabsContent key={key} value={key} className="space-y-4">
                      <div className="relative">
                        <pre className="bg-muted p-6 rounded-lg text-sm overflow-x-auto">
                          <code>{code}</code>
                        </pre>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="absolute top-4 right-4"
                          onClick={() => copyToClipboard(code, index)}
                        >
                          {copiedIndex === index ? (
                            <>
                              <Check className="h-4 w-4 mr-2" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4 mr-2" />
                              Copy
                            </>
                          )}
                        </Button>
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              </CardContent>
            </Card>

            {/* Response Codes */}
            <Card className="max-w-4xl mx-auto mt-8">
              <CardHeader>
                <CardTitle>Response Status Codes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Badge variant="default">200</Badge>
                    <span className="text-sm">License is valid and active</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="destructive">400</Badge>
                    <span className="text-sm">Invalid request (missing license_key)</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="destructive">403</Badge>
                    <span className="text-sm">License expired or inactive</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="destructive">404</Badge>
                    <span className="text-sm">License key not found</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="destructive">500</Badge>
                    <span className="text-sm">Server error</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Best Practices */}
            <Card className="max-w-4xl mx-auto mt-8">
              <CardHeader>
                <CardTitle>Best Practices</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-primary mt-0.5" />
                    <span>লাইসেন্স যাচাই করার সময় product_id দিন নিরাপত্তার জন্য</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-primary mt-0.5" />
                    <span>API রেসপন্স ক্যাশ করুন (1-24 ঘন্টা) সার্ভার লোড কমাতে</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-primary mt-0.5" />
                    <span>লাইসেন্স কী সিকিউরভাবে স্টোর করুন (database/encrypted)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-primary mt-0.5" />
                    <span>Error handling ভালভাবে করুন যাতে graceful degradation হয়</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-primary mt-0.5" />
                    <span>Timeout সেট করুন (15 সেকেন্ড recommended)</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default LicenseAPI;