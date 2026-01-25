import { GoogleGenerativeAI } from "@google/generative-ai";

interface DamageItem {
  id: string;
  severity: "Low" | "Medium" | "High";
  location: string;
  description: string;
  confidence: number;
}

export interface DamageAnalysis {
  hasDamage: boolean;
  summary: string;
  damages: DamageItem[];
}

export async function analyzeDamagePhotos(
  beforePhotoUrls: string[],
  afterPhotoUrls: string[]
): Promise<DamageAnalysis> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  // Build image parts for before photos
  const beforeImageParts = beforePhotoUrls.map(async (url) => ({
    inlineData: {
      mimeType: "image/jpeg",
      data: await fetchImageAsBase64(url),
    },
  }));

  // Build image parts for after photos
  const afterImageParts = afterPhotoUrls.map(async (url) => ({
    inlineData: {
      mimeType: "image/jpeg",
      data: await fetchImageAsBase64(url),
    },
  }));

  const prompt = `You are an expert AI vehicle damage inspector for a peer-to-peer car sharing platform.

I am providing two sets of images:
1. 'BEFORE' images: Taken before the trip (first ${beforePhotoUrls.length} images).
2. 'AFTER' images: Taken after the trip (last ${afterPhotoUrls.length} images).

Your task is to compare these images and identify NEW damage ONLY.

CRITICAL RULES:
1. Ignore dust, dirt, pollen, rain spots, or bird droppings. These are cleanliness issues, not damage.
2. Ignore changes in lighting (sun vs shadow, day vs night) and reflections.
3. Look ONLY for physical damage: scratches, dents, cracks, broken glass, bumper impacts, broken parts.
4. If a scratch or dent appears in the 'before' images (even faintly), it is pre-existing - IGNORE IT.
5. Only report damage that is clearly visible in 'after' images but NOT in 'before' images.
6. Be conservative: if you're unsure, don't report it as damage.

Return ONLY valid JSON (no markdown, no explanation) with this exact schema:
{
  "hasDamage": boolean,
  "summary": "A brief summary of findings (max 2 sentences)",
  "damages": [
    {
      "id": "damage_001",
      "severity": "Low" | "Medium" | "High",
      "location": "e.g., Front Bumper, Driver Door, etc.",
      "description": "Short description of the specific damage",
      "confidence": number (0-100, where 100 is certain)
    }
  ]
}`;

  try {
    const response = await model.generateContent([
      ...await Promise.all(beforeImageParts),
      ...await Promise.all(afterImageParts),
      prompt,
    ]);

    const textContent = response.response.text();
    
    // Extract JSON from response (handle potential markdown wrapping)
    const jsonMatch = textContent.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON found in response");
    }

    const analysis = JSON.parse(jsonMatch[0]) as DamageAnalysis;
    
    // Add unique IDs if not present
    if (analysis.damages && analysis.damages.length > 0) {
      analysis.damages = analysis.damages.map((damage, idx) => ({
        ...damage,
        id: damage.id || `damage_${idx + 1}`,
      }));
    }

    return analysis;
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error("Failed to analyze damage photos");
  }
}

// Helper function to fetch image and convert to base64
async function fetchImageAsBase64(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    const buffer = await response.arrayBuffer();
    return Buffer.from(buffer).toString("base64");
  } catch (error) {
    console.error(`Failed to fetch image: ${url}`, error);
    throw new Error(`Failed to fetch image: ${url}`);
  }
}