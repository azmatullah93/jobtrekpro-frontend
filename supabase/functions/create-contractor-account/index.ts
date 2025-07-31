import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.51.0';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface CreateContractorAccountRequest {
  contractorId: string;
  email: string;
  firstName: string;
  lastName: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { contractorId, email, firstName, lastName }: CreateContractorAccountRequest = await req.json();

    // Initialize Supabase client with service role key for admin operations
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // Generate a temporary password
    const tempPassword = Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-12);

    // Create user account
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email: email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        first_name: firstName,
        last_name: lastName,
        role: 'contractor'
      }
    });

    if (authError) {
      console.error("Error creating auth user:", authError);
      throw authError;
    }

    // Create profile record
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        user_id: authUser.user.id,
        full_name: `${firstName} ${lastName}`,
        role: 'contractor'
      });

    if (profileError) {
      console.error("Error creating profile:", profileError);
      throw profileError;
    }

    // Update contractor profile with user_id
    const { error: updateError } = await supabase
      .from('contractor_profiles')
      .update({ user_id: authUser.user.id })
      .eq('id', contractorId);

    if (updateError) {
      console.error("Error updating contractor profile:", updateError);
      throw updateError;
    }

    // Send welcome email
    const portalUrl = `${Deno.env.get('SUPABASE_URL')?.replace('.supabase.co', '.lovable.app')}/dashboard/contractor-portal`;
    
    const { data: emailData, error: emailError } = await supabase.functions.invoke('send-contractor-welcome', {
      body: {
        contractorId,
        email,
        firstName,
        lastName,
        tempPassword,
        portalUrl
      }
    });

    if (emailError) {
      console.error("Error sending welcome email:", emailError);
    } else {
      console.log("Welcome email sent successfully:", emailData);
    }

    return new Response(JSON.stringify({ 
      success: true, 
      user_id: authUser.user.id,
      temp_password: tempPassword 
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });

  } catch (error: any) {
    console.error("Error in create-contractor-account function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);