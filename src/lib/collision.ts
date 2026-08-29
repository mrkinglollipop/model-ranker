import {
  closestCorners,
  pointerWithin,
  type CollisionDetection,
} from "@dnd-kit/core";
import { isLaneId } from "./models.ts";

export const boardCollision: CollisionDetection = (args) => {
  const pointerHits = pointerWithin(args);
  const overItem = pointerHits.find((hit) => !isLaneId(String(hit.id)));
  if (overItem) return [overItem];
  const overLane = pointerHits.find((hit) => isLaneId(String(hit.id)));
  if (overLane) return [overLane];
  return closestCorners({
    ...args,
    droppableContainers: args.droppableContainers.filter((container) =>
      isLaneId(String(container.id)),
    ),
  });
};
