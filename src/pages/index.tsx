import { useEffect, useRef, useState } from "react";

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState("");

  const whisperWorkerRef = useRef<Worker>();
  const ttsWorkerRef = useRef<Worker>();
  const mediaRecorderRef = useRef<MediaRecorder>();

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream);
    mediaRecorderRef.current = mediaRecorder;

    mediaRecorder.ondataavailable = (event) => {
      whisperWorkerRef.current?.postMessage({ audioChunk: event.data });
    };

    mediaRecorder.start(200);
  };

  useEffect(() => {
    whisperWorkerRef.current = new Worker(new URL("../workers/whisper.worker.ts", import.meta.url));
    ttsWorkerRef.current = new Worker(new URL("../workers/tts.worker.ts", import.meta.url));

    whisperWorkerRef.current.onmessage = async (e) => {
      const { transcript } = e.data;
      setTranscript(transcript);

      const apiStart = performance.now();
      const replyText = await getLLMResponse(transcript);
      const apiEnd = performance.now();
      setReply(replyText);

      const ttsStart = apiEnd;
      ttsWorkerRef.current?.postMessage({ text: replyText });

      ttsWorkerRef.current!.onmessage = (e) => {
        const { audioBlob } = e.data;
        const ttsEnd = performance.now();
        playAudio(audioBlob);

        console.log(`API: ${apiEnd - apiStart}ms`);
        console.log(`TTS: ${ttsEnd - ttsStart}ms`);
      };
    };
  }, []);

  return (
    <div>
      <h1>🎙️ Whisper AI Voice Chat</h1>
      <button onClick={startRecording}>Start Recording</button>
      <p>Transcript: {transcript}</p>
      <p>Reply: {reply}</p>
    </div>
  );
}

const getLLMResponse = async (prompt: string) => {
  const res = await fetch("/api/openai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  const data = await res.json();
  return data.reply;
};

const playAudio = (blob: Blob) => {
  const audio = new Audio(URL.createObjectURL(blob));
  audio.play();
};
