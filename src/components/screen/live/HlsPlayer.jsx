import { useEffect, useRef } from 'react';

/**
 * Plays a live HLS (.m3u8) stream: natively where the browser can (Safari, iPhone), otherwise with hls.js,
 * loaded only when a live video is opened.
 */
const HlsPlayer = ({ src, muted = true }) => {
  const ref = useRef(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || !src) return undefined;
    let hls = null;
    let gone = false;
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      video.play?.().catch(() => {});
    } else {
      import('hls.js').then(({ default: Hls }) => {
        if (gone || !Hls.isSupported()) return;
        hls = new Hls({ liveSyncDurationCount: 3, enableWorker: true });
        hls.loadSource(src);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => video.play?.().catch(() => {}));
        hls.on(Hls.Events.ERROR, (_, data) => {
          if (!data?.fatal) return;
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) hls.startLoad();
          else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
        });
      }).catch(() => {});
    }
    return () => {
      gone = true;
      if (hls) hls.destroy();
      video.removeAttribute('src');
    };
  }, [src]);
  useEffect(() => { if (ref.current) ref.current.muted = muted; }, [muted]);
  return <video ref={ref} muted={muted} autoPlay playsInline controls style={{ width: '100%', height: '100%', background: '#000', display: 'block' }} />;
};

export default HlsPlayer;
