import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!);
}

function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(req: NextRequest) {
  const stripe = getStripe();
  const supabase = getSupabaseAdmin();

  const body = await req.text();
  const sig = req.headers.get('stripe-signature')!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;

    const userId = session.metadata?.user_id;
    const tier = session.metadata?.tier;
    const credits = parseInt(session.metadata?.credits || '0');

    if (!userId || !credits) {
      console.error('Missing metadata in checkout session');
      return NextResponse.json({ error: 'Missing metadata' }, { status: 400 });
    }

    // Check if purchase already processed (idempotency)
    const { data: existingPurchase } = await supabase
      .from('purchases')
      .select('id')
      .eq('stripe_session_id', session.id)
      .single();

    if (existingPurchase) {
      console.log('Purchase already processed:', session.id);
      return NextResponse.json({ received: true });
    }

    // Add credits to user
    const { error: creditError } = await supabase.rpc('add_credits', {
      user_id: userId,
      amount: credits
    });

    if (creditError) {
      console.error('Failed to add credits:', creditError);
      return NextResponse.json({ error: 'Failed to add credits' }, { status: 500 });
    }

    // Log purchase
    await supabase.from('purchases').insert({
      user_id: userId,
      stripe_session_id: session.id,
      tier,
      credits_purchased: credits,
      amount_cents: session.amount_total || 0,
      status: 'completed'
    });

    console.log(`Added ${credits} credits to user ${userId}`);
  }

  return NextResponse.json({ received: true });
}
