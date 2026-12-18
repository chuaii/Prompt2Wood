import { woods } from "./furniture";
import type { WoodType } from "@/types";

// One deterministic, cached texture per timber. Stretch the noise along the grain.
const cache = new Map<WoodType, HTMLCanvasElement>();
export function grain(wood: WoodType) {
    const cached = cache.get(wood);
    if (cached) return cached;
    const tile = document.createElement("canvas");
    const w = tile.width = 960, h = tile.height = 640;
    const ctx = tile.getContext("2d")!;
    const image = ctx.createImageData(w, h);
    const rgb = parseInt(woods[wood][1].slice(1), 16);
    let seed = rgb;
    function random() {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296 - .5;
    }
    const values = Float32Array.from({ length: 65536 }, random);
    function noise(x: number, y: number) {
        const a = Math.floor(x), b = Math.floor(y);
        const i = (a + b * 179) & 65535;
        const dx = x - a, dy = y - b;
        const u = dx * dx * (3 - 2 * dx), v = dy * dy * (3 - 2 * dy);
        return (values[i] * (1 - u) + values[(i + 1) & 65535] * u) * (1 - v)
            + (values[(i + 179) & 65535] * (1 - u) + values[(i + 180) & 65535] * u) * v;
    }
    const contrast = wood === "birch" ? .57 : wood === "walnut" ? 1.23 : 1;
    const bamboo = wood === "bamboo";
    for (let y = 0; y < h; y++) {
        const plank = Math.floor(y / (bamboo ? 19 : 137));
        for (let x = 0; x < w; x++) {
            const warp = bamboo ? 0 : 36 * noise(x / 340, y / 110) + 6 * noise(x / 150, y / 42);
            const z = y + warp + plank * 123;
            const ring = z * .69 + 4 * noise(x / 300, z / 40) + .42 * noise(x / 18, z / 4);
            const pores = Math.pow(.5 + .5 * Math.cos(ring), 6);
            const tint = noise(x / 270, z / 23) * 20 + noise(x / 124, z / 4) * 17 + noise(x / 35, z * 1.2) * 19
                + noise(x / 7, z * 2) * 14 + random() * 11 + values[plank] * 14
                - pores * (13 + noise(x / 18, z / 7) * 22) + 3;
            const offset = (y * w + x) * 4;
            image.data[offset] = (rgb >> 16) + contrast * tint * .82;
            image.data[offset + 1] = ((rgb >> 8) & 255) + contrast * tint;
            image.data[offset + 2] = (rgb & 255) + contrast * tint * .96;
            image.data[offset + 3] = 255;
        }
    }
    ctx.putImageData(image, 0, 0);
    cache.set(wood, tile);
    return tile;
}
