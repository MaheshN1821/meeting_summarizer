import { useEffect, useState } from "react";
import {
  Upload,
  Sun,
  Moon,
  Send,
  FileText,
  Sparkles,
  Mail,
  Check,
  X,
} from "lucide-react";
import { extractTextFromPDF } from "./utils/pdfParser.js";

function Toast({ message, type, onClose }) {
  return (
    <div
      className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-6 py-4 rounded-lg shadow-lg transition-all duration-300 ${
        type === "success"
          ? "bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
          : "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-900 dark:text-red-100"
      }`}
    >
      {type === "success" ? (
        <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
      ) : (
        <X className="h-5 w-5 text-red-600 dark:text-red-400" />
      )}
      <span className="font-medium">{message}</span>
      <button
        onClick={onClose}
        className="ml-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

function App() {
  const [transcript, setTranscript] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [instruction, setInstruction] = useState(
    "Summarize in bullet points for executives"
  );
  const [summary, setSummary] = useState("");
  const [emails, setEmails] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [toast, setToast] = useState(null);

  const API_URL = "https://meeting-summarizer-backend-three.vercel.app/api";

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFile = async (file) => {
    if (!file) return;

    if (file.type === "application/pdf") {
      try {
        const text = await extractTextFromPDF(file);
        setTranscript(text);
      } catch (err) {
        console.error("PDF parsing failed:", err);
      }
    } else {
      const reader = new FileReader();
      reader.onload = (event) => {
        setTranscript(event.target?.result);
      };
      reader.readAsText(file);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  async function generate() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/summarize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, instruction }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setSummary(data.summary);
    } catch (err) {
      setStatusMsg("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function sendEmail() {
    try {
      const res = await fetch(`${API_URL}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: emails,
          subject: "Meeting Summary",
          body: summary,
        }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed");
      showToast("Email sent successfully!");
      setStatusMsg("");
    } catch (err) {
      showToast("Failed to send email: " + err.message, "error");
      setStatusMsg("");
    }
  }

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  useEffect(() => {
    const savedDarkMode = localStorage.getItem("darkMode");
    if (savedDarkMode) {
      setDarkMode(JSON.parse(savedDarkMode));
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem("darkMode", JSON.stringify(newDarkMode));
  };

  return (
    <div className="min-h-screen pt-8 bg-white dark:bg-black transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-zinc-100 dark:text-white font-bold dark:bg-zinc-800 rounded-lg">
              MS
            </div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              AI Meeting Summarizer
            </h1>
          </div>
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
          >
            {darkMode ? (
              <Sun className="h-5 w-5 text-zinc-900 dark:text-zinc-100" />
            ) : (
              <Moon className="h-5 w-5 text-zinc-900 dark:text-zinc-100" />
            )}
          </button>
        </div>

        {/* File Upload Section */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Upload Transcript
          </h2>
          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
              dragActive
                ? "border-zinc-400 bg-zinc-50 dark:bg-zinc-900 dark:border-zinc-600"
                : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-600"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="mx-auto h-12 w-12 text-zinc-400 dark:text-zinc-500 mb-4" />
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              Drag and drop your transcript here, or click to select
            </p>
            <input
              type="file"
              accept=".txt,.pdf"
              onChange={handleFileInput}
              className="hidden"
              id="summary-upload"
            />
            <button
              type="button"
              onClick={() => document.getElementById("summary-upload")?.click()}
              className="px-6 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors font-medium"
            >
              Choose File
            </button>
          </div>
        </div>

        {/* Transcript Input */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Or paste transcript here
          </label>
          <textarea
            placeholder="Paste your meeting transcript here..."
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={8}
            className="w-full px-4 py-3 border border-zinc-500 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 dark:placeholder-zinc-400 focus:ring-2 focus:ring-zinc-500 focus:border-transparent resize-none transition-colors"
          />
        </div>

        {/* Instruction Input */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Summary Instructions
          </label>
          <input
            type="text"
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            className="w-full px-4 py-3 border border-zinc-500 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 dark:placeholder-zinc-400 focus:ring-2 focus:ring-zinc-500 focus:border-transparent transition-colors"
            placeholder="How would you like the summary formatted?"
          />
        </div>

        {/* Generate Button */}
        <div className="mb-8">
          <button
            onClick={generate}
            disabled={!transcript || loading}
            className="w-full px-6 py-4 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white dark:border-zinc-900 border-t-transparent"></div>
                Generating Summary...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                Generate Summary
              </>
            )}
          </button>
        </div>

        {/* Summary Output */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Generated Summary
          </label>
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={12}
            className="w-full px-4 py-3 border border-zinc-600 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 dark:placeholder-zinc-400 focus:ring-2 focus:ring-zinc-500 focus:border-transparent resize-none transition-colors"
            placeholder="Your AI-generated summary will appear here..."
          />
        </div>

        {/* Email Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Send Summary
          </h2>
          <input
            type="text"
            placeholder="Enter email addresses (comma-separated, Max 99 email addresses)"
            value={emails}
            onChange={(e) => setEmails(e.target.value)}
            className="w-full px-4 py-3 border border-zinc-500 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 dark:placeholder-zinc-400 focus:ring-2 focus:ring-zinc-500 focus:border-transparent transition-colors"
          />
          <button
            onClick={sendEmail}
            disabled={!summary || !emails}
            className="w-full px-6 py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium flex items-center justify-center gap-2 mb-16"
          >
            <Send className="h-4 w-4" />
            Send Email
          </button>
        </div>

        {/* Status Message */}
        {statusMsg && (
          <div className="mt-6 p-4 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
            <p className="text-zinc-900 dark:text-zinc-100">{statusMsg}</p>
          </div>
        )}
      </div>

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default App;
