"use client";

export default function SkeletonLoader() {
    return (
        <div className="w-full animate-pulse">
            {/* 图片骨架 */}
            <div className="relative aspect-square w-full rounded-2xl bg-gradient-to-br from-stone-200 via-stone-100 to-stone-200 overflow-hidden">
                {/* 闪烁光效 */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-shimmer" />

                {/* 中心图标 */}
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                    <div className="relative">
                        <svg
                            className="w-16 h-16 text-stone-300 animate-bounce"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z"
                            />
                        </svg>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <p className="text-sm font-medium text-stone-400">
                            AI 正在精心设计中...
                        </p>
                        <div className="flex gap-1">
                            <span
                                className="w-2 h-2 rounded-full bg-amber-400 animate-bounce"
                                style={{ animationDelay: "0ms" }}
                            />
                            <span
                                className="w-2 h-2 rounded-full bg-amber-400 animate-bounce"
                                style={{ animationDelay: "150ms" }}
                            />
                            <span
                                className="w-2 h-2 rounded-full bg-amber-400 animate-bounce"
                                style={{ animationDelay: "300ms" }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* 文本骨架 */}
            <div className="mt-4 space-y-3">
                <div className="h-4 bg-stone-200 rounded-full w-3/4" />
                <div className="h-4 bg-stone-200 rounded-full w-1/2" />
            </div>
        </div>
    );
}
