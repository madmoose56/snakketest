// Spiller testsignalet og tar opp mikrofonen fra nøyaktig samme sample.
class Probe extends AudioWorkletProcessor {
  constructor() {
    super();
    this.job = null;
    this.port.onmessage = ({ data }) => {
      this.job = { chirp: data.chirp, recording: new Float32Array(data.length), pos: 0 };
    };
  }

  process(inputs, outputs) {
    const job = this.job;
    if (!job) return true;
    const input = inputs[0][0];
    const output = outputs[0][0];
    for (let i = 0; i < output.length && job.pos < job.recording.length; i++, job.pos++) {
      output[i] = job.pos < job.chirp.length ? job.chirp[job.pos] : 0;
      job.recording[job.pos] = input ? input[i] : 0;
    }
    if (job.pos >= job.recording.length) {
      this.port.postMessage(job.recording, [job.recording.buffer]);
      this.job = null;
    }
    return true;
  }
}

registerProcessor('probe', Probe);
