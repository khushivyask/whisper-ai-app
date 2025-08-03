// This will be replaced with real Whisper WASM logic
self.onmessage = async (e) => {
  const { audioChunk } = e.data;

  // TO DO: Convert chunk to PCM and run through whisper WASM
  const fakeTranscript = "This is a fake transcript";

  self.postMessage({ transcript: fakeTranscript });
};
