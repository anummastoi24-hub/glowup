import JSZip from 'jszip';

export async function buildProjectZipBytes(files: Record<string, string>): Promise<Uint8Array> {
  const zip = new JSZip();
  const root = zip.folder('glowup_flutter');
  if (!root) {
    throw new Error('Failed to create archive folder.');
  }

  for (const [path, content] of Object.entries(files)) {
    root.file(path, content);
  }

  return zip.generateAsync({
    type: 'uint8array',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
    platform: 'DOS',
  });
}
