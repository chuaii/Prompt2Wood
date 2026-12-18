"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, RotateCcw, Sparkles } from "lucide-react";
import PetFurnitureForm, { defaultDesign, type Design } from "@/components/PetFurnitureForm";
import Parts from "@/components/Parts";
import Stage from "@/components/Stage";
import ResultDisplay from "@/components/ResultDisplay";
import { boards, cutList } from "@/lib/furniture";

export default function Home() {
    const [design, setDesign] = useState(defaultDesign);
    const parts = useMemo(() => boards(design.baseShape, design), [design]);
    const [step, setStep] = useState(parts.length);
    const [playing, setPlaying] = useState(false);
    const [speed, setSpeed] = useState(1);
    const [selected, select] = useState(-1);
    const [hovered, hover] = useState(-1);
    const [reset, setReset] = useState(0);
    const dialog = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        if (!playing) return;
        if (step >= parts.length) { setPlaying(false); return; }
        let last = performance.now(), frame: number;
        const tick = (now: number) => {
            const delta = Math.max(0, Math.min(60, now - last));
            last = now;
            setStep(prev => Math.min(parts.length, prev + delta * speed / 1200));
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [playing, speed, parts.length, step >= parts.length]);

    function seek(n: number) {
        setPlaying(false); setStep(n); select(-1); hover(-1);
    }
    function change(next: Design) {
        if (design.baseShape !== next.baseShape || design.petType !== next.petType) seek(boards(next.baseShape, next).length);
        setDesign(next);
    }
    function download() {
        const url = URL.createObjectURL(new Blob([cutList(parts, design.woodType)], { type: "text/csv;charset=utf-8" }));
        const link = document.createElement("a");
        link.href = url; link.download = `Prompt2Wood-${design.width}x${design.depth}x${design.height}.csv`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    return <main>
        <header>
            <svg className="mark" viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
                <path d="M2 11 20 1l18 10-18 10Z M2 15l16 9v6L2 21zm0 10 16 9v6L2 31zM22 24l16-9v6l-16 9zm0 10 16-9v6l-16 9z" />
            </svg>
            <h1>Prompt<span>2</span>Wood</h1>
            <span className="subtitle">宠物家具设计台</span>
            <nav>
                <button title="重置设计" onClick={() => {
                    change(defaultDesign); seek(boards(defaultDesign.baseShape, defaultDesign).length);
                    setSpeed(1); setReset(n => n + 1);
                }}><RotateCcw /><span>重置</span></button>
                <button className="ai" onClick={() => { setPlaying(false); dialog.current?.showModal() }}><Sparkles />AI 效果图</button>
                <button className="primary" onClick={download}><Download />导出清单</button>
            </nav>
        </header>
        <div className="workspace">
            <PetFurnitureForm design={design} onChange={change} />
            <Stage key={reset} {...{ design, parts, step, seek, playing, speed, setSpeed, selected, select }} highlight={hovered}
                play={() => {
                    if (step === parts.length) setStep(0);
                    select(-1); hover(-1); setPlaying(!playing);
                }} />
            <Parts {...{ parts, step, selected, select, hover }} wood={design.woodType} />
        </div>
        <dialog ref={dialog}>
            <ResultDisplay design={design} close={() => dialog.current?.close()} />
        </dialog>
    </main>;
}
