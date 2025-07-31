import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify user authentication
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header provided");
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError || !userData.user) {
      throw new Error("Invalid authentication token");
    }

    // Check if user has admin/owner permissions
    const { data: profile } = await supabaseClient
      .from("profiles")
      .select("role")
      .eq("user_id", userData.user.id)
      .single();

    if (!profile || !["owner", "va_admin"].includes(profile.role)) {
      throw new Error("Insufficient permissions");
    }

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) {
      throw new Error("Stripe secret key not configured");
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });

    // Get Stripe balance
    const balance = await stripe.balance.retrieve();

    // Get upcoming payouts
    const payouts = await stripe.payouts.list({
      limit: 10,
      expand: ["data.destination"],
    });

    // Calculate totals
    const availableBalance = balance.available.reduce((sum, bal) => sum + bal.amount, 0);
    const pendingBalance = balance.pending.reduce((sum, bal) => sum + bal.amount, 0);

    return new Response(
      JSON.stringify({
        available_balance: availableBalance,
        pending_balance: pendingBalance,
        currency: balance.available[0]?.currency || "usd",
        upcoming_payouts: payouts.data.map(payout => ({
          id: payout.id,
          amount: payout.amount,
          currency: payout.currency,
          arrival_date: payout.arrival_date,
          status: payout.status,
          description: payout.description,
        })),
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("Stripe balance error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});