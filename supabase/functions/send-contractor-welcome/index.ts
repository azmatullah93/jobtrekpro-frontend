import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ContractorWelcomeRequest {
  contractorEmail: string;
  contractorName: string;
  specializations: string[];
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { contractorEmail, contractorName, specializations }: ContractorWelcomeRequest = await req.json();

    console.log('Sending welcome email to:', contractorEmail);

    const emailResponse = await resend.emails.send({
      from: "ServeHive <onboarding@resend.dev>",
      to: [contractorEmail],
      subject: "Welcome to ServeHive - Your Application is Being Reviewed",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #2563eb; margin-bottom: 24px;">Welcome to ServeHive, ${contractorName}!</h1>
          
          <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
            Thank you for applying to join our contractor network. We're excited to have received your application!
          </p>
          
          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #374151; margin-top: 0;">Application Details:</h3>
            <p><strong>Name:</strong> ${contractorName}</p>
            <p><strong>Email:</strong> ${contractorEmail}</p>
            <p><strong>Specializations:</strong> ${specializations.join(', ')}</p>
            <p><strong>Status:</strong> Pending Review</p>
          </div>
          
          <h3 style="color: #374151;">What's Next?</h3>
          <ul style="line-height: 1.8;">
            <li>Our team will review your application within 2-3 business days</li>
            <li>We'll verify your credentials and experience</li>
            <li>You'll receive an email notification once the review is complete</li>
            <li>If approved, you'll get access to our contractor portal with available jobs</li>
          </ul>
          
          <div style="background-color: #dbeafe; padding: 16px; border-radius: 6px; margin: 24px 0;">
            <p style="margin: 0; color: #1e40af;">
              <strong>💡 Tip:</strong> Make sure to check your email regularly for updates on your application status.
            </p>
          </div>
          
          <p style="margin-top: 32px;">
            If you have any questions, please don't hesitate to reach out to our support team.
          </p>
          
          <p style="margin-top: 24px;">
            Best regards,<br>
            <strong>The ServeHive Team</strong>
          </p>
          
          <hr style="margin: 32px 0; border: none; border-top: 1px solid #e5e7eb;">
          
          <p style="font-size: 12px; color: #6b7280; text-align: center;">
            This email was sent to ${contractorEmail}. If you didn't apply to ServeHive, please ignore this email.
          </p>
        </div>
      `,
    });

    console.log("Welcome email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ 
      success: true, 
      message: "Welcome email sent successfully",
      emailId: emailResponse.data?.id 
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-contractor-welcome function:", error);
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message 
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);