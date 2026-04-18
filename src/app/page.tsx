"use client";

import { useState } from "react";
import PetFurnitureForm from "@/components/PetFurnitureForm";
import ResultDisplay from "@/components/ResultDisplay";
import type { FormData, GenerateResponse } from "@/types";

const defaultFormData: FormData = {
    petType: "cat",
    baseShape: "semi-enclosed",
    addons: [],
    woodType: "oak",
    customPrompt: "",
};

export default function Home() {
    const [formData, setFormData] = useState<FormData>(defaultFormData);
    const [result, setResult] = useState<GenerateResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        setIsLoading(true);
        setError(null);
        setResult(null);

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 120_000);

        try {
            const response = await fetch("/api/generate-pet-furniture", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
                signal: controller.signal,
            });

            const data: GenerateResponse = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || "生成失败，请稍后再试");
            }

            setResult(data);
        } catch (err) {
            if (err instanceof DOMException && err.name === "AbortError") {
                setError("请求超时（超过 2 分钟），请稍后再试");
            } else if (
                err instanceof TypeError &&
                err.message === "Failed to fetch"
            ) {
                setError("网络连接失败，请检查网络后重试");
            } else {
                setError(
                    err instanceof Error
                        ? err.message
                        : "未知错误，请检查网络后重试",
                );
            }
        } finally {
            clearTimeout(timeout);
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-stone-50 via-orange-50/30 to-amber-50/40">
            {/* Header */}
            <header className="border-b border-stone-200/60 bg-white/70 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md shadow-amber-200">
                            <svg
                                className="w-5 h-5 text-white"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M20.893 13.393l-1.135-1.135a2.252 2.252 0 01-.421-.585l-1.08-2.16a.414.414 0 00-.663-.107.827.827 0 01-.812.21l-1.273-.363a.89.89 0 00-.738 1.595l.587.39c.59.395.674 1.23.172 1.732l-.2.2c-.212.212-.33.498-.33.796v.41c0 .409-.11.809-.32 1.158l-1.315 2.191a2.11 2.11 0 01-1.81 1.025 1.055 1.055 0 01-1.055-1.055v-1.172c0-.92-.56-1.747-1.414-2.089l-.655-.261a2.25 2.25 0 01-1.383-2.46l.007-.042a2.25 2.25 0 01.29-.787l.09-.15a2.25 2.25 0 012.37-1.048l1.178.236a1.125 1.125 0 001.302-.795l.208-.73a1.125 1.125 0 00-.578-1.315l-.665-.332-.091.091a2.25 2.25 0 01-1.591.659h-.18a.94.94 0 00-.662.274.931.931 0 01-1.458-1.137l1.411-2.353a2.25 2.25 0 00.286-.76m11.928 9.869A9 9 0 008.965 3.525m11.928 9.868A9 9 0 118.965 3.525"
                                />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-stone-800 tracking-tight">
                                Prompt2Wood
                            </h1>
                            <p className="text-[11px] text-stone-400 -mt-0.5">
                                AI 定制宠物实木家具可视化
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-stone-400 bg-stone-100 px-2.5 py-1 rounded-full">
                            Powered by Gemini
                        </span>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-6.5rem)]">
                    {/* 左侧表单面板 */}
                    <div className="lg:col-span-4 xl:col-span-4">
                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-stone-200/60 shadow-sm p-6 h-full flex flex-col">
                            <div className="flex items-center gap-2 mb-5">
                                <div className="w-1.5 h-5 rounded-full bg-amber-500" />
                                <h2 className="text-base font-bold text-stone-800">
                                    设计参数
                                </h2>
                            </div>
                            <div className="flex-1 min-h-0">
                                <PetFurnitureForm
                                    formData={formData}
                                    onChange={setFormData}
                                    onSubmit={handleGenerate}
                                    isLoading={isLoading}
                                />
                            </div>
                        </div>
                    </div>

                    {/* 右侧展示区 */}
                    <div className="lg:col-span-8 xl:col-span-8">
                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-stone-200/60 shadow-sm p-6 h-full">
                            <div className="flex items-center gap-2 mb-5">
                                <div className="w-1.5 h-5 rounded-full bg-orange-500" />
                                <h2 className="text-base font-bold text-stone-800">
                                    设计预览
                                </h2>
                            </div>
                            <div className="h-[calc(100%-2.5rem)]">
                                <ResultDisplay
                                    result={result}
                                    isLoading={isLoading}
                                    error={error}
                                    onRetry={handleGenerate}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
