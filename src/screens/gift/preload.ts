/*
 * Small pictures are inlined in the bundle and larger ones are fetched, so on a first visit the open box
 * could appear before its lid. Everything the ceremony draws is loaded and decoded up front.
 */
const files = import.meta.glob<string>(['../../assets/figma/gift-*.svg', '../../assets/figma/sticker-*.svg', '../../assets/bitmaps/{gift,header}-*.webp'], {
  eager: true,
  import: 'default',
});

let ready: Promise<unknown> | null = null;
const keep: HTMLImageElement[] = []; // holding the images keeps them decoded

export function preloadGift() {
  ready ??= Promise.all(
    Object.values(files).map((src) => {
      const img = new Image();
      img.src = src;
      keep.push(img);
      return img.decode().catch(() => undefined);
    }),
  );
  return ready;
}
