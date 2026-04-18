"use client";

import { useState } from "react";
import {
    Download,
    ChevronDown,
    ChevronUp,
    ImageOff,
    RotateCcw,
} from "lucide-react";
import type { GenerateResponse } from "@/types";
import SkeletonLoader from "./SkeletonLoader";

interface ResultDisplayProps {
    result: GenerateResponse | null;
    isLoading: boolean;
    error: string | null;
    onRetry?: () => void;
}

export default function ResultDisplay({
    result,
    isLoading,
    error,
    onRetry,
}: ResultDisplayProps) {
    const [showPrompt, setShowPrompt] = useState(false);

    const handleDownload = () => {
        if (!result?.imageBase64) return;

        const link = document.createElement("a");
        link.href = `data:image/png;base64,${result.imageBase64}`;
        link.download = `pet-furniture-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // 空状态 - 未生成
    if (!isLoading && !result && !error) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center px-8">
                <div className="w-32 h-32 mb-6 rounded-full bg-stone-100 flex items-center justify-center">
                    <svg
                        className="w-16 h-16 text-stone-300"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.2"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
                        />
                    </svg>
                </div>
                <h3 className="text-lg font-semibold text-stone-500 mb-2">
                    等待生成设计方案
                </h3>
                <p className="text-sm text-stone-400 max-w-xs leading-relaxed">
                    在左侧填写你的宠物家具需求，点击「生成家具设计」按钮，AI
                    将为你打造独一无二的实木家具方案
                </p>
            </div>
        );
    }

    // Loading 状态
    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full px-8">
                <div className="w-full max-w-md">
                    <SkeletonLoader />
                </div>
            </div>
        );
    }

    // 错误状态
    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center px-8">
                <div className="w-20 h-20 mb-4 rounded-full bg-red-50 flex items-center justify-center">
                    <ImageOff className="w-10 h-10 text-red-300" />
                </div>
                <h3 className="text-lg font-semibold text-red-600 mb-2">
                    生成失败
                </h3>
                <p className="text-sm text-stone-500 max-w-xs leading-relaxed mb-4">
                    {error}
                </p>
                {onRetry && (
                    <button
                        onClick={onRetry}
                        className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 text-white rounded-xl text-sm font-medium hover:bg-amber-600 transition-colors cursor-pointer shadow-md shadow-amber-200"
                    >
                        <RotateCcw className="w-4 h-4" />
                        重新生成
                    </button>
                )}
            </div>
        );
    }

    // 成功状态
    if (result?.success && result.imageBase64) {
        return (
            <div className="flex flex-col h-full">
                <div className="flex-1 overflow-y-auto px-2 custom-scrollbar">
                    {/* 图片展示 */}
                    <div className="relative group">
                        <div className="rounded-2xl overflow-hidden shadow-lg border border-stone-200">
                            <img
                                src={`data:image/png;base64,${result.imageBase64}`}
                                alt="AI 生成的宠物家具设计"
                                className="w-full h-auto object-cover"
                            />
                        </div>

                        {/* 下载按钮悬浮 */}
                        <button
                            onClick={handleDownload}
                            className="absolute top-3 right-3 p-2.5 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-white hover:shadow-xl cursor-pointer"
                            title="下载图片"
                        >
                            <Download className="w-5 h-5 text-stone-600" />
                        </button>
                    </div>

                    {/* 下载按钮常驻 */}
                    <div className="mt-4 flex gap-2">
                        <button
                            onClick={handleDownload}
                            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-amber-50 text-amber-700 rounded-xl text-sm font-medium hover:bg-amber-100 transition-colors cursor-pointer"
                        >
                            <Download className="w-4 h-4" />
                            下载设计图
                        </button>
                    </div>

                    {/* 折叠的英文 Prompt */}
                    {result.optimizedPrompt && (
                        <div className="mt-4 mb-4">
                            <button
                                onClick={() => setShowPrompt(!showPrompt)}
                                className="flex items-center gap-1.5 text-xs text-stone-400 hover:text-stone-600 transition-colors cursor-pointer"
                            >
                                {showPrompt ? (
                                    <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                    <ChevronDown className="w-3.5 h-3.5" />
                                )}
                                {showPrompt ? "收起" : "查看"} AI 优化后的英文
                                Prompt
                            </button>
                            {showPrompt && (
                                <div className="mt-2 p-3 bg-stone-50 rounded-xl border border-stone-200">
                                    <p className="text-xs text-stone-500 leading-relaxed font-mono break-all">
                                        {result.optimizedPrompt}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return null;
}
