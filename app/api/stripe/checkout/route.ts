import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@/lib/supabase/server';

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!);
}

function getTiers() {
  return {
    starter: {
      priceId: process.env.STRIPE_PRICE_STARTER!, // $1.99
      credits: 8
    },
    popular: {
      priceId: process.env.STRIPE_PRICE_POPULAR!, // $4.99
      credits: 18
    },
    best_value: {
      priceId: process.env.STRIPE_PRICE_BEST_VALUE!, // $9.99
      credits: 50
    }
  };
}

export async function POST(req: NextRequest) {
  try {
    const stripe = getStripe();
    const TIERS = getTiers();
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tier } = await req.json();

    if (!tier || !TIERS[tier as keyof typeof TIERS]) {
      return NextResponse.json({ error: 'Invalid tier' }, { status: 400 });
    }

    const selectedTier = TIERS[tier as keyof typeof TIERS];

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price: selectedTier.priceId,
          quantity: 1
        }
      ],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/upload?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/upload?canceled=true`,
      customer_email: user.email!,
      metadata: {
        user_id: user.id,
        tier,
        credits: selectedTier.credits.toString()
      }
    });

    return NextResponse.json({ sessionId: session.id, url: session.url });

  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 });
  }
}
