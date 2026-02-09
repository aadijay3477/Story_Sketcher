import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSketchFromStory = async (story: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        You are a master SVG artist and animator. 
        Your task is to visualize the following short story as a single, complex, beautiful SVG scene.
        
        Story: "${story}"

        Requirements:
        1. **Format**: Return ONLY valid raw SVG code. Do not wrap it in markdown code blocks (e.g., no \`\`\`xml).
        2. **Style**: Hand-drawn, sketch-style line art. It should look like a storyboard or a comic book panel.
        3. **Structure**: 
           - Use a \`viewBox\` of "0 0 800 600".
           - Heavily prioritize using \`<path>\` elements over basic shapes (like rect/circle) because paths are easier to animate stroke-by-stroke.
           - Ensure every visual element has a \`stroke\` defined (preferably black or dark colors for outlines).
           - You MAY include colors in \`fill\`, but ensure the visual makes sense even if only outlines are drawn first.
           - Group semantic elements (e.g., trees, characters) in \`<g>\` tags.
        4. **Complexity**: Make it detailed. Background, foreground, and characters.
        5. **Constraints**: Do NOT use external images (<img> tags with hrefs). Everything must be vector paths.
        
        Generate the SVG now.
      `,
    });

    const text = response.text || "";
    // Sanitize: Remove markdown code blocks if the model ignores the instruction
    let svg = text.replace(/```xml/g, '').replace(/```svg/g, '').replace(/```/g, '').trim();
    
    // Basic validation to ensure it looks like SVG
    if (!svg.includes('<svg') || !svg.includes('</svg>')) {
      throw new Error("The AI did not return a valid SVG. Please try a different story.");
    }

    return svg;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate sketch. Please check your API key and try again.");
  }
};
