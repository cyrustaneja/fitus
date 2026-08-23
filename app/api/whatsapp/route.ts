import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    // 1. Parse the incoming webhook payload from WhatsApp (Twilio or Meta Cloud API)
    // The shape of this data will vary depending on the provider, 
    // but we will extract the sender's phone number and the message body.
    
    // Example parsing logic (Generic)
    // const body = await req.json(); // For Meta API
    // const formData = await req.formData(); // For Twilio (usually sends form-urlencoded)
    
    // Stubbing the extracted data for now
    const senderPhoneNumber = "+1234567890"; 
    const messageContent = "I ate 2 rotis and dal";
    
    console.log(`[WhatsApp Webhook] Received message from ${senderPhoneNumber}: ${messageContent}`);

    // 2. Look up the user in the Supabase Database using their phone number
    // const supabase = createClient(...)
    // const { data: userProfile } = await supabase.from('profiles').select('*').eq('phone_number', senderPhoneNumber).single();

    // 3. Determine the user's current agent state (e.g., 'ONBOARDING', 'ACTIVE', 'REPLAN_REQUIRED')
    // const currentState = userProfile?.agent_state || 'ONBOARDING';

    // 4. Route the message to the appropriate Agent in the Pipeline
    // if (currentState === 'ONBOARDING') {
    //    const response = await handleOnboardingAgent(messageContent, userProfile);
    //    await sendWhatsAppMessage(senderPhoneNumber, response);
    // } else if (currentState === 'ACTIVE') {
    //    const response = await handleActiveLogging(messageContent, userProfile);
    //    await sendWhatsAppMessage(senderPhoneNumber, response);
    // }

    // Respond with a 200 OK so the webhook provider knows we received it
    return NextResponse.json({ status: 'success' }, { status: 200 });

  } catch (error) {
    console.error('[WhatsApp Webhook Error]', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  // This is typically used by Meta's WhatsApp Cloud API for webhook verification
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  // TODO: Verify the token matches your environment variable
  const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("WEBHOOK_VERIFIED");
    return new NextResponse(challenge, { status: 200 });
  } else {
    return new NextResponse("Forbidden", { status: 403 });
  }
}
