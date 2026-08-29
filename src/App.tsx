import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pool, TierRow } from "./components/Board.tsx";
import { ConfirmDialog, ModelModal } from "./components/Dialogs.tsx";
import { TileFace } from "./components/TileFace.tsx";
import { boardCollision } from "./lib/collision.ts";
import { downloadBoardPng } from "./lib/exportPng.ts";
import {
  TIERS,
  newCustomModel,
  type AppState,
  type Model,
} from "./lib/models.ts";
import { dumpState, loadState, STORAGE_KEY } from "./lib/persistence.ts";
import {
  buildShareUrl,
  fromCompactShare,
  shareParamFromLocation,
  stripShareSearch,
} from "./lib/share.ts";
import {
  deleteModel,
  findLane,
  hasCustomModels,
  modelMap,
  moveToLane,
  reorderInLane,
  resetToDefault,
  upsertModel,
} from "./lib/state.ts";

type ModalState =
  | { kind: "closed" }
  | { kind: "add"; name: string; logoUrl: string; error: string | null }
  | {
      kind: "edit";
      id: string;
      name: string;
      logoUrl: string;
      error: string | null;
    };

type ConfirmState =
  | { kind: "closed" }
  | { kind: "reset" }
  | { kind: "share"; url: string };

function initialState(): AppState {
  if (typeof window === "undefined") return loadState(null);
  const fromUrl = shareParamFromLocation(window.location.search);
  if (fromUrl) {
    const hydrated = fromCompactShare(fromUrl);
    window.localStorage.setItem(STORAGE_KEY, dumpState(hydrated));
    const next = `${window.location.pathname}${stripShareSearch(window.location.search)}${window.location.hash}`;
    window.history.replaceState({}, "", next);
    return hydrated;
  }
  return loadState(window.localStorage.getItem(STORAGE_KEY));
}

