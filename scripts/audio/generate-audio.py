#!/usr/bin/env python3
"""
Reproducible multi-speaker Mandarin HVPT audio generator (ADR-003).
Uses Kokoro-82M (Apache 2.0) via `kokoro-onnx` + FFmpeg to render compact
48 kbps mono MP3 clips for 4 distinct Mandarin speakers (2F + 2M):
  - zf_xiaobei, zf_xiaoxiao (female)
  - zm_yunxi, zm_yunjian (male)

Prerequisites:
  pip install kokoro-onnx soundfile
  # Download kokoro-v1.0.onnx and voices-v1.0.bin (Apache 2.0) into scripts/audio/models/
  python scripts/audio/generate-audio.py
"""
from __future__ import annotations

import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
MODEL_DIR = ROOT / "scripts" / "audio" / "models"
OUT_DIR = ROOT / "public" / "audio"

SPEAKERS = ["zf_xiaobei", "zf_xiaoxiao", "zm_yunxi", "zm_yunjian"]

# Minimal core list; extend from parsed module0/module1 exports as curriculum grows
SEED_UTTERANCES: dict[str, str] = {
    "pair-1-1": "今天",
    "pair-1-2": "中国",
    "pair-1-3": "听写",
    "pair-1-4": "知道",
    "pair-1-0": "妈妈",
    "pair-2-1": "明天",
    "pair-2-2": "学习",
    "pair-2-3": "牛奶",
    "pair-2-4": "学校",
    "pair-2-0": "朋友",
    "pair-3-1": "老师",
    "pair-3-2": "语言",
    "pair-3-3": "你好",
    "pair-3-4": "米饭",
    "pair-3-0": "喜欢",
    "pair-4-1": "大家",
    "pair-4-2": "问题",
    "pair-4-3": "电脑",
    "pair-4-4": "再见",
    "pair-4-0": "谢谢",
    "sandhi-bu-shi": "不是",
    "sandhi-yi-ge": "一个",
    "sandhi-yi-tian": "一天",
    "sandhi-yi-qi": "一起",
    "sandhi-hen-hao": "很好",
}


def main() -> int:
    try:
        from kokoro_onnx import Kokoro  # type: ignore
        import soundfile as sf  # type: ignore
    except ImportError:
        print(
            "Missing dependencies. Install with: pip install kokoro-onnx soundfile",
            file=sys.stderr,
        )
        return 1

    model_path = MODEL_DIR / "kokoro-v1.0.onnx"
    voices_path = MODEL_DIR / "voices-v1.0.bin"
    if not model_path.exists() or not voices_path.exists():
        print(
            f"Place Kokoro-82M Apache-2.0 weights in {MODEL_DIR} before running.",
            file=sys.stderr,
        )
        return 1

    kokoro = Kokoro(str(model_path), str(voices_path))
    generated: list[str] = []

    for speaker in SPEAKERS:
        speaker_dir = OUT_DIR / speaker
        speaker_dir.mkdir(parents=True, exist_ok=True)
        for key, text in SEED_UTTERANCES.items():
            wav_path = speaker_dir / f"{key}.wav"
            mp3_path = speaker_dir / f"{key}.mp3"
            samples, sample_rate = kokoro.create(text, voice=speaker, speed=1.0, lang="cmn")
            sf.write(str(wav_path), samples, sample_rate)
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-loglevel",
                    "error",
                    "-i",
                    str(wav_path),
                    "-ac",
                    "1",
                    "-ar",
                    "24000",
                    "-b:a",
                    "48k",
                    str(mp3_path),
                ],
                check=True,
            )
            wav_path.unlink(missing_ok=True)
            generated.append(f"{speaker}/{key}")

    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps({"clips": generated}, indent=2), encoding="utf-8")
    print(f"Generated {len(generated)} multi-speaker clips into {OUT_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
