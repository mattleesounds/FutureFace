import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { buildCurrentPathPrompt, buildHealthyPathPrompt } from '@/lib/prompts';

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { imageBase64, settings, path } = await req.json();

    // Validate input
    if (!imageBase64 || !settings || !path) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('credits, has_used_free_generation')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // Determine if this is a free or paid generation
    let isFree = false;
    let model = 'google/gemini-3-pro-image-preview'; // Pro model for paid

    if (!profile.has_used_free_generation) {
      // Use free generation
      isFree = true;
      model = 'google/gemini-2.5-flash-preview-image'; // Flash model for free

      const { data: success } = await supabase.rpc('use_free_generation', {
        user_id: user.id
      });

      if (!success) {
        return NextResponse.json({ error: 'Free generation already used' }, { status: 403 });
      }
    } else if (profile.credits > 0) {
      // Use a paid credit
      const { data: remainingCredits } = await supabase.rpc('use_credit', {
        user_id: user.id
      });

      if (remainingCredits === -1) {
        return NextResponse.json({ error: 'No credits remaining' }, { status: 402 });
      }
    } else {
      return NextResponse.json({ error: 'No credits remaining' }, { status: 402 });
    }

    // Build prompt based on path
    const targetAge = settings.currentAge + settings.yearsForward;
    const prompt = path === 'healthy'
      ? buildHealthyPathPrompt(targetAge)
      : buildCurrentPathPrompt(targetAge, settings);

    // Call OpenRouter
    const openRouterResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL!,
        'X-Title': 'Future Face'
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: { url: `data:image/jpeg;base64,${imageBase64}` }
              },
              { type: 'text', text: prompt }
            ]
          }
        ]
      })
    });

    if (!openRouterResponse.ok) {
      const errorData = await openRouterResponse.json();
      console.error('OpenRouter error:', errorData);
      return NextResponse.json({ error: 'Image generation failed' }, { status: 500 });
    }

    const data = await openRouterResponse.json();

    // Extract image from response
    // OpenRouter/Gemini returns images in various formats - handle accordingly
    const imageContent = data.choices?.[0]?.message?.content;
    let generatedImageUrl: string | null = null;

    if (Array.isArray(imageContent)) {
      // Find image part in content array
      const imagePart = imageContent.find((part: { type: string; image_url?: { url: string }; url?: string }) =>
        part.type === 'image_url' || part.type === 'image'
      );
      if (imagePart) {
        generatedImageUrl = imagePart.image_url?.url || imagePart.url;
      }
    } else if (typeof imageContent === 'string' && imageContent.startsWith('data:image')) {
      generatedImageUrl = imageContent;
    }

    if (!generatedImageUrl) {
      console.error('No image in response:', data);
      return NextResponse.json({ error: 'No image generated' }, { status: 500 });
    }

    // Log generation
    await supabase.from('generations').insert({
      user_id: user.id,
      settings,
      model_used: model,
      was_free: isFree
    });

    // Get updated profile
    const { data: updatedProfile } = await supabase
      .from('profiles')
      .select('credits, has_used_free_generation')
      .eq('id', user.id)
      .single();

    return NextResponse.json({
      imageUrl: generatedImageUrl,
      credits: updatedProfile?.credits || 0,
      hasUsedFreeGeneration: updatedProfile?.has_used_free_generation || true
    });

  } catch (error) {
    console.error('Generate error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
