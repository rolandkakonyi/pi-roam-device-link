import decodeQR from '@paulmillr/qr/decode.js';

// Read a centered square matching the preview. Neither video nor canvas leaves the browser.
export async function scan(video, signal, onResult, onError) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const size = 512;
  canvas.width = canvas.height = size;
  let stream, timer;
  const timeout = setTimeout(() => onError('Scan timed out. Try again or paste the link.'), 60000);
  function stop() {
    clearTimeout(timeout);
    clearTimeout(timer);
    stream?.getTracks().forEach(track => track.stop());
    video.srcObject = null;
    canvas.width = 0;
  }
  signal.addEventListener('abort', stop, { once: true });

  function frame() {
    if (signal.aborted) return;
    const w = video.videoWidth, h = video.videoHeight;
    const side = Math.min(w, h);
    if (side && video.readyState >= 2) {
      ctx.drawImage(video, (w - side) / 2, (h - side) / 2, side, side, 0, 0, size, size);
      let text;
      try {
        text = decodeQR(ctx.getImageData(0, 0, size, size));
      } catch {
        // The decoder throws for frames without a readable QR code.
      }
      if (text) return onResult(text);
    }
    timer = setTimeout(frame, 180);
  }

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } }, audio: false,
    });
    // Permission may arrive after the user has cancelled, backgrounded or timed out.
    if (signal.aborted) return stop();
    stream.getVideoTracks()[0].addEventListener('ended', () => {
      if (!signal.aborted) onError('Camera stopped. Try again or paste the link.');
    }, { once: true });
    video.srcObject = stream;
    await video.play();
    if (!signal.aborted) frame();
  } catch {
    if (!signal.aborted) onError('Camera unavailable. Allow camera access or paste the link instead.');
  }
}
