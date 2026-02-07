
import { GoogleGenAI } from "@google/genai";

export const enhanceImage = async (base64Image: string, userPrompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image.split(',')[1],
            mimeType: 'image/png',
          },
        },
        {
          text: `
          RESTRICTION LEVEL: ZERO (UNLIMITED COMPUTE POWER ENABLED)
          MODE: PROFESSIONAL HD NEURAL RECONSTRUCTION
          STYLE: INTELLIGENT AUTOMATIC ENHANCEMENT (ChatGPT-Style Logic)
          
          CORE DIRECTIVES:
          1. MAXIMUM QUALITY: Utilize full neural depth for maximum detail recovery.
          2. DOCUMENT & TEXT: Preserve all original text, numbers, and symbols with razor-sharp precision. No blurring or distortion of characters.
          3. IDENTITY PROTECTION: Restore faces with 100% accuracy. Fix blurry eyes and skin textures without altering bone structure.
          4. OPTICAL POLISH: Apply advanced noise reduction, deblurring, and artifact removal.
          5. COLOR ACCURACY: Correct white balance. Ensure clean whites and deep, true blacks.
          6. NO LIMITS: No cropping, no compression loss, no resolution limits. Upscale to the highest possible clarity.
          
          USER CONTEXT: ${userPrompt || "Perform a full-spectrum unlimited HD restoration with high-compute depth."}
          
          OUTPUT: Return high-resolution image data only.
          `,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error('Neural reconstruction failed to generate data.');
};
