import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.51.0';

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ApprovalEmailRequest {
  contractorId?: string;
  email: string;
  firstName: string;
  lastName: string;
  createAccount?: boolean;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { contractorId, email, firstName, lastName, createAccount }: ApprovalEmailRequest = await req.json();

    let tempPassword = '';
    let loginUrl = '';

    // Create user account if requested
    if (createAccount && contractorId) {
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
      tempPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);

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

      loginUrl = `${Deno.env.get('SUPABASE_URL')?.replace('.supabase.co', '.lovableproject.com')}/auth`;
    }

    // Build email content
    const loginSection = tempPassword ? `
      <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
        <h3 style="color: #92400e; margin-top: 0;">🔐 Your Login Credentials</h3>
        <p style="color: #92400e; margin: 10px 0;"><strong>Login URL:</strong> <a href="${loginUrl}" style="color: #1e40af;">${loginUrl}</a></p>
        <p style="color: #92400e; margin: 10px 0;"><strong>Email:</strong> ${email}</p>
        <p style="color: #92400e; margin: 10px 0;"><strong>Temporary Password:</strong> <code style="background: #fff3cd; padding: 2px 6px; border-radius: 4px; font-family: monospace;">${tempPassword}</code></p>
        <p style="color: #92400e; font-size: 12px; margin: 10px 0;"><em>Please change your password after your first login for security.</em></p>
      </div>
    ` : '';

    const emailResponse = await resend.emails.send({
      from: "ServeHive <onboarding@resend.dev>",
      to: [email],
      subject: "🎉 Your contractor application has been approved!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #2563eb; text-align: center;">Welcome to ServeHive!</h1>
          
          <p>Hi ${firstName},</p>
          
          <p>Great news! Your contractor application has been <strong>approved</strong> and you're now part of the ServeHive network.</p>
          
          ${loginSection}
          
          <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #1e40af; margin-top: 0;">Next Steps:</h3>
            <ul style="color: #475569;">
              <li>You'll receive job assignments via email and SMS</li>
              <li>Complete your profile setup in the contractor portal</li>
              <li>Set your availability and service areas</li>
              <li>Start earning with flexible scheduling</li>
            </ul>
          </div>
          
          <p>If you have any questions, feel free to reach out to our support team.</p>
          
          <p style="margin-top: 30px;">
            Welcome to the team!<br>
            <strong>The ServeHive Team</strong>
          </p>
          
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;">
          <p style="font-size: 12px; color: #64748b; text-align: center;">
            This email was sent because your contractor application was approved on ServeHive.
          </p>
        </div>
      `,
    });

    console.log("Approval email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ 
      success: true, 
      emailResponse,
      userCreated: !!tempPassword,
      tempPassword: tempPassword || undefined
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-contractor-approval function:", error);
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