import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Model } from "../lib/models.ts";
import { TileFace } from "./TileFace.tsx";

type SortableTileProps = {
  model: Model;
  onEdit: (id: string) => void;
};

export function SortableTile({ model, onEdit }: SortableTileProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: model.id });

  return (
    <article
      ref={setNodeRef}
      className="tile"
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.35 : 1,
        zIndex: isDragging ? 2 : 1,
      }}
      {...attributes}
      {...listeners}
      onDoubleClick={() => onEdit(model.id)}
      aria-label={model.name}
    >
      <TileFace model={model} dragging={isDragging} />
    </article>
  );
}
