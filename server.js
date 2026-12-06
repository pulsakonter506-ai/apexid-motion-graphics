import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const provider = (process.env.AI_PROVIDER || "openai").toLowerCase();
const apiKey = process.env.AI_API_KEY;
const model = process.env.AI_MODEL || defaultModel(provider);

function defaultModel(p) {
  if (p === "anthropic") return "claude-3-5-haiku-latest";
  if (p === "gemini") return "gemini-2.0-flash";
  return "gpt-4o-mini";
}

async function askAI(system, user) {
  if (!apiKey) throw new Error("API_KEY_MISSING: API key belum dipasang di environment server.");
  if (provider === "openai") {
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method:"POST", headers:{"Authorization":`Bearer ${apiKey}`,"Content-Type":"application/json"},
      body:JSON.stringify({model, temperature:0.4, messages:[{role:"system",content:system},{role:"user",content:user}]})
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error?.message || `OpenAI error ${r.status}`);
    return d.choices?.[0]?.message?.content || "";
  }
  if (provider === "anthropic") {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method:"POST", headers:{"x-api-key":apiKey,"anthropic-version":"2023-06-01","content-type":"application/json"},
      body:JSON.stringify({model,max_tokens:1800,system,messages:[{role:"user",content:user}]})
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error?.message || `Anthropic error ${r.status}`);
    return (d.content || []).filter(x=>x.type==="text").map(x=>x.text).join("\n");
  }
  if (provider === "gemini") {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const r = await fetch(url, {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
      systemInstruction:{parts:[{text:system}]},
      contents:[{role:"user",parts:[{text:user}]}],
      generationConfig:{temperature:0.4,maxOutputTokens:1800}
    })});
    const d = await r.json();
    if (!r.ok) throw new Error(d.error?.message || `Gemini error ${r.status}`);
    return d.candidates?.[0]?.content?.parts?.map(x=>x.text||"").join("\n") || "";
  }
  throw new Error("AI_PROVIDER tidak dikenal. Gunakan openai, gemini, atau anthropic.");
}

const agents = [
  {name:"APE — CEO", role:"Susun rencana kerja singkat dan pembagian tugas untuk tim Apexid berdasarkan permintaan pengguna."},
  {name:"XID — Creative Director", role:"Buat arahan kreatif, sudut cerita, hook, dan pendekatan visual yang cocok untuk konten otomotif."},
  {name:"REX — Researcher", role:"Susun ringkasan riset awal dari pengetahuan model. Jangan mengarang sumber, angka, tanggal, atau kutipan. Tandai informasi yang perlu verifikasi eksternal."},
  {name:"NOVA — Scriptwriter", role:"Buat naskah video berbahasa Indonesia yang menarik, jelas, dan sesuai arahan serta ringkasan riset."},
  {name:"ATLAS — Fact Checker", role:"Audit hasil sebelumnya. Tandai klaim yang belum terverifikasi, potensi kesalahan, dan berikan versi akhir yang lebih aman secara faktual."}
];

app.get("/api/health", (_req,res) => {
  res.json({ok:true, app:"APEXID AI OFFICE", provider, model, aiConfigured:Boolean(apiKey)});
});

app.post("/api/tasks", async (req,res) => {
  const task = typeof req.body?.task === "string" ? req.body.task.trim() : "";
  if (!task) return res.status(400).json({error:"Isi tugas terlebih dahulu."});
  if (task.length > 5000) return res.status(400).json({error:"Tugas terlalu panjang (maksimal 5000 karakter)."});
  if (!apiKey) return res.status(503).json({error:"API key belum dipasang. Isi AI_PROVIDER, AI_API_KEY, dan AI_MODEL pada environment server."});
  try {
    const outputs = [];
    let context = `PERINTAH PEMILIK APEXID:\n${task}`;
    for (const agent of agents) {
      const result = await askAI(
        `Kamu adalah ${agent.name}, bagian dari APEXID AI OFFICE. ${agent.role} Jawab dalam bahasa Indonesia. Jangan mengklaim telah melakukan browsing atau memeriksa sumber eksternal jika tidak tersedia.`,
        `${context}\n\nTugas khusus kamu: ${agent.role}\nBerikan hasil yang bisa dipakai agent berikutnya.`
      );
      outputs.push({agent:agent.name, output:result});
      context += `\n\nHASIL ${agent.name}:\n${result}`;
    }
    const report = outputs.map(x=>`【${x.agent}】\n${x.output}`).join("\n\n────────────────────\n\n");
    res.json({ok:true, report, outputs});
  } catch (err) {
    console.error(err);
    res.status(502).json({error:err.message || "Gagal menghubungi penyedia AI."});
  }
});

app.get("*", (_req,res) => res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(PORT, () => console.log(`APEXID AI OFFICE berjalan pada port ${PORT}`));
