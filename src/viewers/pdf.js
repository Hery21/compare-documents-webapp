import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

let observer;

/** Renders pages only while near the viewport: iPad Safari has a tight canvas memory limit. */
export async function showPdf(container, file) {
  observer?.disconnect();
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const first = (await pdf.getPage(1)).getViewport({ scale: 1 });

  observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) drawPage(pdf, target);
        else target.width = target.height = 0;
      }
    },
    { root: container, rootMargin: '100% 0px' },
  );

  const pages = Array.from({ length: pdf.numPages }, (_, i) => {
    const canvas = document.createElement('canvas');
    canvas.dataset.page = i + 1;
    canvas.style.aspectRatio = `${first.width} / ${first.height}`;
    canvas.width = canvas.height = 0;
    return canvas;
  });
  container.replaceChildren(...pages);
  pages.forEach((page) => observer.observe(page));
}

async function drawPage(pdf, canvas) {
  if (canvas.width) return;
  const page = await pdf.getPage(Number(canvas.dataset.page));
  const unit = page.getViewport({ scale: 1 });
  const scale = (canvas.clientWidth / unit.width) * devicePixelRatio;
  const viewport = page.getViewport({ scale });
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  canvas.style.aspectRatio = `${unit.width} / ${unit.height}`;
  await page.render({ canvas, viewport }).promise;
}
