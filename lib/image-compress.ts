export async function compressImageForLowBandwidth(
  fileOrUrl: File | string,
  lowDataMode: boolean
): Promise<{ dataUrl: string; mimeType: string; kbSize: number }> {
  const maxWidth = lowDataMode ? 480 : 800;
  const quality = lowDataMode ? 0.55 : 0.78;

  const img = new Image();
  img.crossOrigin = 'anonymous';

  const loadedDataUrl = await new Promise<string>((resolve, reject) => {
    if (typeof fileOrUrl === 'string') {
      fetch(fileOrUrl)
        .then((r) => r.blob())
        .then((blob) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Failed to read sample image'));
          reader.readAsDataURL(blob);
        })
        .catch(reject);
    } else {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read uploaded image'));
      reader.readAsDataURL(fileOrUrl);
    }
  });

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to decode image'));
    img.src = loadedDataUrl;
  });

  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      dataUrl: loadedDataUrl,
      mimeType: 'image/jpeg',
      kbSize: Math.round((loadedDataUrl.length * 0.75) / 1024),
    };
  }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const compressed = canvas.toDataURL('image/jpeg', quality);
  const kbSize = Math.max(1, Math.round((compressed.length * 0.75) / 1024));
  return {
    dataUrl: compressed,
    mimeType: 'image/jpeg',
    kbSize,
  };
}
