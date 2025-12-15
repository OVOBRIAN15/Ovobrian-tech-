export interface UploadedImage {
  id: string;
  file: File;
  previewUrl: string;
  base64: string;
  mimeType: string;
}

export interface GeneratedImage {
  id: string;
  imageUrl: string;
  prompt: string;
  timestamp: number;
  originalImage?: string; // For comparison
}

export type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";

export interface GenerationConfig {
  aspectRatio: AspectRatio;
}

export interface Preset {
  id: string;
  name: string;
  prompt: string;
  aspectRatio: AspectRatio;
}