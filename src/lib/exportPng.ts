import { toPng } from "html-to-image";

function skipExport(node: HTMLElement): boolean {
  return node.dataset.export !== "skip";
}

export async function downloadBoardPng(node: HTMLElement): Promise<void> {
  const width = Math.max(node.scrollWidth, node.offsetWidth);
  const height = Math.max(node.scrollHeight, node.offsetHeight);

  try {
    const dataUrl = await toPng(node, {
      pixelRatio: 2,
      backgroundColor: "#0a0a0b",
      cacheBust: true,
      width,
      height,
      filter: (domNode) => {
        if (!(domNode instanceof HTMLElement)) return true;
        return skipExport(domNode);
      },
    });
    saveDataUrl(dataUrl);
  } catch {
    const dataUrl = await toPng(node, {
      pixelRatio: 2,
      backgroundColor: "#0a0a0b",
      cacheBust: true,
      width,
      height,
      filter: (domNode) => {
        if (!(domNode instanceof HTMLElement)) return true;
        if (domNode.tagName === "IMG") return false;
        return skipExport(domNode);
      },
    });
    saveDataUrl(dataUrl);
  }
}

function saveDataUrl(dataUrl: string): void {
  const link = document.createElement("a");
  link.download = "matts-model-ranker.png";
  link.href = dataUrl;
  link.click();
}
