"use client";

import { Cat, Check, ChevronDown, Dog, SlidersHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { clamp, limits, preset, shapes, thicknesses, woods, type Size } from "@/lib/furniture";
import { grain } from "@/lib/grain";
import type { BaseShape, PetType, WoodType } from "@/types";

export type Design = Size & { petType: PetType; baseShape: BaseShape; woodType: WoodType };
export const defaultDesign: Design = {
    petType: "cat", baseShape: "semi-enclosed", woodType: "oak", thickness: 18,
    ...preset("cat", "semi-enclosed"),
};

function Swatch({ wood }: { wood: WoodType }) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const ctx = ref.current!.getContext("2d")!;
        ctx.drawImage(grain(wood), 28, 105, 510, 230, 0, 0, 210, 94);
    }, [wood]);
    return <canvas width="210" height="94" ref={ref} style={{ background: woods[wood][1] }} />;
}

function LengthField({ field, value, update }: { field: keyof typeof limits; value: number; update: (n: number) => void }) {
    const [draft, setDraft] = useState(String(value));
    useEffect(() => setDraft(String(value)), [value]);
    const [min, max] = limits[field];
    function commit() {
        const n = draft ? clamp(Math.round(Number(draft)), min, max) : value;
        setDraft(String(n));
        if (n !== value) update(n);
    }
    return <label className="length">
        <span>{{ width: "宽", depth: "深", height: "高" }[field]}</span>
        <input aria-label={{ width: "宽度", depth: "深度", height: "高度" }[field]} inputMode="numeric"
            title={`${min}–${max} mm`} value={draft} onFocus={e => e.target.select()}
            onChange={e => {
                const s = e.target.value;
                if (!/^\d{0,4}$/.test(s)) return;
                setDraft(s);
                if (+s >= min && +s <= max) update(+s);
            }} onBlur={commit} onKeyDown={e => {
                if (e.key === "Enter") e.currentTarget.blur();
                if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                    e.preventDefault();
                    update(clamp(value + (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 10 : 1), min, max));
                }
            }} />
    </label>;
}

export default function PetFurnitureForm({ design, onChange }: { design: Design; onChange: (design: Design) => void }) {
    const { baseShape, petType, woodType, thickness } = design;
    function choose(petType: PetType, baseShape: BaseShape) {
        if (petType !== design.petType || baseShape !== design.baseShape)
            onChange({ ...design, petType, baseShape, ...preset(petType, baseShape) });
    }
    return <aside className="settings panel">
        <h2><SlidersHorizontal />设计参数</h2>
        <section>
            <h3>宠物类型</h3>
            <div className="pet">
                <button aria-pressed={petType === "cat"} onClick={() => choose("cat", baseShape)}><Cat />猫咪</button>
                <button aria-pressed={petType === "dog"} onClick={() => choose("dog", baseShape)}><Dog />狗狗</button>
            </div>
        </section>
        <section>
            <h3>家具款式</h3>
            <div className="shape">
                <select aria-label="家具款式" value={baseShape} onChange={e => choose(petType, e.target.value as BaseShape)}>
                    {(Object.keys(shapes) as BaseShape[]).map(s =>
                        <option key={s} value={s}>{shapes[s]}{s === "tunnel" ? "" : s === "irregular" ? "踏台" : s === "tower" ? "爬架" : (petType === "cat" ? "猫" : "狗") + (s === "open" ? "床" : "屋")}</option>)}
                </select>
                <ChevronDown />
            </div>
        </section>
        <section className="divider">
            <h3>成品尺寸 <small>mm</small></h3>
            <div className="lengths">
                {(["width", "depth", "height"] as const).map(field =>
                    <LengthField key={field} field={field} value={design[field]} update={v => onChange({ ...design, [field]: v })} />)}
            </div>
        </section>
        <section>
            <h3>板材厚度 <small>mm</small></h3>
            <div className="thickness">
                {thicknesses.map(n => <button key={n} aria-pressed={thickness === n} onClick={() => onChange({ ...design, thickness: n })}>{n}</button>)}
            </div>
        </section>
        <section className="divider">
            <h3>木材选择</h3>
            <div className="woods">
                {(Object.keys(woods) as WoodType[]).map(wood =>
                    <button key={wood} aria-pressed={wood === woodType} onClick={() => onChange({ ...design, woodType: wood })}>
                        <Swatch wood={wood} />{wood === woodType && <Check />}
                        {woods[wood][0]}
                    </button>)}
            </div>
        </section>
    </aside>;
}
