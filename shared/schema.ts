import { z } from "zod";

export const imageEditRequestSchema = z.object({
  instruction: z.string().min(1, "Instruction is required"),
  model: z.enum(["pollinations"]).default("pollinations"),
});

export type ImageEditRequest = z.infer<typeof imageEditRequestSchema>;

export interface ImageEditResponse {
  success: boolean;
  editedImage?: string;
  originalImage?: string;
  error?: string;
  model: string;
  instruction: string;
  mimeType?: string;
}

export interface EditHistoryItem {
  id: string;
  originalImage: string;
  editedImage: string;
  instruction: string;
  model: string;
  timestamp: Date;
}

export const SUPPORTED_MODELS = [
  {
    id: "pollinations",
    name: "Pollinations AI",
    description: "Free AI image generator - generates images from text",
    examples: ["Sunset over mountains", "Cute cat", "Futuristic city"],
  },
] as const;

export const PRESET_PROMPTS = [
  { label: "Sunset Mountains", instruction: "Beautiful sunset over mountains with golden light", model: "pollinations" as const },
  { label: "Cute Cat", instruction: "Adorable fluffy cat with big eyes", model: "pollinations" as const },
  { label: "Cyberpunk City", instruction: "Futuristic cyberpunk city at night with neon lights", model: "pollinations" as const },
  { label: "Fantasy Forest", instruction: "Magical fantasy forest with glowing mushrooms", model: "pollinations" as const },
  { label: "Space Scene", instruction: "Beautiful space scene with planets and stars", model: "pollinations" as const },
  { label: "Ocean Waves", instruction: "Peaceful ocean waves at sunset", model: "pollinations" as const },
];
