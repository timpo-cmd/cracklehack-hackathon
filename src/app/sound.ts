let audio: AudioContext | undefined;
/** Running water, falling grains or a puff of mist. Returns a function that ends it. */
export function rustle(kind: "water" | "grain" | "mist" | "brush"): () => void {
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const now = audio.currentTime,
      noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate),
      data = noise.getChannelData(0);
    // Grains are single clicks, water and mist a steady hiss.
    for (let i = 0; i < data.length; i++)
      data[i] =
        kind === "grain" && Math.random() > 0.004 ? 0 : Math.random() * 2 - 1;
    const source = audio.createBufferSource(),
      tone = audio.createBiquadFilter(),
      gain = audio.createGain();
    source.buffer = noise;
    source.loop = true;
    tone.type = "bandpass";
    tone.frequency.value = { water: 1400, grain: 3200, mist: 6500, brush: 2600 }[kind];
    tone.Q.value = kind === "water" ? 0.7 : 0.5;
    const loud = { water: 0.07, grain: 0.35, mist: 0.05, brush: 0.02 }[kind];
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(loud, now + 0.08);
    source.connect(tone).connect(gain).connect(audio.destination);
    source.start();
    if (kind === "mist") {
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      source.stop(now + 0.32);
      return () => {};
    }
    return () => {
      const t = audio!.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(loud, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      source.stop(t + 0.18);
    };
  } catch {
    return () => {};
  }
}
