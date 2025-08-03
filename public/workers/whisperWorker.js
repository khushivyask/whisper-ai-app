self.onmessage = (e) => {
  const { audioChunk } = e.data;

  // Simulate Whisper transcription delay
  setTimeout(() => {
    self.postMessage({
      transcript: "Hello, this is a dummy transcript.",
    });
  }, 1000);
};
