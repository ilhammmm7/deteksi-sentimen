import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { category = 'general', country = 'id', pageSize = 10 } = await req.json();
    const NEWS_API_KEY = Deno.env.get('NEWS_API_KEY');

    if (!NEWS_API_KEY) {
      throw new Error('NEWS_API_KEY tidak dikonfigurasi');
    }

    console.log('Mengambil berita:', { category, country, pageSize });

    // Strategi baru: gunakan endpoint "everything" dengan query yang lebih luas
    // untuk mendapatkan berita dari seluruh Indonesia dan internasional
    const qMap: Record<string, string> = {
      general: 'Indonesia OR berita OR news',
      business: 'ekonomi OR bisnis OR business Indonesia',
      technology: 'teknologi OR technology Indonesia',
      entertainment: 'hiburan OR entertainment Indonesia',
      health: 'kesehatan OR health Indonesia',
      science: 'sains OR science Indonesia',
      sports: 'olahraga OR sports Indonesia',
    };
    
    const query = qMap[category] ?? 'Indonesia OR berita';
    
    // Ambil berita campuran Indonesia dan internasional
    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&sortBy=publishedAt&pageSize=${pageSize}&apiKey=${NEWS_API_KEY}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error dari NewsAPI:', response.status, errorText);
      throw new Error(`NewsAPI error: ${response.status}`);
    }

    const data = await response.json();
    console.log('Response dari NewsAPI:', JSON.stringify(data));

    const result = data;

    return new Response(JSON.stringify(result), {
      headers: { 
        ...corsHeaders, 
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      },
    });
  } catch (error) {
    console.error('Error dalam fetch-news:', error);
    const errorMessage = error instanceof Error ? error.message : 'Terjadi kesalahan yang tidak diketahui';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 500, 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        } 
      }
    );
  }
});
