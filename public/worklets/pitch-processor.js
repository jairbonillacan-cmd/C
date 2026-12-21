// Dedicated AudioWorkletProcessor for off-main-thread PCM capture (ADR-003)
class PitchCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.bufferSize = 2048;
    this.buffer = new Float32Array(this.bufferSize);
    this.offset = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || input.length === 0) return true;
    const channel = input[0];
    if (!channel) return true;

    for (let i = 0; i < channel.length; i += 1) {
      this.buffer[this.offset] = channel[i];
      this.offset += 1;
      if (this.offset >= this.bufferSize) {
        // Send a copy to avoid neutering our internal buffer
        const chunk = new Float32Array(this.buffer);
        this.port.postMessage(chunk, [chunk.buffer]);
        // 50% hop overlap for smooth 60fps pitch curves
        this.buffer.copyWithin(0, this.bufferSize / 2);
        this.offset = this.bufferSize / 2;
      }
    }
    return true;
  }
}

registerProcessor("pitch-capture-processor", PitchCaptureProcessor);
