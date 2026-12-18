import { NextRequest, NextResponse } from "next/server";
import { description, generateImage } from "@/lib/gemini";
import { extras, limits, shapes, thicknesses, woods } from "@/lib/furniture";
import type { FormData, GenerateResponse } from "@/types";

function valid(data: unknown): data is FormData {
    if (!data || typeof data !== "object") return false;
    const d = data as Partial<FormData>;
    if (d.petType !== "cat" && d.petType !== "dog") return false;
    if (!d.baseShape || !Object.keys(shapes).includes(d.baseShape) ||
        !d.woodType || !Object.keys(woods).includes(d.woodType)) return false;
    if (!Array.isArray(d.addons) || d.addons.length > 8 || !d.addons.every(a => Object.keys(extras).includes(a))) return false;
    if (typeof d.customPrompt !== "string" || d.customPrompt.length > 1200) return false;
    if (d.reference !== undefined && (typeof d.reference !== "string" || d.reference.length > 1500000 ||
        !/^\/9j\/[A-Za-z0-9+/]+=*$/.test(d.reference))) return false;
    const size = d.size;
    return size === undefined || (!!size && thicknesses.includes(size.thickness) &&
        (Object.keys(limits) as (keyof typeof limits)[]).every(k =>
            Number.isInteger(size[k]) && size[k] >= limits[k][0] && size[k] <= limits[k][1]));
}
export async function POST(request: NextRequest) {
    const fail = (error: string, status: number) => NextResponse.json<GenerateResponse>({ success: false, error }, { status });
    const body = await request.json().catch(() => null);
    if (!valid(body)) return fail("设计参数不合法，请检查后重试。", 400);
    if (!process.env.GEMINI_API_KEY) return fail("请在 .env.local 中配置 GEMINI_API_KEY 并重启服务。", 503);
    try {
        const optimizedPrompt = description(body);
        const image = await generateImage(optimizedPrompt, body.reference);
        return NextResponse.json<GenerateResponse>({ success: true, optimizedPrompt, ...image });
    } catch (error) {
        console.error("Image generation failed", error instanceof Error ? error.name : "Error");
        return fail("效果图生成失败，请检查网络、模型权限和 API 额度后重试。", 502);
    }
}
