// A photo chosen from the device: cut to the poster and set dark enough for the title.
const Covers = (() => {
  const W = 402, H = 806, canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  function photo(img) {
    const o = canvas(W * 2, H * 2), d = o.getContext('2d', { willReadFrequently: true }); d.scale(2, 2); d.fillStyle = '#0b0b0a'; d.fillRect(0, 0, W, H);
    const top = 96, h = H - top, k = Math.max(W / img.width, h / img.height), w1 = img.width * k, h1 = img.height * k;
    d.filter = 'contrast(1.08) saturate(.92) brightness(.9)'; d.save(); d.beginPath(); d.rect(0, top, W, h); d.clip(); d.drawImage(img, (W - w1) / 2, top + (h - h1) / 2, w1, h1); d.restore(); d.filter = 'none';
    return { src: o.toDataURL('image/jpeg', 0.82), ink: PosterLayout.pictureColor(d.getImageData(0, 500, W * 2, 900).data) };
  }
  return { photo };
})();
