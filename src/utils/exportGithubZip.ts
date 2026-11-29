import JSZip from 'jszip';

const sourceModules = import.meta.glob(
  [
    '/index.html',
    '/package.json',
    '/tsconfig.json',
    '/vite.config.ts',
    '/metadata.json',
    '/src/**/*.{ts,tsx,css,h,d.ts}',
  ],
  { query: '?raw', import: 'default' }
) as Record<string, () => Promise<string>>;

const PUBLIC_ASSETS = [
  'assets/cover.jpg',
  'assets/select.wav',
  'assets/tap.wav',
];

export async function downloadGithubSyncPackage(): Promise<number> {
  const zip = new JSZip();
  const entries = Object.entries(sourceModules);

  await Promise.all(
    entries.map(async ([rawPath, loader]) => {
      const content = await loader();
      const relPath = rawPath.startsWith('/') ? rawPath.slice(1) : rawPath;
      zip.file(relPath, content);
    })
  );

  await Promise.all(
    PUBLIC_ASSETS.map(async (asset) => {
      try {
        const res = await fetch(`/${asset}`);
        if (res.ok) {
          const blob = await res.blob();
          zip.file(`public/${asset}`, blob);
        }
      } catch {
        // Skip optional binary asset if unavailable
      }
    })
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'crossmux-metalioplus-github.zip';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  return entries.length + PUBLIC_ASSETS.length;
}
