// const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// export const MODELS = {
//   vision: "meta-llama/llama-4-scout-17b-16e-instruct",
//   analysis: "openai/gpt-oss-120b",
// } as const;

// function getKey(): string {
//   const key = process.env.GROQ_API_KEY;
//   if (!key) throw new Error("GROQ_API_KEY manquant dans .env.local");
//   return key;
// }

// // ─── Appel Vision (image + texte) ────────────────────────────────────────────
// export async function groqVision(
//   imageBase64: string,
//   mimeType: string,
//   prompt: string
// ): Promise<string> {
//   const res = await fetch(GROQ_URL, {
//     method: "POST",
//     headers: {
//       Authorization: `Bearer ${getKey()}`,
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({
//       model: MODELS.vision,
//       messages: [
//         {
//           role: "user",
//           content: [
//             {
//               type: "image_url",
//               image_url: { url: `data:${mimeType};base64,${imageBase64}` },
//             },
//             { type: "text", text: prompt },
//           ],
//         },
//       ],
//       temperature: 0.2,
//       max_completion_tokens: 4096,
//     }),
//   });

//   if (!res.ok) {
//     const err = await res.text();
//     throw new Error(`Groq Vision ${res.status}: ${err}`);
//   }

//   const data = await res.json();
//   return data.choices[0].message.content as string;
// }

// // ─── Appel Analyse (texte seul) ───────────────────────────────────────────────
// export async function groqAnalysis(prompt: string): Promise<string> {
//   const res = await fetch(GROQ_URL, {
//     method: "POST",
//     headers: {
//       Authorization: `Bearer ${getKey()}`,
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({
//       model: MODELS.analysis,
//       messages: [{ role: "user", content: prompt }],
//       temperature: 0.4,
//       max_completion_tokens: 8192,
//     }),
//   });

//   if (!res.ok) {
//     const err = await res.text();
//     throw new Error(`Groq Analysis ${res.status}: ${err}`);
//   }

//   const data = await res.json();
//   return data.choices[0].message.content as string;
// }

// // ─── Extracteur JSON robuste ──────────────────────────────────────────────────
// export function extractJSON<T>(text: string): T {
//   const cleaned = text
//     .replace(/```json\s*/g, "")
//     .replace(/```\s*/g, "")
//     .trim();
//   const match = cleaned.match(/\{[\s\S]*\}/);
//   if (!match) throw new Error("Aucun JSON valide trouvé dans la réponse IA");
//   return JSON.parse(match[0]) as T;
// }
// ::::::::::::::::::::::::::::::::::::::::::::::::::::::GROQ MANDE:::::::::::::::::::::::::::::::::::

// const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// // Mise à jour vers des modèles gratuits et performants sur Groq
// export const MODELS = {
//   // Modèle Vision ultra-rapide et gratuit
//   vision: "meta-llama/llama-4-scout-17b-16e-instruct",
//   // Modèle Analyse parfait pour le JSON et les stats (remplace le 120b instable)
//   analysis: "llama-3.3-70b-versatile",
// } as const;

// function getKey(): string {
//   const key = process.env.GROQ_API_KEY;
//   if (!key) throw new Error("GROQ_API_KEY manquant dans .env.local");
//   return key;
// }

// // ─── Appel Vision (image + texte) ────────────────────────────────────────────
// export async function groqVision(
//   imageBase64: string,
//   mimeType: string,
//   prompt: string,
// ): Promise<string> {
//   const res = await fetch(GROQ_URL, {
//     method: "POST",
//     headers: {
//       Authorization: `Bearer ${getKey()}`,
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({
//       model: MODELS.vision,
//       messages: [
//         {
//           role: "user",
//           content: [
//             {
//               type: "image_url",
//               image_url: { url: `data:${mimeType};base64,${imageBase64}` },
//             },
//             { type: "text", text: prompt },
//           ],
//         },
//       ],
//       temperature: 0.2,
//       // Changement du paramètre pour compatibilité Groq
//       max_tokens: 4000,
//     }),
//   });

//   if (!res.ok) {
//     const err = await res.text();
//     throw new Error(`Groq Vision ${res.status}: ${err}`);
//   }

//   const data = await res.json();
//   return data.choices[0].message.content as string;
// }

// // ─── Appel Analyse (texte seul) ───────────────────────────────────────────────
// export async function groqAnalysis(prompt: string): Promise<string> {
//   const res = await fetch(GROQ_URL, {
//     method: "POST",
//     headers: {
//       Authorization: `Bearer ${getKey()}`,
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({
//       model: MODELS.analysis,
//       messages: [
//         {
//           role: "system",
//           content:
//             "You are a football prediction expert. You must return ONLY a JSON object.",
//         },
//         { role: "user", content: prompt },
//       ],
//       temperature: 0.1, // Plus bas pour éviter les erreurs de calcul
//       max_tokens: 3000,
//       // FORCE LE MODE JSON (indispensable pour éviter le texte inutile)
//       response_format: { type: "json_object" },
//     }),
//   });

//   if (!res.ok) {
//     const err = await res.text();
//     // Gestion spécifique du Rate Limit pour le debug
//     if (res.status === 429)
//       throw new Error("429: Rate Limit reached. Wait 6-10 seconds.");
//     throw new Error(`Groq Analysis ${res.status}: ${err}`);
//   }

//   const data = await res.json();

//   // Vérification de sécurité sur le contenu
//   const content = data.choices[0]?.message?.content;
//   if (!content) throw new Error("L'IA a renvoyé un contenu vide.");

//   return content as string;
// }

// // ─── Extracteur JSON robuste ──────────────────────────────────────────────────
// export function extractJSON<T>(text: string): T {
//   try {
//     // Nettoie les balises markdown si l'IA en a mis malgré le mode JSON
//     const cleaned = text
//       .replace(/```json\s*/g, "")
//       .replace(/```\s*/g, "")
//       .trim();

//     // Trouve le premier '{' et le dernier '}'
//     const start = cleaned.indexOf("{");
//     const end = cleaned.lastIndexOf("}");

//     if (start === -1 || end === -1) {
//       throw new Error("Format JSON introuvable dans la réponse.");
//     }

//     const jsonPart = cleaned.substring(start, end + 1);
//     return JSON.parse(jsonPart) as T;
//   } catch (e) {
//     console.error("Erreur de parsing JSON:", e);
//     throw new Error("Impossible de lire les prédictions de l'IA.");
//   }
// }
// ::::::::::::::::::::::::::::::::::::::::::::Nouveau model ::::::::::::::::::::::::::::
// ─── Vision reste sur Groq ───────────────────────────────────────────────
// const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// export const MODELS = {
//   vision: "meta-llama/llama-4-scout-17b-16e-instruct", // Groq Vision
// } as const;

// function getGroqKey(): string {
//   const key = process.env.GROQ_API_KEY;
//   if (!key) throw new Error("GROQ_API_KEY manquant dans .env.local");
//   return key;
// }

// export async function groqVision(
//   imageBase64: string,
//   mimeType: string,
//   prompt: string,
// ): Promise<string> {
//   const res = await fetch(GROQ_URL, {
//     method: "POST",
//     headers: {
//       Authorization: `Bearer ${getGroqKey()}`,
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({
//       model: MODELS.vision,
//       messages: [
//         {
//           role: "user",
//           content: [
//             {
//               type: "image_url",
//               image_url: { url: `data:${mimeType};base64,${imageBase64}` },
//             },
//             { type: "text", text: prompt },
//           ],
//         },
//       ],
//       temperature: 0.2,
//       max_tokens: 4000,
//     }),
//   });

//   if (!res.ok) {
//     const err = await res.text();
//     throw new Error(`Groq Vision ${res.status}: ${err}`);
//   }

//   const data = await res.json();
//   return data.choices[0].message.content as string;
// }

// // ─── Analyse sur Google Gemini ─────────────────────────────────────────────
// const GOOGLE_AI_URL =
//   "https://generativelanguage.googleapis.com/v1beta2/models/gemini-3-flash-preview:generate";

// export const GEMINI_MODEL = "gemini-3-flash-preview";

// function getGoogleKey(): string {
//   const key = process.env.GOOGLE_API_KEY;
//   if (!key) throw new Error("GOOGLE_API_KEY manquant dans .env.local");
//   return key;
// }

// export async function groqAnalysis(prompt: string): Promise<string> {
//   const res = await fetch(GOOGLE_AI_URL, {
//     method: "POST",
//     headers: {
//       Authorization: `Bearer ${getGoogleKey()}`,
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({
//       model: GEMINI_MODEL,
//       prompt: [
//         {
//           author: "system",
//           content: [
//             {
//               type: "text",
//               text: "You are a football prediction expert. Return ONLY a JSON object with predictions for all fixtures. Respect fixtures.length.",
//             },
//           ],
//         },
//         { author: "user", content: [{ type: "text", text: prompt }] },
//       ],
//       temperature: 0.1,
//       maxOutputTokens: 6000,
//     }),
//   });

//   if (!res.ok) {
//     const err = await res.text();
//     if (res.status === 429)
//       throw new Error("429: Rate Limit reached. Wait a few seconds.");
//     throw new Error(`Google Analysis ${res.status}: ${err}`);
//   }

//   const data = await res.json();
//   const content = data.candidates?.[0]?.content;
//   if (!content) throw new Error("L'IA a renvoyé un contenu vide.");

//   return content;
// }

// // ─── Extracteur JSON robuste (inchangé) ──────────────────────────────────
// export function extractJSON<T>(text: string): T {
//   try {
//     const cleaned = text
//       .replace(/```json\s*/g, "")
//       .replace(/```\s*/g, "")
//       .trim();
//     const start = cleaned.indexOf("{");
//     const end = cleaned.lastIndexOf("}");
//     if (start === -1 || end === -1)
//       throw new Error("Format JSON introuvable dans la réponse.");
//     const jsonPart = cleaned.substring(start, end + 1);
//     return JSON.parse(jsonPart) as T;
//   } catch (e) {
//     console.error("Erreur de parsing JSON:", e);
//     throw new Error("Impossible de lire les prédictions de l'IA.");
//   }
// }

// ─── Groq Vision (inchangé) ───────────────────────────────────────────────

const GROQ_API_KEY = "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";
const GOOGLE_API_KEY = "AIzaSyDsc8YdcYiFK19L6QE_FLkrKq_EkugtZqw";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export const MODELS = {
  vision: "meta-llama/llama-4-scout-17b-16e-instruct",
} as const;

function getGroqKey(): string {
  const key = GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY manquant dans .env.local");
  return key;
}

export async function groqVision(
  imageBase64: string,
  mimeType: string,
  prompt: string,
): Promise<string> {
  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getGroqKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODELS.vision,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: `data:${mimeType};base64,${imageBase64}` },
            },
            { type: "text", text: prompt },
          ],
        },
      ],
      temperature: 0.2,
      max_tokens: 4000,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq Vision ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.choices[0].message.content as string;
}

// ─── Analyse Gemini via SDK officiel (@google/genai) ─────────────────────
// Installation : npm install @google/genai
// Même SDK que ton projet Python (google-genai)
import { GoogleGenAI } from "@google/genai";

// Le modèle exact de ton config.py — change-le si nécessaire
const GEMINI_MODEL = "gemini-2.5-flash-lite";

function getGoogleKey(): string {
  const key = GOOGLE_API_KEY;
  if (!key) throw new Error("GOOGLE_API_KEY manquant dans .env.local");
  return key;
}

export async function groqAnalysis(prompt: string): Promise<string> {
  console.log("🌐 [groqAnalysis] Appel Gemini via SDK officiel...");
  console.log("  → Modèle :", GEMINI_MODEL);
  console.log("  → Longueur prompt :", prompt.length, "chars");

  // Exactement comme ton Python :
  // client = genai.Client(api_key=api_key)
  // resp = client.models.generate_content(model=GEMINI_MODEL, contents=prompt)
  const client = new GoogleGenAI({ apiKey: getGoogleKey() });

  const response = await client.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      temperature: 0.1,
      maxOutputTokens: 8000,
      systemInstruction:
        "You are a football prediction expert. Return ONLY valid JSON. No markdown, no explanation.",
    },
  });

  const text = response.text;
  console.log("  → ✅ Réponse reçue, longueur :", text?.length ?? 0);
  console.log("  → Début :", text?.slice(0, 200));

  if (!text) throw new Error("Gemini a renvoyé un texte vide.");
  return text;
}

// ─── Extracteur JSON robuste ──────────────────────────────────────────────
// export function extractJSON<T>(text: string): T {
//   console.log("  → [extractJSON] input length :", text?.length ?? 0);

//   try {
//     const cleaned = String(text)
//       .replace(/```json\s*/g, "")
//       .replace(/```\s*/g, "")
//       .trim();

//     const start = cleaned.indexOf("{");
//     const end = cleaned.lastIndexOf("}");

//     if (start === -1 || end === -1) {
//       console.error(
//         "  → ❌ [extractJSON] Pas de {} trouvé :",
//         cleaned.slice(0, 300),
//       );
//       throw new Error("Format JSON introuvable dans la réponse.");
//     }

//     const jsonPart = cleaned.substring(start, end + 1);
//     console.log("  → [extractJSON] JSON length :", jsonPart.length);

//     const parsed = JSON.parse(jsonPart) as T;
//     console.log("  → ✅ [extractJSON] Parsing OK");
//     return parsed;
//   } catch (e) {
//     console.error("  → ❌ [extractJSON] Erreur :", e);
//     throw new Error("Impossible de lire les prédictions de l'IA.");
//   }
// }
export function extractJSON<T>(text: string): T {
  console.log("  → [extractJSON] input length :", text?.length ?? 0);
  console.log("  → [extractJSON] début :", text?.slice(0, 300));

  try {
    const cleaned = String(text)
      .replace(/```json\s*/gi, "")
      .replace(/```\s*/g, "")
      .trim();

    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start === -1 || end === -1) {
      console.error(
        "  → ❌ [extractJSON] Pas de {} trouvé dans :",
        cleaned.slice(0, 500),
      );
      throw new Error("Format JSON introuvable dans la réponse.");
    }

    const jsonPart = cleaned.substring(start, end + 1);
    console.log("  → [extractJSON] JSON extrait length :", jsonPart.length);
    console.log("  → [extractJSON] début JSON :", jsonPart.slice(0, 200));
    console.log("  → [extractJSON] fin JSON :", jsonPart.slice(-200));

    const parsed = JSON.parse(jsonPart) as T;
    console.log("  → ✅ [extractJSON] Parsing OK");
    return parsed;
  } catch (e: any) {
    console.error("  → ❌ [extractJSON] Erreur complète :", e.message);
    console.error(
      "  → ❌ [extractJSON] Texte brut reçu :",
      text?.slice(0, 1000),
    );
    throw new Error(
      `Impossible de lire les prédictions de l'IA. Détail: ${e.message}`,
    );
  }
}
