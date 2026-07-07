import { useEffect, useRef, useState } from "react";

/**
 * Records speech using the browser's native Web Speech API (SpeechRecognition).
 * Works in Chrome/Edge out of the box - no external API key needed.
 * Falls back to a plain textarea if the browser doesn't support it.
 */
export default function VoiceRecorder({ value, onChange }) {
  const [recording, setRecording] = useState(false);
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef(null);
  const baseTextRef = useRef("");

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript + " ";
        } else {
          interim += transcript;
        }
      }
      if (final) baseTextRef.current += final;
      onChange((baseTextRef.current + interim).trim());
    };

    recognition.onerror = () => setRecording(false);
    recognition.onend = () => setRecording(false);

    recognitionRef.current = recognition;
    return () => recognition.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleRecording() {
    if (!recognitionRef.current) return;
    if (recording) {
      recognitionRef.current.stop();
      setRecording(false);
    } else {
      baseTextRef.current = value ? value + " " : "";
      recognitionRef.current.start();
      setRecording(true);
    }
  }

  return (
    <div>
      <div className="recorder">
        <button
          type="button"
          className={`mic-btn ${recording ? "recording" : ""}`}
          onClick={toggleRecording}
          disabled={!supported}
          title={supported ? "Click to speak your answer" : "Speech recognition not supported in this browser"}
        >
          {recording ? "■" : "🎤"}
        </button>
        {recording && (
          <div className="waveform">
            <span></span><span></span><span></span><span></span><span></span>
          </div>
        )}
        <span className="helper-text">
          {supported
            ? recording
              ? "Listening… click to stop"
              : "Click the mic to answer out loud, or type below"
            : "Voice input isn't supported in this browser - please type your answer"}
        </span>
      </div>
      <textarea
        rows={5}
        placeholder="Your answer will appear here as you speak, or type it directly…"
        value={value}
        onChange={(e) => {
          baseTextRef.current = e.target.value;
          onChange(e.target.value);
        }}
        style={{ marginTop: 12 }}
      />
    </div>
  );
}
