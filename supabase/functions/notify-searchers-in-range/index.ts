// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import "https://esm.sh/@supabase/functions-js/src/edge-runtime.d.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async (req) => {

  const { latitude, longitude } = await req.json()

  try {
    const supabase = createClient(
      Deno.env.get('EXPO_PUBLIC_SUPABASE_URL') ?? '',
      Deno.env.get('EXPO_PUBLIC_SUPABASE_SERVICE_ROL_KEY') ?? '',
    )
    
    const TIME_UPDATE_STATUS = 2 * 60 * 1000
    const PERIMETER = 750

    const dateNow = new Date(Date.now() - TIME_UPDATE_STATUS)

    const { data, error } = await supabase
      .rpc('distancesearchers', {
        current_latitude: latitude, 
        current_longitude: longitude, 
        perimeter: PERIMETER,
        timerangeago: dateNow
      });
      
    if(data && data.length){
      console.log('data => ', data)
      const channel = supabase.channel('new_parkings')
      data.forEach((d) => {
        channel
        .send({
          type: 'broadcast',
          event: d.user_id,
          payload: { latitude: latitude, longitude: longitude },
        })
        .then((resp) => console.log('notification to: ', d.user_id, ' with result: ', resp))
      });
      supabase.removeChannel(channel)
    } else {
      console.log('error => ', error)
    }

    return new Response();

  } catch (err) {
    return new Response(String(err?.message ?? err), { status: 500 })
  }
})
