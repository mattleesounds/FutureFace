interface LifestyleFactors {
  sunExposure: 'low' | 'medium' | 'high';
  smoking: 'no' | 'yes';
  alcohol: 'low' | 'moderate' | 'heavy';
  sleep: 'poor' | 'okay' | 'good';
}

export function buildCurrentPathPrompt(targetAge: number, factors: LifestyleFactors): string {
  const effects: string[] = [];

  // Sun exposure - strongest scientific evidence, most dramatic visual effect
  if (factors.sunExposure === 'high') {
    effects.push(
      `significant sun damage including deep crow's feet, forehead wrinkles, brown age spots (solar lentigines) on cheeks and temples, uneven mottled skin tone, and slightly leathery texture from collagen breakdown`
    );
  } else if (factors.sunExposure === 'medium') {
    effects.push(
      `moderate sun damage with visible crow's feet, some age spots, and mild uneven skin tone`
    );
  }

  // Smoking - well-documented "smoker's face" in medical literature
  if (factors.smoking === 'yes') {
    effects.push(
      `smoker's face features including vertical lines around the lips from pursing, a grayish sallow complexion from reduced blood flow, thin papery skin texture, and pronounced nasolabial folds`
    );
  }

  // Alcohol - documented effects on facial appearance
  if (factors.alcohol === 'heavy') {
    effects.push(
      `under-eye puffiness, mild facial bloating, visible small blood vessels (telangiectasias) on the cheeks and nose, slight redness, and dehydrated skin`
    );
  } else if (factors.alcohol === 'moderate') {
    effects.push(`slight under-eye puffiness and mild facial bloating`);
  }

  // Sleep - documented effects on skin health
  if (factors.sleep === 'poor') {
    effects.push(
      `pronounced dark circles under the eyes, dull tired complexion with reduced brightness, and fine lines from reduced skin elasticity`
    );
  }

  const effectsText = effects.length > 0
    ? `Show realistic signs of: ${effects.join('; ')}.`
    : 'Show typical aging for someone who has had average lifestyle habits.';

  return `Transform this photo to show how this exact person would realistically look at age ${targetAge}.

Maintain their identity - same bone structure, same facial features, same recognizable appearance. This should clearly be the same person, just older.

${effectsText}

Important: Keep changes realistic and grounded, not exaggerated or cartoonish. This should look like a real photograph, not a caricature.

Keep the image photorealistic with natural lighting. Same pose and framing as the original. Front-facing portrait style.`;
}

export function buildHealthyPathPrompt(targetAge: number): string {
  return `Transform this photo to show how this exact person would realistically look at age ${targetAge}, having taken excellent care of their skin and health throughout their life.

Maintain their identity - same bone structure, same facial features, same recognizable appearance. This should clearly be the same person, just aged gracefully.

Show natural aging appropriate for age ${targetAge}: some fine lines and mature features are expected and realistic. But show even skin tone from consistent sun protection, good skin elasticity, healthy complexion with natural color, and a well-rested vibrant appearance.

They should look their age - not younger - but healthy, well-maintained, and vibrant. Think of someone who used sunscreen daily, never smoked, stayed hydrated, and consistently got good sleep.

Important: Keep this realistic, not idealized or filtered-looking. Natural aging with good health practices.

Keep the image photorealistic with natural lighting. Same pose and framing as the original. Front-facing portrait style.`;
}