export default function App() {
  const [state, setState] = useState<AppState>(initialState);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>({ kind: "closed" });
  const [confirm, setConfirm] = useState<ConfirmState>({ kind: "closed" });
  const [flash, setFlash] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  const models = useMemo(() => modelMap(state.models), [state.models]);
  const activeModel = activeId ? models.get(activeId) : undefined;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, dumpState(state));
  }, [state]);

  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(null), 2200);
    return () => window.clearTimeout(timer);
  }, [flash]);

  function handleDragStart(event: DragStartEvent): void {
    setActiveId(String(event.active.id));
  }

  function handleDragOver(event: DragOverEvent): void {
    const { active, over } = event;
    if (!over) return;
    const activeItemId = String(active.id);
    const overId = String(over.id);
    setState((prev) => {
      const from = findLane(prev.layout, activeItemId);
      const to = findLane(prev.layout, overId);
      if (!from || !to || from === to) return prev;
      return { ...prev, layout: moveToLane(prev.layout, activeItemId, to, overId) };
    });
  }

  function handleDragEnd(event: DragEndEvent): void {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;
    const activeItemId = String(active.id);
    const overId = String(over.id);
    setState((prev) => {
      const from = findLane(prev.layout, activeItemId);
      const to = findLane(prev.layout, overId);
      if (!from || !to) return prev;
      if (from !== to) {
        return { ...prev, layout: moveToLane(prev.layout, activeItemId, to, overId) };
      }
      const fromIndex = prev.layout[from].indexOf(activeItemId);
      const toIndex =
        overId === from ? prev.layout[from].length - 1 : prev.layout[from].indexOf(overId);
      if (fromIndex < 0 || toIndex < 0) return prev;
      return {
        ...prev,
        layout: reorderInLane(prev.layout, from, fromIndex, toIndex),
      };
    });
  }

  function openAdd(): void {
    setModal({ kind: "add", name: "", logoUrl: "", error: null });
  }

  function openEdit(id: string): void {
    const model = models.get(id);
    if (!model) return;
    setModal({
      kind: "edit",
      id,
      name: model.name,
      logoUrl: model.logoUrl ?? "",
      error: null,
    });
  }

  function saveModal(): void {
    if (modal.kind === "closed") return;
    const name = modal.name.trim();
    if (!name) {
      setModal({ ...modal, error: "Name it first." });
      return;
    }
    const logoUrl = modal.logoUrl.trim();
    if (logoUrl && !/^https?:\/\//i.test(logoUrl)) {
      setModal({ ...modal, error: "Logo URL needs http or https, or leave it blank." });
      return;
    }
    const url = logoUrl || null;
    if (modal.kind === "add") {
      setState((prev) => upsertModel(prev, newCustomModel({ name, logoUrl: url })));
      setModal({ kind: "closed" });
      return;
    }
    const existing = models.get(modal.id);
    if (!existing) {
      setModal({ kind: "closed" });
      return;
    }
    const next: Model = {
      ...existing,
      name,
      shortName: name,
      logoUrl: url,
    };
    setState((prev) => upsertModel(prev, next));
    setModal({ kind: "closed" });
  }

  async function copyShareLink(): Promise<void> {
    const url = buildShareUrl(window.location.origin, window.location.pathname, state);
    try {
      await navigator.clipboard.writeText(url);
      setFlash("Link copied.");
    } catch {
      setConfirm({ kind: "share", url });
    }
  }

  async function exportPng(): Promise<void> {
    const node = boardRef.current;
    if (!node) return;
    try {
      await downloadBoardPng(node);
      setFlash("PNG downloaded.");
    } catch {
      setFlash("Couldn't snapshot the board.");
    }
  }

  return (
    <div className="page">
      <DndContext
        sensors={sensors}
        collisionDetection={boardCollision}
        autoScroll={false}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div className="shell">
          <div ref={boardRef} className="export-root">
            <header className="masthead">
              <div>
                <h1>King Lollipop's ranking</h1>
                <p className="subtitle">my opinion, not a benchmark</p>
              </div>
              <p className="byline">Matt Schwartz · @MrKingLollipop</p>
              <div className="controls" data-export="skip">
                <button type="button" className="btn" onClick={() => setConfirm({ kind: "reset" })}>
                  Reset
                </button>
                <button type="button" className="btn" onClick={() => void copyShareLink()}>
                  Copy link
                </button>
                <button type="button" className="btn" onClick={() => void exportPng()}>
                  PNG
                </button>
              </div>
            </header>

            <div className="board" role="list" aria-label="Tiers">
              {TIERS.map((tier) => (
                <TierRow
                  key={tier}
                  tier={tier}
                  ids={state.layout[tier]}
                  models={models}
                  onEdit={openEdit}
                />
              ))}
            </div>

            <Pool
              ids={state.layout.pool}
              models={models}
              onEdit={openEdit}
              onAdd={openAdd}
            />
          </div>
        </div>

        <DragOverlay dropAnimation={null}>
          {activeModel ? <TileFace model={activeModel} dragging /> : null}
        </DragOverlay>
      </DndContext>

      {flash ? (
        <div className="toast" role="status" aria-live="polite">
          {flash}
        </div>
      ) : null}

      {modal.kind !== "closed" ? (
        <ModelModal
          mode={modal.kind}
          name={modal.name}
          logoUrl={modal.logoUrl}
          error={modal.error}
          onName={(name) => setModal({ ...modal, name, error: null })}
          onLogoUrl={(logoUrl) => setModal({ ...modal, logoUrl, error: null })}
          onSave={saveModal}
          onCancel={() => setModal({ kind: "closed" })}
          onDelete={
            modal.kind === "edit"
              ? () => {
                  setState((prev) => deleteModel(prev, modal.id));
                  setModal({ kind: "closed" });
                }
              : undefined
          }
        />
      ) : null}

      {confirm.kind === "reset" ? (
        <ConfirmDialog
          title="Restore my ranking?"
          body={
            hasCustomModels(state)
              ? "Named tiles go back where I put them. Models I added stay in the pool unless you wipe them."
              : "Named tiles go back where I put them. Unranked stays unranked."
          }
          confirmLabel="Restore"
          extraLabel={hasCustomModels(state) ? "Wipe what I added" : undefined}
          onConfirm={() => {
            setState((prev) => resetToDefault(prev, false));
            setConfirm({ kind: "closed" });
          }}
          onExtra={
            hasCustomModels(state)
              ? () => {
                  setState((prev) => resetToDefault(prev, true));
                  setConfirm({ kind: "closed" });
                }
              : undefined
          }
          onCancel={() => setConfirm({ kind: "closed" })}
        />
      ) : null}

      {confirm.kind === "share" ? (
        <ConfirmDialog
          title="Copy this link"
          body={confirm.url}
          confirmLabel="Done"
          selectable
          onConfirm={() => setConfirm({ kind: "closed" })}
          onCancel={() => setConfirm({ kind: "closed" })}
        />
      ) : null}

      <p className="seed-note" data-export="skip">
        This is my ranking. Unranked means I have not placed it.
      </p>
    </div>
  );
}
