import { useDroppable } from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy } from "@dnd-kit/sortable";
import type { ReactNode } from "react";
import type { LaneId } from "../lib/models.ts";

type DroppableLaneProps = {
  id: LaneId;
  items: string[];
  className: string;
  children: ReactNode;
};

export function DroppableLane({
  id,
  items,
  className,
  children,
}: DroppableLaneProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`${className}${isOver ? " is-over" : ""}`}
      data-lane={id}
    >
      <SortableContext items={items} strategy={rectSortingStrategy}>
        {children}
      </SortableContext>
    </div>
  );
}
