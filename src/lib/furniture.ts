import type { Addon, BaseShape, PetType, WoodType } from "../types/index.ts";

export type Size = { width: number; depth: number; height: number; thickness: number };
export const limits = { width: [320, 1500], depth: [260, 1000], height: [180, 1600] } as const;
export const thicknesses = [12, 15, 18, 21, 24];
export const extras: Record<Addon, string> = {
    ramp: "斜坡", fence: "围栏", "acrylic-window": "亚克力窗", cushion: "内置软垫", hammock: "吊床",
    "scratching-post": "猫抓柱", "food-bowl-slot": "食碗卡槽", drawer: "抽屉收纳",
};
export const woods: Record<WoodType, [string, string]> = {
    oak: ["橡木", "#deb07c"], walnut: ["胡桃木", "#895d43"], pine: ["松木", "#efc98d"],
    cherry: ["樱桃木", "#bd704f"], bamboo: ["竹材", "#c99b54"], birch: ["白桦木", "#ead5b3"],
};
export const shapes: Record<BaseShape, string> = {
    "semi-enclosed": "半封闭", open: "开放式", tower: "多层塔式", tunnel: "贯通隧道", irregular: "阶梯式",
};

export function preset(pet: PetType, shape: BaseShape): Omit<Size, "thickness"> {
    const [width, depth, height] = {
        "semi-enclosed": [600, 450, 420], open: [650, 450, 220], tower: [580, 450, 960],
        tunnel: [750, 400, 400], irregular: [720, 420, 480],
    }[shape].map(n => pet === "dog" ? Math.round(n * 1.3 / 10) * 10 : n);
    return { width, depth, height };
}

// World axes are width, height and depth. Positive Z faces the entrance.
export type Vec = [number, number, number];
export type Board = {
    name: string;
    origin: Vec;
    span: Vec;
    slide: Vec;
    normal: 0 | 1 | 2;
    cut?: "arch" | "vents";
};
export function blank(b: Board): Vec {
    const [w, h, d] = b.span;
    return b.normal === 1 ? [w, d, h] : b.normal === 0 ? [d, h, w] : [w, h, d];
}
export function openings(b: Board) {
    const [w, h] = blank(b);
    if (b.cut === "arch") {
        const radius = Math.round(Math.min(w * .245, h * .39));
        const height = Math.round(.79 * h);
        return [{ x: w / 2 - radius, y: h - height, width: radius * 2, height, radius }];
    }
    if (b.cut === "vents") {
        const radius = Math.round(Math.min(w * .053, h * .065));
        const height = Math.round(.38 * h);
        return [-1, 0, 1].map(i => ({
            x: Math.round(w * (.5 + i * .17)) - radius, y: Math.round(h * .23),
            width: 2 * radius, height, radius,
        }));
    }
    return [];
}
export function cutNote(b: Board) {
    return openings(b).map(o =>
        `${b.cut === "arch" ? "底边拱门" : "圆头通风孔"} ${o.width}×${o.height} R${o.radius} 左距${o.x} 上距${o.y}`
    ).join(" / ");
}

export function boards(shape: BaseShape, size: Size): Board[] {
    const { width: w, depth: d, height: h, thickness: t } = size;
    const list: Board[] = [];
    const gap = Math.max(w, d, h * .75) * .42;
    const shelf = (name: string, x: number, y: number, width: number, dir: number) =>
        list.push({ name, origin: [x, y, 0], span: [width, t, d], normal: 1, slide: [0, dir * gap, 0] });
    const side = (name: string, x: number, height: number, dir: number, inset = 0, cut?: Board["cut"]) =>
        list.push({ name, origin: [x, t, inset], span: [t, height, d - 2 * inset], normal: 0, slide: [dir * gap * (cut ? 1.52 : 1), 0, 0], cut });
    shelf("底板", 0, 0, w, -1);
    if (shape === "irregular") {
        const mid = Math.floor(w / 2), low = Math.floor(h / 2);
        side("左立板", 0, low - 2 * t, -1);
        side("中立板", mid, h - 2 * t, .2);
        side("右立板", w - t, h - 2 * t, 1);
        shelf("低踏板", 0, low - t, mid, .55);
        shelf("高踏板", mid, h - t, w - mid, 1);
    } else if (shape === "tower") {
        const mid = Math.floor(h / 2);
        const reach = Math.floor(w * .66);
        side("左立板", 0, mid - 2 * t, -1);
        side("右立板", w - t, h - 2 * t, 1);
        shelf("中层板", 0, mid - t, reach, .22);
        list.push({ name: "上层立板", origin: [w - reach, mid, 0], span: [t, h - mid - t, d], normal: 0, slide: [-gap * .62, gap * .36, 0] });
        shelf("顶板", w - reach, h - t, reach, 1);
    } else {
        const house = shape === "semi-enclosed";
        const open = shape === "open";
        const rim = house ? Math.floor(t * .65) : 0;
        const wallH = h - (open ? t : 2 * t);
        const inset = shape === "tunnel" ? 0 : t + rim;
        const end = (front: boolean) => list.push({
            name: front ? "前面板" : "背板", normal: 2, origin: [rim, t, front ? d - rim - t : rim],
            span: [w - 2 * rim, front && open ? Math.round(wallH * .38) : wallH, t],
            slide: [0, 0, (front ? 1 : -1) * gap * 1.25], cut: front && house ? "arch" : undefined,
        });
        if (inset) end(false);
        side("左侧板", rim, wallH, -1, inset, open ? undefined : "vents");
        side("右侧板", w - t - rim, wallH, 1, inset, open ? undefined : "vents");
        if (inset) end(true);
        if (!open) shelf("顶板", 0, h - t, w, 1);
    }
    return list;
}
export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
export function atStep(board: Board, index: number, step: number): Vec {
    const u = clamp(index + 1 - step, 0, 1);
    return board.origin.map((v, i) => v + board.slide[i] * u * u * (3 - 2 * u)) as Vec;
}

export function cutList(parts: Board[], wood: WoodType) {
    const rows = parts.map((b, i) => [i + 1, b.name, woods[wood][0], ...blank(b), 1, cutNote(b)]);
    return "\uFEFF序号,板件,材质,板面横向(mm),板面纵向(mm),厚度(mm),数量,开孔参考(mm)\r\n" +
        rows.map(row => row.join(",")).join("\r\n");
}
