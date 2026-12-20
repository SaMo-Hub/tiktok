import { GripVertical, Trash2 } from "lucide-react";
import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import type { ItemIdee } from "@shared/types";
import { Balayable, Carte } from "../../ui";
import { cx } from "../../lib/cx";
import { sansMarkdown } from "../atelier/aide";

function Texte({ item }: { item: ItemIdee }) {
  return (
    <>
      <span className="line-clamp-2 text-corps font-semibold [overflow-wrap:anywhere]">{item.titre}</span>
      {item.angle && <span className="mt-0.5 line-clamp-2 text-corps-2 text-texte-2 [overflow-wrap:anywhere]">{sansMarkdown(item.angle)}</span>}
    </>
  );
}

/** Ligne « à faire » : toucher = actions, glisser la poignée = ordre, balayer à gauche = supprimer. */
export function LigneAFaire({ item, onSupprimer, onOuvrir }: { item: ItemIdee; onSupprimer: () => void; onOuvrir: () => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.titre });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition: isDragging ? undefined : transition }}
      className={cx("relative", isDragging && "z-30 [&>div]:shadow-flottante")}
    >
      <Balayable actions={[{ id: "supprimer", libelle: "Supprimer", icone: <Trash2 size={20} aria-hidden />, ton: "danger", onClick: onSupprimer }]}>
        <div className="flex items-center rounded-carte border border-ligne bg-surface">
          <button type="button" onClick={onOuvrir} className="min-w-0 flex-1 py-3 pl-4 text-left active:opacity-70">
            <Texte item={item} />
          </button>
          <button
            type="button"
            ref={setActivatorNodeRef}
            aria-label={`Déplacer « ${item.titre} »`}
            {...attributes}
            {...listeners}
            className="flex size-11 shrink-0 touch-none items-center justify-center self-stretch text-texte-3 active:text-texte-2"
          >
            <GripVertical size={20} aria-hidden />
          </button>
        </div>
      </Balayable>
    </div>
  );
}

/** Même ligne sans geste (liste verrouillée, ou titre en cours de création). */
export function LigneFixe({ item, ton }: { item: ItemIdee; ton?: "attenue" }) {
  return (
    <Carte className={cx("py-3", ton === "attenue" && "opacity-60")}>
      <Texte item={item} />
    </Carte>
  );
}
