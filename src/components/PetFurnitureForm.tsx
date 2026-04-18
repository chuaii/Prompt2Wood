"use client";

import { Cat, Dog, ChevronDown } from "lucide-react";
import type { FormData, PetType, BaseShape, Addon, WoodType } from "@/types";

interface PetFurnitureFormProps {
    formData: FormData;
    onChange: (data: FormData) => void;
    onSubmit: () => void;
    isLoading: boolean;
}

const BASE_SHAPES: { value: BaseShape; label: string; desc: string }[] = [
    { value: "semi-enclosed", label: "半封闭", desc: "有顶部遮盖，留一面开口" },
    { value: "open", label: "开放式", desc: "四面通透，适合温暖环境" },
    { value: "irregular", label: "异形", desc: "艺术造型，独特外观" },
    { value: "tower", label: "塔式", desc: "多层结构，适合攀爬" },
    { value: "tunnel", label: "隧道式", desc: "管道造型，满足探索欲" },
];

const ADDONS: { value: Addon; label: string }[] = [
    { value: "ramp", label: "🪜 斜坡" },
    { value: "fence", label: "🏗️ 围栏" },
    { value: "acrylic-window", label: "🪟 亚克力窗" },
    { value: "cushion", label: "🛋️ 内置软垫" },
    { value: "hammock", label: "🏖️ 吊床" },
    { value: "scratching-post", label: "🐾 猫抓柱" },
    { value: "food-bowl-slot", label: "🍽️ 食碗卡槽" },
    { value: "drawer", label: "🗄️ 抽屉收纳" },
];

const WOODS: { value: WoodType; label: string; color: string }[] = [
    { value: "oak", label: "橡木", color: "bg-amber-600" },
    { value: "walnut", label: "胡桃木", color: "bg-amber-900" },
    { value: "pine", label: "松木", color: "bg-yellow-300" },
    { value: "cherry", label: "樱桃木", color: "bg-red-800" },
    { value: "bamboo", label: "竹材", color: "bg-lime-400" },
    { value: "birch", label: "白桦木", color: "bg-orange-100" },
];

