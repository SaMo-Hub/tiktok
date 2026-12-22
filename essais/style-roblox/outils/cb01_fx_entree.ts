// Entrée esbuild de outils/cb01_fx.mjs : images (de la vidéo finale) des effets posés par ffmpeg (aberration chromatique, glitch).
import {JALONS, MT, T_FIN} from "../src/t4/CostardHorloge";
const T0 = Math.max(0, MT[0].debut - 0.03);
const f = (t: number) => Math.round((t - T0) * 30);
const out = {t0: T0, fin: T_FIN, images: Math.round((T_FIN - T0) * 30), aberr: [] as {f0: number; n: number; plan: string}[], glitch: [] as {f0: number; n: number; plan: string}[]};
for (const j of JALONS) {
	if (j.fx?.aberr) out.aberr.push({f0: f(j.t), n: j.fx.aberr, plan: j.n});
	if (j.fx?.glitch) out.glitch.push({f0: f(j.t + j.fx.glitch[0]), n: j.fx.glitch[1], plan: j.n});
}
console.log(JSON.stringify(out));
