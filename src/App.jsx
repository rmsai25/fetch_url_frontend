import { useState } from "react";
import "./App.css";

export default function App() {
  const [url, setUrl] = useState(""); // single URL input
  const [result, setResult] = useState(null);
  const [statusInfo, setStatusInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000/api/scrape";

  const logAndShow = (label, status, body) => {
    console.log(label, { status, body });
    setStatusInfo(`${label} — HTTP ${status}`);
    setResult(body);
  };

  // Single URL POST
  async function handleScrape() {
    setLoading(true);
    setStatusInfo("");
    setResult(null);
    try {
      const urlTrim = url.trim();
      if (!urlTrim) {
        setStatusInfo("Please enter a URL");
        setLoading(false);
        return;
      }

      const res = await fetch(`${API_BASE}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlTrim }),
      });

      if (!res.ok) {
        const ct = res.headers.get("content-type") || "";
        const body = ct.includes("application/json") ? await res.json() : await res.text();
        logAndShow("POST ERROR", res.status, body);
        setLoading(false);
        return;
      }

      const data = await res.json();
      logAndShow("POST OK", res.status, data);
    } catch (err) {
      console.error("POST fetch error", err);
      setStatusInfo(`POST fetch error: ${err.message}`);
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  // Single URL GET
  async function handleFetch() {
    setLoading(true);
    setStatusInfo("");
    setResult(null);
    try {
      const urlTrim = url.trim();
      if (!urlTrim) {
        setStatusInfo("Please enter a URL");
        setLoading(false);
        return;
      }

      const fetchUrl = `${API_BASE}/by_url?url=${encodeURIComponent(urlTrim)}`;
      const res = await fetch(fetchUrl, { method: "GET" });

      if (!res.ok) {
        const ct = res.headers.get("content-type") || "";
        const body = ct.includes("application/json") ? await res.json() : await res.text();
        logAndShow("GET ERROR", res.status, body);
        setLoading(false);
        return;
      }

      const data = await res.json();
      logAndShow("GET OK", res.status, data);
    } catch (err) {
      console.error("GET fetch error", err);
      setStatusInfo(`GET fetch error: ${err.message}`);
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  // ✅ New: Batch POST multiple URLs
  async function handleBatchScrape() {
    setLoading(true);
    setStatusInfo("");
    setResult(null);
    try {
      const urlTrim = url.trim();
      if (!urlTrim) {
        setStatusInfo("Please enter at least one URL");
        setLoading(false);
        return;
      }

      // Support multiple URLs separated by comma
      const urlsArray = urlTrim.split(",").map(u => u.trim()).filter(Boolean);

      const res = await fetch(`${API_BASE}/batch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urls: urlsArray }),
      });

      if (!res.ok) {
        const ct = res.headers.get("content-type") || "";
        const body = ct.includes("application/json") ? await res.json() : await res.text();
        logAndShow("BATCH POST ERROR", res.status, body);
        setLoading(false);
        return;
      }

      const data = await res.json();
      logAndShow("BATCH POST OK", res.status, data);
    } catch (err) {
      console.error("BATCH POST fetch error", err);
      setStatusInfo(`BATCH POST fetch error: ${err.message}`);
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="App">
      <h1>Web Scraper UI (debug)</h1>

      <input
        type="text"
        placeholder="Enter URL or multiple URLs (comma-separated)"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />

      <div>
        <button onClick={handleScrape} disabled={loading}>
          {loading ? "Working..." : "Scrape & Save (POST)"}
        </button>
        <button onClick={handleFetch} disabled={loading}>
          {loading ? "Working..." : "Fetch from DB (GET)"}
        </button>
        <button onClick={handleBatchScrape} disabled={loading}>
          {loading ? "Working..." : "Scrape & Save Multiple URLs"}
        </button>
      </div>

      <div style={{ marginTop: 16 }}>
        <strong>Status:</strong> <span>{statusInfo}</span>
      </div>

      <div style={{ marginTop: 12 }}>
        <h3>Response (raw)</h3>
        {result ? (
          <div
            style={{
              whiteSpace: "pre-wrap",
              background: "#fff",
              padding: 12,
              borderRadius: 8,
              textAlign: "left",
            }}
          >
            {Array.isArray(result) ? (
              result.map((r, i) => (
                <div key={i} style={{ marginBottom: 16 }}>
                  <p><strong>URL:</strong> {r.url}</p>
                  <pre style={{ whiteSpace: "pre-wrap", margin: 0 }}>{r.content}</pre>
                </div>
              ))
            ) : (
              <>
                {result.url && <p><strong>URL:</strong> {result.url}</p>}
                {result.content && <pre style={{ whiteSpace: "pre-wrap", margin: 0 }}>{result.content}</pre>}
              </>
            )}
          </div>
        ) : (
          <pre
            style={{
              whiteSpace: "pre-wrap",
              background: "#fff",
              padding: 12,
              borderRadius: 8,
            }}
          >
            No response yet
          </pre>
        )}
      </div>

      <div style={{ marginTop: 12, color: "#666", fontSize: 12 }}>
        <p>Backend base used: <code>{API_BASE}</code></p>
        <p>Open devtools (Console & Network) to see full request/response details.</p>
      </div>
    </div>
  );
}
