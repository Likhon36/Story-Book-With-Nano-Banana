
import { GoogleGenAI, Type } from "@google/genai";
import { Scene, AnalysisResponseItem, AspectRatio } from "../types";
import { MODEL_ANALYSIS, MODEL_IMAGE_GEN } from "../constants";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes the raw story text and breaks it down into scenes.
 */
export const analyzeStory = async (storyText: string): Promise<AnalysisResponseItem[]> => {
  const prompt = `
    You are an expert illustrator's assistant. Analyze the following story and break it down into 3 to 6 distinct visual scenes.
    For each scene, provide:
    1. "segmentText": The relevant text from the story (keep it concise, max 2-3 sentences).
    2. "imagePrompt": A detailed, creative image generation prompt suitable for a children's book illustration style.

    Story:
    "${storyText}"
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_ANALYSIS,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              segmentText: { type: Type.STRING },
              imagePrompt: { type: Type.STRING },
            },
            required: ["segmentText", "imagePrompt"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from analysis model.");

    const analysisItems: AnalysisResponseItem[] = JSON.parse(text);
    return analysisItems;

  } catch (error) {
    console.error("Error analyzing story:", error);
    throw new Error("Failed to analyze the story. Please try again.");
  }
};

/**
 * Generates an image for a specific scene prompt using Nano Banana.
 */
export const generateImageForScene = async (prompt: string, aspectRatio: AspectRatio): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_IMAGE_GEN,
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        // Nano banana (gemini-2.5-flash-image) supports aspect ratio config
        imageConfig: {
          aspectRatio: aspectRatio, 
        }
      }
    });

    // Extract image from response parts
    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      throw new Error("No image candidates returned.");
    }

    const parts = candidates[0].content.parts;
    let base64Image = "";

    for (const part of parts) {
      if (part.inlineData) {
        base64Image = part.inlineData.data;
        break; // Found the image
      }
    }

    if (!base64Image) {
      throw new Error("No image data found in response.");
    }

    return `data:image/png;base64,${base64Image}`;

  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};

/**
 * Edits an existing image based on a user text command.
 */
export const editSceneImage = async (currentImageBase64: string, editPrompt: string): Promise<string> => {
    try {
        // Remove data URL prefix if present to get raw base64
        const cleanBase64 = currentImageBase64.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

        const response = await ai.models.generateContent({
            model: MODEL_IMAGE_GEN,
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: cleanBase64,
                            mimeType: 'image/png' // Assuming PNG from previous generation
                        }
                    },
                    {
                        text: editPrompt
                    }
                ]
            }
        });

         // Extract image from response parts
        const candidates = response.candidates;
        if (!candidates || candidates.length === 0) {
        throw new Error("No image candidates returned.");
        }

        const parts = candidates[0].content.parts;
        let base64Image = "";

        for (const part of parts) {
        if (part.inlineData) {
            base64Image = part.inlineData.data;
            break; // Found the image
        }
        }

        if (!base64Image) {
        throw new Error("No image data found in response.");
        }

        return `data:image/png;base64,${base64Image}`;

    } catch (error) {
        console.error("Error editing image:", error);
        throw error;
    }
}
