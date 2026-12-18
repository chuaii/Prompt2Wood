import type { FormData } from "@/types";
import { extras, shapes, woods } from "./furniture";


export function description(d: FormData) {
    const s = d.size;
    return [
        "Generate one photorealistic product photo in a naturally lit living room, square format. Match the supplied reference geometry, openings and wood grain. No labels or dimension lines.",
        `宠物家具，适合${d.petType === "cat" ? "猫" : "狗"}，${shapes[d.baseShape]}设计，${woods[d.woodType][0]}材质。`,
        s && `宽 ${s.width} mm，深 ${s.depth} mm，高 ${s.height} mm，板厚 ${s.thickness} mm。`,
        d.addons.length > 0 && "额外加入" + d.addons.map(a => extras[a]).join("、") + "。",
        d.customPrompt.trim(),
    ].filter(Boolean).join("\n");
}

type Block = { type: string; data?: string; mime_type?: string };
type Interaction = { steps?: { type: string; content?: Block[] }[] };
export async function generateImage(prompt: string, reference?: string) {
    const input: object[] = [{ type: "text", text: prompt }];
    if (reference) input.push({ type: "image", mime_type: "image/jpeg", data: reference });
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
        method: "POST", cache: "no-store", signal: AbortSignal.timeout(110000),
        headers: { "Content-Type": "application/json", "Api-Revision": "2026-05-20", "x-goog-api-key": process.env.GEMINI_API_KEY! },
        body: JSON.stringify({ model: process.env.GEMINI_IMAGE_MODEL || "gemini-nano-banana-3", input, store: false }),
    });
    if (!response.ok) throw new Error(`Gemini HTTP ${response.status}`);
    const data: Interaction = await response.json();
    const image = data.steps?.filter(s => s.type === "model_output").flatMap(s => s.content ?? []).reverse()
        .find(b => b.type === "image" && b.data);
    if (!image?.data) throw new Error("Missing image");
    return { imageBase64: image.data, mimeType: image.mime_type || "image/png" };
}
