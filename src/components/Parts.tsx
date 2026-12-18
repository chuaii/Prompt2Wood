import { useEffect, useRef } from "react";
import { Layers, X, Check, ScanLine } from "lucide-react";
import { blank, cutNote, type Board, woods } from "@/lib/furniture";
import { render, home } from "@/lib/renderer";
import type { WoodType } from "@/types";

function Preview({ board, wood, detail = false }: { board: Board; wood: WoodType; detail?: boolean }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const [width, height, depth] = board.span;
        const camera = { ...home, yaw: board.normal === 0 ? 1.07 : .48, pitch: board.normal === 1 ? .54 : .26, zoom: detail ? .87 : .95 };
        const draw = () => render(canvas.current!, [{ ...board, origin: [0, 0, 0] }], { width, height, depth, thickness: blank(board)[2] }, wood, camera, 1, -1, false, "thumb");
        const observer = new ResizeObserver(draw);
        observer.observe(canvas.current!);
        return () => observer.disconnect();
    }, [board, wood, detail]);
    return <canvas ref={canvas} aria-hidden="true" />;
}
export default function Parts({ parts, wood, step, selected, select, hover }: {
    parts: Board[]; wood: WoodType; step: number; selected: number; select: (n: number) => void; hover: (n: number) => void;
}) {
    const active = parts[selected];
    const area = parts.reduce((sum, b) => sum + blank(b)[0] * blank(b)[1], 0) / 1e6;
    return <aside className="parts panel">
        <h2><Layers />板件清单 <span>{parts.length} 件</span></h2>
        <div className="items" onMouseLeave={() => hover(-1)}>
            {parts.map((b, i) =>
                <button key={b.name} aria-pressed={selected === i} className={step < parts.length && Math.floor(step) === i ? "current" : ""}
                    onClick={() => select(selected === i ? -1 : i)} onMouseEnter={() => hover(i)} onBlur={() => hover(-1)}>
                    <span className="index">{String(i + 1).padStart(2, "0")}</span>
                    <Preview board={b} wood={wood} />
                    <span className="board-info"><strong>{b.name}</strong><small>{blank(b).join(" × ")}</small></span>
                    {i < Math.floor(step) && step < parts.length ? <Check /> : <span className="qty">×1</span>}
                </button>
            )}
        </div>
        {active ? <section className="detail">
            <h3>{active.name}<button aria-label="关闭板件详情" onClick={() => select(-1)}><X /></button></h3>
            <Preview board={active} wood={wood} detail />
            <b>{blank(active).join(" × ")} mm</b>
            {active.cut && <p>{cutNote(active)}</p>}
        </section> : <section className="summary">
            <h3><ScanLine />用料估算</h3>
            <p>木材<span>{woods[wood][0]} · {blank(parts[0])[2]} mm</span></p>
            <p>板材总面积<span>{area.toFixed(2)} m²</span></p>
            <small>尺寸单位为 mm，按毛坯计算，未计锯缝与损耗。</small>
        </section>}
    </aside>;
}
