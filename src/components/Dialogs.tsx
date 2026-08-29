import { useEffect, useId, useRef } from "react";

type ModelModalProps = {
  mode: "add" | "edit";
  name: string;
  logoUrl: string;
  onName: (value: string) => void;
  onLogoUrl: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
  onDelete?: () => void;
  error: string | null;
};

export function ModelModal({
  mode,
  name,
  logoUrl,
  onName,
  onLogoUrl,
  onSave,
  onCancel,
  onDelete,
  error,
}: ModelModalProps) {
  const titleId = useId();
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
    nameRef.current?.select();
  }, []);

  return (
    <div className="overlay" onMouseDown={onCancel}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 id={titleId}>{mode === "add" ? "Add a model" : "Edit model"}</h2>
        <label>
          Name
          <input
            ref={nameRef}
            type="text"
            value={name}
            onChange={(event) => onName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") onSave();
              if (event.key === "Escape") onCancel();
            }}
            placeholder="GLM 5.4 Flash"
            autoComplete="off"
          />
        </label>
        <label>
          Logo URL
          <input
            type="url"
            value={logoUrl}
            onChange={(event) => onLogoUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") onSave();
              if (event.key === "Escape") onCancel();
            }}
            placeholder="https://… (optional)"
            autoComplete="off"
          />
        </label>
        <p className="hint">
          Leave the URL blank if a colored mark is enough.
        </p>
        {error ? <p className="error">{error}</p> : null}
        <div className="modal-actions">
          {onDelete ? (
            <button type="button" className="btn danger" onClick={onDelete}>
              Delete
            </button>
          ) : (
            <span />
          )}
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn primary" onClick={onSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

type ConfirmDialogProps = {
  title: string;
  body: string;
  confirmLabel: string;
  extraLabel?: string;
  selectable?: boolean;
  onConfirm: () => void;
  onExtra?: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  extraLabel,
  selectable = false,
  onConfirm,
  onExtra,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();

  return (
    <div className="overlay" onMouseDown={onCancel}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 id={titleId}>{title}</h2>
        {selectable ? (
          <textarea
            className="share-url"
            readOnly
            value={body}
            rows={4}
            onFocus={(event) => event.currentTarget.select()}
          />
        ) : (
          <p className="confirm-body">{body}</p>
        )}
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
          {onExtra && extraLabel ? (
            <button type="button" className="btn danger" onClick={onExtra}>
              {extraLabel}
            </button>
          ) : null}
          <button type="button" className="btn primary" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