export default function PetFurnitureForm({
    formData,
    onChange,
    onSubmit,
    isLoading,
}: PetFurnitureFormProps) {
    const updateField = <K extends keyof FormData>(
        key: K,
        value: FormData[K],
    ) => {
        onChange({ ...formData, [key]: value });
    };

    const toggleAddon = (addon: Addon) => {
        const newAddons = formData.addons.includes(addon)
            ? formData.addons.filter((a) => a !== addon)
            : [...formData.addons, addon];
        updateField("addons", newAddons);
    };

    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto space-y-6 pr-2 pb-4 custom-scrollbar">
                {/* 宠物类型 */}
                <section>
                    <label className="block text-sm font-semibold text-stone-700 mb-3">
                        宠物类型
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        {(["cat", "dog"] as PetType[]).map((type) => (
                            <button
                                key={type}
                                type="button"
                                onClick={() => updateField("petType", type)}
                                className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                                    formData.petType === type
                                        ? "border-amber-500 bg-amber-50 shadow-md shadow-amber-100"
                                        : "border-stone-200 bg-white hover:border-stone-300 hover:shadow-sm"
                                }`}
                            >
                                {type === "cat" ? (
                                    <Cat
                                        className={`w-8 h-8 ${
                                            formData.petType === type
                                                ? "text-amber-600"
                                                : "text-stone-400"
                                        }`}
                                    />
                                ) : (
                                    <Dog
                                        className={`w-8 h-8 ${
                                            formData.petType === type
                                                ? "text-amber-600"
                                                : "text-stone-400"
                                        }`}
                                    />
                                )}
                                <span
                                    className={`text-sm font-medium ${
                                        formData.petType === type
                                            ? "text-amber-700"
                                            : "text-stone-500"
                                    }`}
                                >
                                    {type === "cat" ? "猫咪" : "狗狗"}
                                </span>
                                {formData.petType === type && (
                                    <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-500" />
                                )}
                            </button>
                        ))}
                    </div>
                </section>

                {/* 基础形态 */}
                <section>
                    <label className="block text-sm font-semibold text-stone-700 mb-3">
                        基础形态
                    </label>
                    <div className="relative">
                        <select
                            value={formData.baseShape}
                            onChange={(e) =>
                                updateField(
                                    "baseShape",
                                    e.target.value as BaseShape,
                                )
                            }
                            className="w-full appearance-none bg-white border-2 border-stone-200 rounded-xl px-4 py-3 pr-10 text-sm text-stone-700 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 transition-all cursor-pointer"
                        >
                            {BASE_SHAPES.map((shape) => (
                                <option key={shape.value} value={shape.value}>
                                    {shape.label} — {shape.desc}
                                </option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                    </div>
                </section>

                {/* 附加结构 */}
                <section>
                    <label className="block text-sm font-semibold text-stone-700 mb-3">
                        附加结构{" "}
                        <span className="text-stone-400 font-normal">
                            （可多选）
                        </span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                        {ADDONS.map((addon) => (
                            <label
                                key={addon.value}
                                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border-2 cursor-pointer transition-all duration-150 text-sm select-none ${
                                    formData.addons.includes(addon.value)
                                        ? "border-amber-400 bg-amber-50 text-amber-800"
                                        : "border-stone-200 bg-white text-stone-600 hover:border-stone-300"
                                }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={formData.addons.includes(
                                        addon.value,
                                    )}
                                    onChange={() => toggleAddon(addon.value)}
                                    className="sr-only"
                                />
                                <div
                                    className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                                        formData.addons.includes(addon.value)
                                            ? "bg-amber-500 border-amber-500"
                                            : "border-stone-300 bg-white"
                                    }`}
                                >
                                    {formData.addons.includes(addon.value) && (
                                        <svg
                                            className="w-3 h-3 text-white"
                                            viewBox="0 0 12 12"
                                            fill="none"
                                        >
                                            <path
                                                d="M2 6L5 9L10 3"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    )}
                                </div>
                                <span>{addon.label}</span>
                            </label>
                        ))}
                    </div>
                </section>

                {/* 木材偏好 */}
                <section>
                    <label className="block text-sm font-semibold text-stone-700 mb-3">
                        木材偏好
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                        {WOODS.map((wood) => (
                            <button
                                key={wood.value}
                                type="button"
                                onClick={() =>
                                    updateField("woodType", wood.value)
                                }
                                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                                    formData.woodType === wood.value
                                        ? "border-amber-500 bg-amber-50 shadow-sm"
                                        : "border-stone-200 bg-white hover:border-stone-300"
                                }`}
                            >
                                <div
                                    className={`w-8 h-8 rounded-full ${wood.color} border border-stone-200 shadow-inner`}
                                />
                                <span
                                    className={`text-xs font-medium ${
                                        formData.woodType === wood.value
                                            ? "text-amber-700"
                                            : "text-stone-500"
                                    }`}
                                >
                                    {wood.label}
                                </span>
                            </button>
                        ))}
                    </div>
                </section>

                {/* 补充要求 */}
                <section>
                    <label className="block text-sm font-semibold text-stone-700 mb-3">
                        补充要求{" "}
                        <span className="text-stone-400 font-normal">
                            （用大白话描述）
                        </span>
                    </label>
                    <textarea
                        value={formData.customPrompt}
                        onChange={(e) =>
                            updateField("customPrompt", e.target.value)
                        }
                        placeholder="例如：我想要一个能放在客厅角落的猫窝，要有两层，上面可以躺着晒太阳，下面可以钻进去睡觉，整体风格偏日式简约..."
                        rows={4}
                        className="w-full bg-white border-2 border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-700 placeholder:text-stone-400 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 transition-all resize-none"
                    />
                </section>
            </div>

            {/* 生成按钮 */}
            <div className="pt-4 border-t border-stone-200">
                <button
                    onClick={onSubmit}
                    disabled={isLoading}
                    className={`w-full py-3.5 rounded-xl text-sm font-semibold transition-all duration-300 cursor-pointer ${
                        isLoading
                            ? "bg-stone-300 text-stone-500 cursor-not-allowed"
                            : "bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 shadow-lg shadow-amber-200 hover:shadow-xl hover:shadow-amber-300 active:scale-[0.98]"
                    }`}
                >
                    {isLoading ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg
                                className="w-4 h-4 animate-spin"
                                viewBox="0 0 24 24"
                                fill="none"
                            >
                                <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                />
                                <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                                />
                            </svg>
                            AI 正在设计中...
                        </span>
                    ) : (
                        "✨ 生成家具设计"
                    )}
                </button>
            </div>
        </div>
    );
}
