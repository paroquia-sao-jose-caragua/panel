const MAX_DIMENSION = 1920;
const WEBP_QUALITY = 0.85;

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Converte uma imagem para webp e limita o lado maior a MAX_DIMENSION.
 *
 * Devolve o arquivo original (nunca lança erro) quando:
 * - não for uma imagem convertível (GIF perderia a animação; webp já está no formato);
 * - o navegador não conseguir decodificar ou gerar o webp;
 * - o webp gerado ficar maior que o original.
 */
export async function convertImageToWebp(file: File): Promise<File> {
  const convertible = ['image/jpeg', 'image/png'];
  if (!convertible.includes(file.type)) return file;

  try {
    // Decodifica já aplicando a rotação do EXIF (fotos de celular).
    const bitmap = await createImageBitmap(file, {
      imageOrientation: 'from-image',
    });

    // Reduz mantendo a proporção; nunca aumenta.
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return file;
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await canvasToBlob(canvas, 'image/webp', WEBP_QUALITY);

    // Alguns navegadores devolvem PNG quando não suportam webp.
    if (!blob || blob.type !== 'image/webp' || blob.size >= file.size) {
      return file;
    }

    const name = file.name.replace(/\.[^.]+$/, '') || 'image';
    return new File([blob], `${name}.webp`, {
      type: 'image/webp',
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}
