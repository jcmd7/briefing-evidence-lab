"""Offline stock-voice renderer. Weights stay outside the repository.

Install kokoro-onnx==0.4.9 soundfile==0.13.1 and FFmpeg. Download the
official model-files-v1.1 release into --assets; see docs/NARRATION.md.
"""

import argparse
import hashlib
import json
from pathlib import Path
import subprocess

from kokoro_onnx import Kokoro
import numpy as np
import onnxruntime as ort
import soundfile as sf

EXPECTED = {
    "kokoro-v1.0.onnx": "beb0d1848dee9a49da392cc3df26958d46cfa35d321edf434f52949153f0df3a",
    "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
}


class TypedSession:
    """Adapt the pinned wrapper's integer speed input to this float export."""

    def __init__(self, session):
        self.session = session
        self._model_path = session._model_path  # Required by Kokoro.from_session.

    def get_inputs(self):
        return self.session.get_inputs()

    def run(self, outputs, inputs):
        inputs["speed"] = np.asarray(inputs["speed"], dtype=np.float32) * 1.02
        return self.session.run(outputs, inputs)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--assets", type=Path, required=True)
    parser.add_argument("--work", type=Path, required=True)
    args = parser.parse_args()
    args.work.mkdir(parents=True, exist_ok=True)
    for name, digest in EXPECTED.items():
        actual = hashlib.sha256((args.assets / name).read_bytes()).hexdigest()
        if actual != digest:
            raise SystemExit(f"Model input hash mismatch: {name}")

    root = Path(__file__).resolve().parents[1]
    manifest = root / "web/data/podcast.json"
    data = json.loads(manifest.read_text())
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    session = ort.InferenceSession(
        str(args.assets / "kokoro-v1.0.onnx"),
        sess_options=options,
        providers=["CPUExecutionProvider"],
    )
    engine = Kokoro.from_session(
        TypedSession(session), str(args.assets / "voices-v1.0.bin")
    )
    if "af_heart" not in engine.get_voices():
        raise SystemExit("The expected stock voice is unavailable.")

    for row in [data["intro"], *data["stories"], data["outro"]]:
        print("Rendering", row["id"], flush=True)
        samples, rate = engine.create(
            row["narration"], voice="af_heart", speed=1.0, lang="en-us"
        )
        wav = args.work / (row["id"] + ".wav")
        sf.write(wav, samples, rate)
        target = root / "web" / row["audio"]
        target.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(wav),
             "-codec:a", "libmp3lame", "-b:a", "96k", str(target)],
            check=True,
        )
        row.update(
            seconds=len(samples) / rate,
            bytes=target.stat().st_size,
            sha256=hashlib.sha256(target.read_bytes()).hexdigest(),
        )
    manifest.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
