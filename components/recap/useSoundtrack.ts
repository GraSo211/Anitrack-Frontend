"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { mediaUrl } from "@/utils/games/games";

const VOLUME = 0.45;
const FADE_SECONDS = 1.2;
/** Decoded audio is heavy: keep only the clip playing, the next one and the previous one. */
const MAX_LOADED = 3;

type Playing = { token: string; source: AudioBufferSourceNode; gain: GainNode };

/**
 * Plays one clip at a time, crossfading when `token` changes. Browsers only allow sound after
 * a tap, so `turnOn` must be called from one.
 */
export function useSoundtrack(token: string | null, nextToken: string | null) {
  const [on, setOn] = useState(false);
  const [playingToken, setPlayingToken] = useState<string | null>(null);
  const context = useRef<AudioContext | null>(null);
  const playing = useRef<Playing | null>(null);
  const loaded = useRef(new Map<string, Promise<AudioBuffer>>());

  const load = useCallback((audio: AudioContext, wanted: string) => {
    const cache = loaded.current;
    const clip = cache.get(wanted) ?? fetch(mediaUrl(wanted)).then(async (response) => {
      if (!response.ok) throw new Error(`Error status: ${response.status}`);
      return audio.decodeAudioData(await response.arrayBuffer());
    });
    clip.catch(() => cache.delete(wanted));
    cache.delete(wanted);
    cache.set(wanted, clip);
    while (cache.size > MAX_LOADED) cache.delete(cache.keys().next().value!);
    return clip;
  }, []);

  const fadeOut = useCallback(() => {
    const audio = context.current;
    const current = playing.current;
    playing.current = null;
    if (!audio || !current) return;
    const { gain, source } = current;
    gain.gain.cancelScheduledValues(audio.currentTime);
    gain.gain.setValueAtTime(gain.gain.value, audio.currentTime);
    gain.gain.linearRampToValueAtTime(0, audio.currentTime + FADE_SECONDS);
    source.stop(audio.currentTime + FADE_SECONDS);
  }, []);

  useEffect(() => {
    const audio = context.current;
    if (!audio) return;
    if (!on || !token) {
      fadeOut();
      return;
    }
    if (playing.current?.token === token) return;

    let active = true;
    load(audio, token)
      .then((buffer) => {
        if (!active) return;
        fadeOut();
        const source = audio.createBufferSource();
        const gain = audio.createGain();
        source.buffer = buffer;
        source.loop = true;
        source.connect(gain);
        gain.connect(audio.destination);
        gain.gain.setValueAtTime(0, audio.currentTime);
        gain.gain.linearRampToValueAtTime(VOLUME, audio.currentTime + FADE_SECONDS);
        source.start();
        playing.current = { token, source, gain };
        setPlayingToken(token);
        if (nextToken) load(audio, nextToken).catch(() => {});
      })
      // Without its clip a slide keeps the music of the previous one.
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [on, token, nextToken, load, fadeOut]);

  // Silent while the tab is hidden.
  useEffect(() => {
    if (!on) return;
    const onVisibility = () => {
      if (document.hidden) context.current?.suspend().catch(() => {});
      else context.current?.resume().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [on]);

  useEffect(() => {
    const clips = loaded.current;
    return () => {
      context.current?.close().catch(() => {});
      context.current = null;
      playing.current = null;
      clips.clear();
    };
  }, []);

  const turnOn = useCallback(() => {
    if (typeof window.AudioContext !== "function") return;
    context.current ??= new window.AudioContext();
    context.current.resume().catch(() => {});
    setOn(true);
  }, []);

  return { on, playingToken: on ? playingToken : null, turnOn, turnOff: useCallback(() => setOn(false), []) };
}
