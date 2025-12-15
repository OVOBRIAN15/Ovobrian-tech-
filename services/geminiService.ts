import { GoogleGenAI, Type } from "@google/genai";
import { UploadedImage, AspectRatio } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateOrEditImage = async (
  prompt: string,
  inputImages: UploadedImage[],
  aspectRatio: AspectRatio
): Promise<{ imageUrls: string[], text?: string }> => {
  try {
    const parts: any[] = [];

    // Add input images to the request parts
    inputImages.forEach((img) => {
      // Remove the data URL prefix (e.g., "data:image/png;base64,") to get raw base64
      const base64Data = img.base64.split(',')[1];
      parts.push({
        inlineData: {
          data: base64Data,
          mimeType: img.mimeType,
        },
      });
    });

    // Add the text prompt
    parts.push({ text: prompt });

    // We use gemini-2.5-flash-image for general image tasks as per guidelines
    // It supports both text-to-image and image-to-image (editing)
    const modelName = 'gemini-2.5-flash-image';

    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
        },
      },
    });

    const imageUrls: string[] = [];
    let textResponse = "";

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          // Determine mime type if possible, or default to png. 
          // The API usually returns the same format or png/jpeg.
          // inlineData.mimeType is available in the response type.
          const mimeType = part.inlineData.mimeType || 'image/png';
          const imageUrl = `data:${mimeType};base64,${base64EncodeString}`;
          imageUrls.push(imageUrl);
        } else if (part.text) {
          textResponse += part.text;
        }
      }
    }

    return { imageUrls, text: textResponse };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const suggestPrompts = async (image: UploadedImage): Promise<string[]> => {
  try {
    const base64Data = image.base64.split(',')[1];
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: image.mimeType,
            }
          },
          {
            text: "Suggest 3 creative and distinct editing prompts for this image. Return ONLY a JSON array of strings, for example: [\"Make it a cyberpunk city\", \"Turn it into a sketch\", \"Add a sunset background\"]."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    return JSON.parse(text) as string[];
  } catch (error) {
    console.error("Error generating suggestions:", error);
    return ["Make it watercolor style", "Convert to cyberpunk aesthetic", "Apply a vintage film look"]; // Fallbacks
  }
};