async function toDataUrl(url: string): Promise<string> {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Failed to encode ${url}`));
    reader.readAsDataURL(blob);
  });
}

async function prepareInlineImagesSvg(svgElement: SVGSVGElement, width: number, height: number) {
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));

  const images = Array.from(clone.querySelectorAll('image'));
  await Promise.all(
    images.map(async (imgEl) => {
      const href = imgEl.getAttribute('href') || imgEl.getAttribute('xlink:href');
      if (href && !href.startsWith('data:')) {
        try {
          const dataUrl = await toDataUrl(href);
          imgEl.setAttribute('href', dataUrl);
          imgEl.removeAttribute('xlink:href');
        } catch {
          // Keep original href if fetch fails
        }
      }
    }),
  );

  return clone;
}

export async function exportPosterAsSvg(
  svgElement: SVGSVGElement | null,
  filename = 'shades-of-a-lady-endaro-poster.svg',
) {
  if (!svgElement) return;
  const clone = await prepareInlineImagesSvg(svgElement, 1800, 2400);
  const serializer = new XMLSerializer();
  const source = '<?xml version="1.0" standalone="no"?>\n' + serializer.serializeToString(clone);
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function exportPosterAsPng(
  svgElement: SVGSVGElement | null,
  filename = 'shades-of-a-lady-endaro-poster.png',
  width = 2400,
  height = 3200,
): Promise<void> {
  if (!svgElement) return;

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const clone = await prepareInlineImagesSvg(svgElement, width, height);
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  await new Promise<void>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(svgUrl);
        reject(new Error('Unable to initialize canvas context'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(svgUrl);

      canvas.toBlob(
        (pngBlob) => {
          if (!pngBlob) {
            reject(new Error('Unable to generate PNG blob'));
            return;
          }
          const pngUrl = URL.createObjectURL(pngBlob);
          const link = document.createElement('a');
          link.href = pngUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(pngUrl);
          resolve();
        },
        'image/png',
        1.0,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(svgUrl);
      reject(new Error('Failed to rasterize SVG poster'));
    };
    img.src = svgUrl;
  });
}
