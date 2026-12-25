#!/usr/bin/env python3
"""
Procedurally synthesizes TypeCraft IME's mechanical switch WAV audio files
into app/src/main/res/raw/ using only Python's standard library.
"""
import math
import os
import random
import struct
import wave

SAMPLE_RATE = 44100
OUT_DIR = os.path.join("app", "src", "main", "res", "raw")


def save_wav(filename: str, samples: list[float]) -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    path = os.path.join(OUT_DIR, filename)
    with wave.open(path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        frames = bytearray()
        for s in samples:
            clamped = max(-0.98, min(0.98, s))
            frames.extend(struct.pack("<h", int(clamped * 32767)))
        wf.writeframes(bytes(frames))
    print(f"Generated {path} ({len(samples)} samples)")


def synth_remington_key(is_space: bool) -> list[float]:
    rng = random.Random(204 if is_space else 101)
    duration = 0.088 if is_space else 0.072
    length = int(SAMPLE_RATE * duration)
    out = []
    lp = 0.0
    for i in range(length):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp = lp * 0.62 + noise * 0.38
        hp = noise - lp
        strike = math.exp(-t / (0.0085 if is_space else 0.0052))
        body = math.exp(-t / (0.022 if is_space else 0.015))
        metal = math.exp(-t / 0.011)
        platen_freq = 132.0 if is_space else 196.0
        platen = math.sin(2.0 * math.pi * platen_freq * (1.0 - t * 3.5) * t) * body * 0.42
        click = (hp * 0.75 + noise * 0.25) * strike * (0.65 if is_space else 0.9)
        ring = (
            math.sin(2.0 * math.pi * (640.0 if is_space else 1480.0) * t) * metal * 0.14
            + math.sin(2.0 * math.pi * (980.0 if is_space else 2890.0) * t)
            * math.exp(-t / 0.004)
            * 0.09
        )
        bounce = 0.0
        if t > 0.016:
            bounce = math.exp(-(t - 0.016) / 0.0038) * (
                noise * 0.28 + math.sin(2.0 * math.pi * 390.0 * t) * 0.12
            )
        out.append((platen + click + ring + bounce) * 0.92)
    return out


def synth_remington_bell() -> list[float]:
    length = int(SAMPLE_RATE * 0.75)
    out = []
    for i in range(length):
        t = i / SAMPLE_RATE
        env = math.exp(-t / 0.26) * (1.0 - math.exp(-t / 0.0012))
        f1 = math.sin(2.0 * math.pi * 2460.0 * t) * 0.48
        f2 = math.sin(2.0 * math.pi * 4930.0 * t) * 0.26 * math.exp(-t / 0.16)
        f3 = math.sin(2.0 * math.pi * 7280.0 * t) * 0.14 * math.exp(-t / 0.08)
        f4 = math.sin(2.0 * math.pi * 3710.0 * t) * 0.10 * math.exp(-t / 0.12)
        out.append((f1 + f2 + f3 + f4) * env * 0.70)
    return out


def synth_remington_return() -> list[float]:
    bell = synth_remington_bell()
    rng = random.Random(303)
    length = int(SAMPLE_RATE * 0.56)
    out = []
    band = 0.0
    for i in range(length):
        t = i / SAMPLE_RATE
        sample = bell[i] * 0.62 if i < len(bell) else 0.0
        if 0.04 <= t <= 0.34:
            st = (t - 0.04) / 0.30
            env = math.sin(math.pi * st) * 0.68
            ratchet_freq = 26.0 + 22.0 * (1.0 - st)
            ratchet = abs(math.sin(math.pi * ratchet_freq * (t - 0.04))) ** 10
            n = rng.uniform(-1.0, 1.0)
            band = band * 0.8 + n * 0.2
            sample += (band * 0.45 + ratchet * n * 0.55) * env * 0.52
        if t >= 0.335:
            dt = t - 0.335
            sample += (
                math.sin(2.0 * math.pi * 118.0 * dt) * 0.48 + rng.uniform(-1.0, 1.0) * 0.28
            ) * math.exp(-dt / 0.018)
        out.append(sample)
    return out


def synth_mx_blue(is_space: bool) -> list[float]:
    rng = random.Random(505 if is_space else 404)
    duration = 0.070 if is_space else 0.056
    length = int(SAMPLE_RATE * duration)
    out = []
    lp = 0.0
    for i in range(length):
        t = i / SAMPLE_RATE
        n = rng.uniform(-1.0, 1.0)
        lp = lp * 0.5 + n * 0.5
        hp = n - lp
        snap = (
            math.sin(2.0 * math.pi * (2150.0 if is_space else 3420.0) * t) * 0.38
            + hp * 0.72
        ) * math.exp(-t / 0.0024)
        bottom = 0.0
        if t > 0.011:
            bt = t - 0.011
            bottom = (
                math.sin(2.0 * math.pi * (280.0 if is_space else 410.0) * bt) * 0.36
                + lp * 0.42
                + math.sin(2.0 * math.pi * 1920.0 * bt) * 0.16
            ) * math.exp(-bt / (0.011 if is_space else 0.0075))
        out.append((snap + bottom) * 0.92)
    return out


def synth_thock(is_space: bool) -> list[float]:
    rng = random.Random(707 if is_space else 606)
    duration = 0.105 if is_space else 0.088
    length = int(SAMPLE_RATE * duration)
    out = []
    lp1 = 0.0
    lp2 = 0.0
    for i in range(length):
        t = i / SAMPLE_RATE
        n = rng.uniform(-1.0, 1.0)
        lp1 = lp1 * 0.87 + n * 0.13
        lp2 = lp2 * 0.91 + lp1 * 0.09
        base = 132.0 if is_space else 184.0
        drop = math.exp(-t / 0.018)
        body = math.sin(2.0 * math.pi * (base + base * 1.15 * drop) * t)
        sub = math.sin(2.0 * math.pi * (76.0 if is_space else 98.0) * t) * 0.45
        env = math.exp(-t / (0.025 if is_space else 0.019)) * (1.0 - math.exp(-t / 0.0018))
        cap = math.sin(2.0 * math.pi * (510.0 if is_space else 690.0) * t) * math.exp(-t / 0.0065) * 0.24
        damped = lp2 * math.exp(-t / 0.014) * 0.55
        out.append(((body * 0.65 + sub) * env + cap + damped) * 0.95)
    return out


if __name__ == "__main__":
    save_wav("remington_key.wav", synth_remington_key(False))
    save_wav("remington_space.wav", synth_remington_key(True))
    save_wav("remington_bell.wav", synth_remington_bell())
    save_wav("remington_return.wav", synth_remington_return())
    save_wav("mx_blue_key.wav", synth_mx_blue(False))
    save_wav("mx_blue_space.wav", synth_mx_blue(True))
    save_wav("thock_key.wav", synth_thock(False))
    save_wav("thock_space.wav", synth_thock(True))
