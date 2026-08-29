import type { CSSProperties } from "react";
import type { Model } from "../lib/models.ts";

type TileFaceProps = {
  model: Model;
  dragging?: boolean;
};

export function TileFace({ model, dragging = false }: TileFaceProps) {
  return (
    <div
      className={`tile-face${dragging ? " is-dragging" : ""}`}
      title={model.name}
    >
      <Mark model={model} />
      <span className="tile-name">{model.shortName}</span>
    </div>
  );
}

function Mark({ model }: { model: Model }) {
  const style: CSSProperties = {
    background: model.accent,
    color: model.ink,
  };

  if (model.logoUrl) {
    return (
      <span className="tile-mark tile-mark-img" style={style}>
        <img
          src={model.logoUrl}
          alt=""
          draggable={false}
          onError={(event) => {
            event.currentTarget.style.display = "none";
            const sibling = event.currentTarget.nextElementSibling;
            if (sibling instanceof HTMLElement) sibling.hidden = false;
          }}
        />
        <span className="tile-initials" hidden>
          {model.initials}
        </span>
      </span>
    );
  }

  return (
    <span className="tile-mark" style={style}>
      <span className="tile-initials">{model.initials}</span>
    </span>
  );
}
