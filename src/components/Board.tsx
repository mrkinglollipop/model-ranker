import { TIER_META, type LaneId, type Model, type TierId } from "../lib/models.ts";
import { DroppableLane } from "./DroppableLane.tsx";
import { SortableTile } from "./SortableTile.tsx";

type TierRowProps = {
  tier: TierId;
  ids: string[];
  models: Map<string, Model>;
  onEdit: (id: string) => void;
};

export function TierRow({ tier, ids, models, onEdit }: TierRowProps) {
  const meta = TIER_META[tier];

  return (
    <DroppableLane id={tier} items={ids} className="tier-row">
      <div
        className="tier-label"
        style={{ background: meta.color, color: meta.ink }}
        aria-hidden="true"
      >
        {meta.label}
      </div>
      <div className="tier-drop">
        {ids.map((id) => {
          const model = models.get(id);
          if (!model) return null;
          return <SortableTile key={id} model={model} onEdit={onEdit} />;
        })}
      </div>
    </DroppableLane>
  );
}

type PoolProps = {
  ids: string[];
  models: Map<string, Model>;
  onEdit: (id: string) => void;
  onAdd: () => void;
};

export function Pool({ ids, models, onEdit, onAdd }: PoolProps) {
  return (
    <section className="pool">
      <div className="pool-heading">
        <h2>Unranked</h2>
        <p data-export="skip">Drag a tile onto a row. Double-click to edit.</p>
      </div>
      <DroppableLane id={"pool" satisfies LaneId} items={ids} className="pool-drop">
        {ids.map((id) => {
          const model = models.get(id);
          if (!model) return null;
          return <SortableTile key={id} model={model} onEdit={onEdit} />;
        })}
        <button
          type="button"
          className="add-tile"
          onClick={onAdd}
          data-export="skip"
        >
          <span aria-hidden="true">+</span>
          Add
        </button>
      </DroppableLane>
    </section>
  );
}
