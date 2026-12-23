import pdfjs from 'pdfjs-dist-es5/build/pdf.js';
import workerUrl from 'pdfjs-dist-es5/build/pdf.worker.min.js?url';
import { pagesNear } from '../core/pages.js';
import { readFile } from '../platform/readFile.js';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

// Below the screen's 2x, to stay inside the memory of a 1 GB iPad.
const SHARPNESS = 1.5;
let onScroll;

export async function showPdf(container, file) {
  container.removeEventListener('scroll', onScroll);
  const data = await readFile(file, 'ArrayBuffer');
  // isEvalSupported: off, because this old release can run code from a crafted PDF with it on.
  const pdf = await pdfjs.getDocument({ data, isEvalSupported: false }).promise;
  const first = (await pdf.getPage(1)).getViewport(1);

  container.textContent = '';
  const canvases = [];
  for (let number = 1; number <= pdf.numPages; number++) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 0;
    container.appendChild(canvas);
    canvas.style.height = `${(canvas.offsetWidth * first.height) / first.width}px`;
    canvases.push(canvas);
  }

  const draw = async (canvas, index) => {
    if (canvas.width) return;
    canvas.width = 1; // Claims the canvas before the page has loaded.
    const page = await pdf.getPage(index + 1);
    const unit = page.getViewport(1); // This release takes a bare scale number.
    const viewport = page.getViewport((canvas.offsetWidth / unit.width) * SHARPNESS);
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
  };

  onScroll = () => {
    const places = canvases.map((c) => ({ top: c.offsetTop, height: c.offsetHeight }));
    const near = pagesNear(places, container.scrollTop, container.clientHeight);
    canvases.forEach((canvas, index) => {
      if (near.indexOf(index) >= 0) draw(canvas, index);
      else canvas.width = canvas.height = 0;
    });
  };
  container.addEventListener('scroll', onScroll);
  onScroll();
}
