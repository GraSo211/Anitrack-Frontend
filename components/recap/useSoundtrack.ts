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
 * a tap, so `turnOn` must be called from one; the first clips are downloaded before it.
 */
export function useSoundtrack(token: string | null, nextToken: string | null) {
  const [on, setOn] = useState(false);
  const [playingToken, setPlayingToken] = useState<string | null>(null);
  const context = useRef<AudioContext | null>(null);
  const playing = useRef<Playing | null>(null);
  const wanted = useRef(token);
  const downloads = useRef(new Map<string, Promise<ArrayBuffer>>());
  const loaded = useRef(new Map<string, Promise<AudioBuffer>>());

  const download = useCallback((clip: string) => {
    const pending = downloads.current;
    const bytes = pending.get(clip) ?? fetch(mediaUrl(clip)).then((response) => {
      if (!response.ok) throw new Error(`Error status: ${response.status}`);
      return response.arrayBuffer();
    });
    pending.set(clip, bytes);
    bytes.catch(() => pending.delete(clip));
    return bytes;
  }, []);

  const load = useCallback((audio: AudioContext, clip: string) => {
    const cache = loaded.current;
    const buffer = cache.get(clip) ?? download(clip).then((bytes) => {
      // Decoding empties the bytes: they cannot be used twice.
      downloads.current.delete(clip);
      return audio.decodeAudioData(bytes);
    });
    buffer.catch(() => cache.delete(clip));
    cache.delete(clip);
    cache.set(clip, buffer);
    while (cache.size > MAX_LOADED) cache.delete(cache.keys().next().value!);
    return buffer;
  }, [download]);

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
    if (on) return;
    for (const clip of [token, nextToken]) if (clip) download(clip).catch(() => {});
  }, [on, token, nextToken, download]);

  useEffect(() => {
    wanted.current = on ? token : null;
    const audio = context.current;
    if (!audio) return;
    if (!on || !token) {
      fadeOut();
      return;
    }
    if (playing.current?.token === token) return;

    load(audio, token)
      .then((buffer) => {
        if (context.current !== audio || !wanted.current || playing.current?.token === token) return;
        // A late clip of a slide already left is still better than silence.
        if (wanted.current !== token && playing.current) return;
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
    const pending = downloads.current;
    return () => {
      context.current?.close().catch(() => {});
      context.current = null;
      playing.current = null;
      clips.clear();
      pending.clear();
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
