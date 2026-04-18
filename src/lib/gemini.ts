import { GoogleGenAI } from "@google/genai";
import type { FormData } from "@/types";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
    console.warn("GEMINI_API_KEY is not set in environment variables");
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY! });

// ========================
// 中英文映射表
// ========================

const PET_TYPE_MAP: Record<string, string> = {
    cat: "cat",
    dog: "dog",
};

const BASE_SHAPE_MAP: Record<string, string> = {
    "semi-enclosed": "semi-enclosed with a covered top and an open entrance",
    open: "open-frame structure with breathable design",
    irregular: "artistic irregular organic shape",
    tower: "multi-level tower structure with platforms",
    tunnel: "tunnel-shaped with enclosed passages",
};

const ADDON_MAP: Record<string, string> = {
    ramp: "gentle access ramp",
    fence: "safety fence railing",
    "acrylic-window": "transparent acrylic viewing window",
    cushion: "built-in plush cushion",
    hammock: "suspended hammock bed",
    "scratching-post": "integrated sisal scratching post",
    "food-bowl-slot": "recessed food and water bowl slot",
    drawer: "pull-out storage drawer",
};

const WOOD_MAP: Record<string, string> = {
    oak: "natural white oak wood",
    walnut: "dark American walnut wood",
    pine: "light Scandinavian pine wood",
    cherry: "warm cherry wood",
    bamboo: "eco-friendly bamboo material",
    birch: "pale birch wood",
};

// ========================
// Step 1: Prompt 扩写
// ========================

function buildRawDescription(formData: FormData): string {
    const pet = PET_TYPE_MAP[formData.petType] || formData.petType;
    const shape = BASE_SHAPE_MAP[formData.baseShape] || formData.baseShape;
    const wood = WOOD_MAP[formData.woodType] || formData.woodType;
    const addons =
        formData.addons.length > 0
            ? formData.addons.map((a) => ADDON_MAP[a] || a).join(", ")
            : "no additional structures";
    const custom = formData.customPrompt.trim();

    let desc = `A custom solid wood pet furniture piece designed for a ${pet}. `;
    desc += `The base shape is ${shape}. `;
    desc += `Made from ${wood}. `;
    desc += `Additional features: ${addons}. `;
    if (custom) {
        desc += `User's extra requirements (originally in Chinese): "${custom}". `;
    }

    return desc;
}

const SYSTEM_PROMPT = `You are an expert Midjourney/Stable Diffusion prompt engineer specializing in product photography of handcrafted wooden pet furniture.

Your task: Take the user's description of a pet furniture piece and transform it into a single, highly detailed, visually evocative English image generation prompt.

Rules:
1. Output ONLY the refined prompt text — no explanations, no preamble, no markdown.
2. The prompt must paint a vivid picture: describe the wood grain, joinery, proportions, lighting, environment, and atmosphere.
3. Always include these quality anchors at the end: "Photorealistic, highly detailed solid wood texture, 8k resolution, pet magazine interior design, cozy warm lighting, professional studio photography".
4. If the user provided extra Chinese requirements, translate them naturally into English and weave them into the prompt.
5. Keep the prompt under 300 words.`;

export async function expandPrompt(formData: FormData): Promise<string> {
    const rawDescription = buildRawDescription(formData);

    const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: rawDescription,
        config: {
            systemInstruction: SYSTEM_PROMPT,
            temperature: 0.7,
            maxOutputTokens: 500,
        },
    });

    const text = response.text?.trim();
    if (!text) {
        throw new Error("Gemini 返回了空的 Prompt，请重试");
    }

    return text;
}

// ========================
// Step 2: 文本生图 (Imagen 3)
// ========================

export async function generateImage(prompt: string): Promise<string> {
    const response = await ai.models.generateImages({
        model: "imagen-4.0-generate-001",
        prompt,
        config: {
            numberOfImages: 1,
            aspectRatio: "1:1",
        },
    });

    const generatedImages = response.generatedImages;
    if (!generatedImages || generatedImages.length === 0) {
        throw new Error("Imagen 未返回图片，请重试");
    }

    const imageBytes = generatedImages[0].image?.imageBytes;
    if (!imageBytes) {
        throw new Error("图片数据为空，请重试");
    }

    return imageBytes;
}
