/** Pictures decoded at the same time; more only makes them fight for the same cores. */
const AT_ONCE = 4;
/** A picture is stored smaller than it came when the page shows it at less than this share of its size. */
const WORTH_SHRINKING = 0.75;
/** The page opens after this long even if something is still on its way, ms. */
const PATIENCE_MS = 20_000;

interface Job {
  url: string;
  el: HTMLCanvasElement | HTMLImageElement;
  later: boolean;
  failed(): void;
}

const queue: Job[] = [];
const blobs = new Map<string, Promise<Blob>>();
let busy = 0;
let total = 0;
let steps = 0;
let waiting = 0;
let report: (() => void) | undefined;

function fetched(url: string): Promise<Blob> {
  let blob = blobs.get(url);
  if (!blob) {
    blob = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return r.blob();
    });
    blobs.set(url, blob);
    // a failed picture may be asked for again
    blob.catch(() => blobs.delete(url));
  }
  return blob;
}

async function draw({ url, el }: Job): Promise<void> {
  if (el instanceof HTMLImageElement) {
    el.src = url;
    return el.decode();
  }
  const bitmap = await createImageBitmap(await fetched(url));
  const ratio = bitmap.width / bitmap.height;
  const shown = Math.max(el.clientWidth, el.clientHeight * ratio) * Math.min(devicePixelRatio, 2);
  const share = shown > 0 && shown < bitmap.width * WORTH_SHRINKING ? shown / bitmap.width : 1;
  el.width = Math.round(bitmap.width * share);
  el.height = Math.round(bitmap.height * share);
  const ctx = el.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, el.width, el.height);
  bitmap.close();
}

function pump(): void {
  while (busy < AT_ONCE && queue.length) {
    const next = queue.findIndex((j) => !j.later);
    // what the visitor waits for goes alone; the rest follows once the page is open
    if (next < 0 && waiting > 0) return;
    const [job] = queue.splice(Math.max(0, next), 1);
    busy++;
    void draw(job!)
      .catch(job!.failed)
      .finally(() => {
        busy--;
        if (!job!.later) {
          steps++;
          waiting--;
          report?.();
        }
        pump();
      });
  }
}

/** Puts a picture on the page as soon as its turn comes; returns the way to call that off. */
export function paint(url: string, el: Job['el'], later: boolean, failed: () => void): () => void {
  const job: Job = { url, el, later, failed };
  queue.push(job);
  if (!later) {
    total++;
    waiting++;
  }
  queueMicrotask(pump);
  return () => {
    const i = queue.indexOf(job);
    if (i < 0) return;
    queue.splice(i, 1);
    if (!later) {
      total--;
      waiting--;
      // not at once: React's strict mode takes every picture back and puts it in again in one go
      queueMicrotask(() => report?.());
    }
  };
}

/** Resolves when every picture the page opens with is on it; `progress` gets the share that is, 0 to 1. */
export function painted(progress: (share: number) => void): Promise<void> {
  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      report = undefined;
      resolve();
    };
    const timer = setTimeout(finish, PATIENCE_MS);
    report = () => {
      progress(total ? steps / total : 1);
      if (waiting <= 0) finish();
    };
    report();
  });
}

/** Fetches pictures that may be needed later, one by one, so they come from memory then. */
export async function stock(urls: string[]): Promise<void> {
  for (const url of urls) await fetched(url).catch(() => undefined);
}
