// AUDIT DES TAILLES — liste les plans où le plus grand personnage est petit à l'écran (hauteur en % de l'image),
// pour repérer les cadrages trop larges. Composition `AuditTailles` (une image de texte).
import React from "react";
import {AbsoluteFill} from "remotion";
import {LIGNES, ancre, camA, projeter} from "./Scene";
import {PX2} from "./Essai";
import {PLANS2} from "./Film2";

export const mesures = () => {
	const debuts = PLANS2.map((p) => ancre(p.l, p.mot, p.occ)), fin = LIGNES[LIGNES.length - 1].fin;
	return PLANS2.map((p, j) => {
		const d = (debuts[j + 1] ?? fin) - debuts[j], t = d * 0.66, dx = p.dx ? p.dx(t) : 0, cam = camA(p.cam, 0.66, dx);
		const corps = (p.acteurs?.(t) ?? []).filter((a) => !a.teteSeule);
		const h = Math.max(0, ...corps.map((a) => (projeter(cam, [a.pos[0] + dx, a.pos[1], a.pos[2]]).u / PX2) * a.s * 520 / 1080));
		return {j, l: p.l, t: debuts[j], n: corps.length, h};
	});
};
export const AuditTailles: React.FC = () => {
	const m = mesures().filter((x) => x.n > 0 && x.h < 0.3);
	return (<AbsoluteFill style={{background: "#fff", padding: 30, fontFamily: "monospace", fontSize: 21, columnCount: 5, lineHeight: 1.25}}>
		<div style={{fontWeight: 700}}>{m.length} plans &lt; 30 % sur {PLANS2.length}</div>
		{m.map((x) => <div key={x.j} style={{color: x.h < 0.18 ? "#c00" : "#000"}}>{x.j} l{x.l} {x.t.toFixed(0)}s {Math.round(x.h * 100)}%</div>)}
	</AbsoluteFill>);
};
/** Instants de début de chaque plan (secondes), pour `pipeline/glitchs.py` : `AuditCoupes` les affiche en JSON. */
export const AuditCoupes: React.FC = () => <AbsoluteFill style={{background: "#fff", fontSize: 9, fontFamily: "monospace", padding: 6, wordBreak: "break-all"}}>{JSON.stringify(mesures().map((x) => +x.t.toFixed(3)))}</AbsoluteFill>;
