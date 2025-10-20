import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.75.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface VerifyRequest {
  license_key: string
  product_id?: string
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    const { license_key, product_id }: VerifyRequest = await req.json()

    console.log('Verifying license:', { license_key, product_id })

    if (!license_key) {
      return new Response(
        JSON.stringify({ 
          valid: false, 
          error: 'License key is required' 
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Build query
    let queryBuilder = supabase
      .from('licenses')
      .select(`
        id,
        license_key,
        status,
        expires_at,
        created_at,
        product_id,
        products!inner (
          id,
          name,
          category
        )
      `)
      .eq('license_key', license_key)

    // Add product_id filter if provided
    if (product_id) {
      queryBuilder = queryBuilder.eq('product_id', product_id)
    }

    const { data: license, error } = await queryBuilder.single()

    if (error) {
      console.error('Database error:', error)
      return new Response(
        JSON.stringify({ 
          valid: false, 
          error: 'Database error' 
        }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Check if license exists
    if (!license) {
      console.log('License not found')
      return new Response(
        JSON.stringify({ 
          valid: false, 
          error: 'Invalid license key' 
        }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Check if license is active
    if (license.status !== 'active') {
      console.log('License is not active:', license.status)
      return new Response(
        JSON.stringify({ 
          valid: false, 
          error: `License is ${license.status}`,
          license: {
            status: license.status,
            product_name: (license.products as any)?.name
          }
        }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Check if license is expired
    if (license.expires_at) {
      const expiryDate = new Date(license.expires_at)
      const now = new Date()
      
      if (expiryDate < now) {
        console.log('License expired:', license.expires_at)
        return new Response(
          JSON.stringify({ 
            valid: false, 
            error: 'License has expired',
            license: {
              expires_at: license.expires_at,
              product_name: (license.products as any)?.name
            }
          }),
          { 
            status: 403, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
      }
    }

    // License is valid
    console.log('License is valid')
    return new Response(
      JSON.stringify({ 
        valid: true,
        license: {
          license_key: license.license_key,
          status: license.status,
          expires_at: license.expires_at,
          created_at: license.created_at,
          product: {
            id: (license.products as any)?.id,
            name: (license.products as any)?.name,
            category: (license.products as any)?.category
          }
        }
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (err) {
    console.error('Unexpected error:', err)
    return new Response(
      JSON.stringify({ 
        valid: false, 
        error: 'Internal server error' 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})