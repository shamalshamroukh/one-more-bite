import { useCallback, useEffect, useRef, useState } from "react";
import "./../_new-logo.css";

export function NewBiteLogo() {
  const audio = useRef<HTMLAudioElement>(null);
  const [bitten, setBitten] = useState(false);
  const [soundBlocked, setSoundBlocked] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const frame = useRef<number | undefined>(undefined);

  const playCrunch = useCallback(() => {
    const player = audio.current;
    if (!player) return;
    player.currentTime = 0;
    player.volume = 0.68;
    void player.play()
      .then(() => setSoundBlocked(false))
      .catch(() => setSoundBlocked(true));
  }, []);

  const replay = useCallback(() => {
    window.clearTimeout(timer.current);
    if (frame.current !== undefined) window.cancelAnimationFrame(frame.current);
    setBitten(false);
    playCrunch();
    frame.current = window.requestAnimationFrame(() => {
      frame.current = window.requestAnimationFrame(() => setBitten(true));
    });
  }, [playCrunch]);

  useEffect(() => {
    timer.current = window.setTimeout(() => {
      setBitten(true);
      playCrunch();
    }, 1100);
    return () => {
      window.clearTimeout(timer.current);
      if (frame.current !== undefined) window.cancelAnimationFrame(frame.current);
    };
  }, [playCrunch]);

  useEffect(() => {
    if (!soundBlocked) return;
    const unlock = (event: Event) => {
      if (event.target instanceof Element && event.target.closest(".nbl-replay")) return;
      playCrunch();
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [playCrunch, soundBlocked]);

  return (
    <div className="nbl-lockup">
      <h1 className="nbl-heading">
        <button
          className={`nbl-replay${bitten ? " is-bitten" : ""}`}
          type="button"
          onClick={replay}
          aria-label="ONE MORE BITE. Replay the cookie bite and crunch."
        >
          <svg className="nbl-art" viewBox="0 0 760 500" role="img" aria-labelledby="nbl-title nbl-desc">
            <title id="nbl-title">ONE MORE BITE</title>
            <desc id="nbl-desc">A fresh bakery wordmark with a chocolate chip cookie for the O in MORE.</desc>
            <g className="nbl-stamp-lines" fill="none" stroke="currentColor">
              <path d="M94 66H250M510 66h156" />
              <circle cx="74" cy="66" r="4" fill="currentColor" />
              <circle cx="686" cy="66" r="4" fill="currentColor" />
              <path d="M94 438h572" />
            </g>
            <text className="nbl-one" x="380" y="91" textAnchor="middle">ONE</text>
            <text className="nbl-more nbl-m" x="82" y="296">M</text>
            <text className="nbl-more nbl-re" x="470" y="296">RE</text>
            <g className="nbl-cookie" aria-hidden="true">
              <circle className="nbl-cookie-rim" cx="380" cy="230" r="91" />
              <circle className="nbl-cookie-face" cx="380" cy="230" r="81" />
              <g className="nbl-chips" fill="currentColor">
                <ellipse cx="378" cy="239" rx="9" ry="7" transform="rotate(18 378 239)" />
                <ellipse cx="397" cy="217" rx="7" ry="6" transform="rotate(-22 397 217)" />
                <ellipse cx="343" cy="183" rx="8" ry="5" transform="rotate(-35 343 183)" />
                <ellipse cx="390" cy="167" rx="7" ry="5" transform="rotate(24 390 167)" />
                <ellipse cx="421" cy="199" rx="8" ry="5" transform="rotate(-19 421 199)" />
                <ellipse cx="340" cy="224" rx="7" ry="5" transform="rotate(17 340 224)" />
                <ellipse cx="414" cy="241" rx="8" ry="5" transform="rotate(37 414 241)" />
                <ellipse cx="362" cy="271" rx="8" ry="5" transform="rotate(-25 362 271)" />
                <ellipse cx="401" cy="288" rx="7" ry="5" transform="rotate(11 401 288)" />
                <ellipse cx="375" cy="202" rx="6" ry="4" transform="rotate(-7 375 202)" />
              </g>
              <g className="nbl-bite-cut" fill="var(--nbl-hero)">
                <circle cx="461" cy="161" r="22" />
                <circle cx="478" cy="185" r="26" />
                <circle cx="480" cy="214" r="25" />
                <circle cx="459" cy="235" r="18" />
              </g>
              <g className="nbl-crumbs" fill="currentColor">
                <path d="M482 138l8-10 4 12z" />
                <circle cx="503" cy="171" r="5" />
                <path d="M501 214l10-4-3 11z" />
                <circle cx="485" cy="250" r="3.5" />
              </g>
            </g>
            <text className="nbl-bite" x="380" y="422" textAnchor="middle">BITE</text>
            <text className="nbl-small" x="380" y="468" textAnchor="middle">BAKED FRESH · SHARED OFTEN · KUWAIT</text>
          </svg>
        </button>
      </h1>
      <audio ref={audio} src="/__mockup/images/cookie-crunch.mp3" preload="auto" />
      <span className="nbl-hint" role="status" aria-live="polite">
        {soundBlocked ? "Sound is waiting for a tap — tap the cookie to replay." : "Tap the cookie for one more crunch."}
      </span>
    </div>
  );
}
