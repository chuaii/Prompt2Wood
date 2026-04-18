import { NextRequest, NextResponse } from "next/server";
import { expandPrompt, generateImage } from "@/lib/gemini";
import type { FormData, GenerateResponse } from "@/types";

const VALID_PET_TYPES = ["cat", "dog"];
const VALID_BASE_SHAPES = [
    "semi-enclosed",
    "open",
    "irregular",
    "tower",
    "tunnel",
];
const VALID_WOOD_TYPES = ["oak", "walnut", "pine", "cherry", "bamboo", "birch"];

function validateFormData(data: unknown): data is FormData {
    if (!data || typeof data !== "object") return false;
    const d = data as Record<string, unknown>;
    if (!VALID_PET_TYPES.includes(d.petType as string)) return false;
    if (!VALID_BASE_SHAPES.includes(d.baseShape as string)) return false;
    if (!VALID_WOOD_TYPES.includes(d.woodType as string)) return false;
    if (!Array.isArray(d.addons)) return false;
    if (typeof d.customPrompt !== "string") return false;
    return true;
}

export async function POST(request: NextRequest) {
    try {
        // 检查 API Key 是否配置
        if (!process.env.GEMINI_API_KEY) {
            return NextResponse.json<GenerateResponse>(
                {
                    success: false,
                    error: "服务器未配置 GEMINI_API_KEY，请在 .env.local 中设置",
                },
                { status: 500 },
            );
        }

        const body = await request.json();

        // 参数校验
        if (!validateFormData(body)) {
            return NextResponse.json<GenerateResponse>(
                {
                    success: false,
                    error: "表单参数不合法，请检查后重新提交",
                },
                { status: 400 },
            );
        }

        console.log("[Step 0] Received form data:", JSON.stringify(body));

        // ========================
        // Step 1: Prompt 扩写
        // ========================
        console.log("[Step 1] Expanding prompt with Gemini Flash...");
        let optimizedPrompt: string;

        try {
            optimizedPrompt = await expandPrompt(body);
            console.log("[Step 1] Optimized prompt:", optimizedPrompt);
        } catch (err) {
            console.error("[Step 1] Prompt expansion failed:", err);
            const message =
                err instanceof Error ? err.message : "Prompt 扩写失败";
            return NextResponse.json<GenerateResponse>(
                {
                    success: false,
                    error: `Prompt 扩写阶段失败: ${message}`,
                },
                { status: 502 },
            );
        }

        // ========================
        // Step 2: 文本生图 (Imagen 3)
        // ========================
        console.log("[Step 2] Generating image with Imagen 3...");
        let imageBase64: string;

        try {
            imageBase64 = await generateImage(optimizedPrompt);
            console.log(
                "[Step 2] Image generated successfully, size:",
                Math.round(imageBase64.length / 1024),
                "KB (base64)",
            );
        } catch (err) {
            console.error("[Step 2] Image generation failed:", err);
            const message = err instanceof Error ? err.message : "图片生成失败";
            return NextResponse.json<GenerateResponse>(
                {
                    success: false,
                    error: `图片生成阶段失败: ${message}`,
                    optimizedPrompt,
                },
                { status: 502 },
            );
        }

        // ========================
        // Step 3: 返回结果
        // ========================
        console.log("[Step 3] Returning result to client");
        return NextResponse.json<GenerateResponse>({
            success: true,
            imageBase64,
            optimizedPrompt,
        });
    } catch (error) {
        console.error("[Fatal] Unexpected API error:", error);
        const message =
            error instanceof Error ? error.message : "未知服务器错误";
        return NextResponse.json<GenerateResponse>(
            {
                success: false,
                error: `服务器内部错误: ${message}`,
            },
            { status: 500 },
        );
    }
}
