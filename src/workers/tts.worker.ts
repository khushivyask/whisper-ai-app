// This will be replaced with real Coqui TTS logic
self.onmessage = async (e) => {
  const { text } = e.data;

  // TO DO: Run inference using TTS model
  const blob = new Blob([new Uint8Array(1024)], { type: 'audio/wav' }); // Dummy audio
  self.postMessage({ audioBlob: blob });
};
