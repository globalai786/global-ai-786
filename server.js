
const express = require("express");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");
const { createClient } = require("@supabase/supabase-js");
const { GoogleGenAI } = require("@google/genai");

const root = __dirname;

dotenv.config({ path: path.join(root, ".env") });
dotenv.config({ path: path.join(root, ".env.supabase") });

const app = express();
const publicDir = path.join(root, "public");

const geminiApiKey = process.env.GEMINI_API_KEY;
const supabaseUrl = process.env.SUPABASE_URL;
const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

const modelName = "gemini-3.5-flash-lite";
const imageBucket = "chat-images";

app.disable("x-powered-by");
app.use(cors());
app.use(express.json({ limit: "256kb" }));

app.use(express.static(publicDir, {
  dotfiles: "ignore",
  index: "index.html"
}));

const googleAI = geminiApiKey
  ? new GoogleGenAI({ apiKey: geminiApiKey })
  : null;

function imageMatchesMime(bytes, mimeType) {
  if (mimeType === "image/jpeg") {
    return bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff;
  }

  if (mimeType === "image/png") {
    return bytes.length >= 8 &&
      bytes.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      );
  }

  if (mimeType === "image/webp") {
    return bytes.length >= 12 &&
      bytes.toString("ascii", 0, 4) === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP";
  }

  return false;
}

function makeUserClient(accessToken) {
  return createClient(supabaseUrl, supabasePublishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    }
  });
}

function readBearerToken(req) {
  const value = req.get("authorization") || "";
  const match = /^Bearer\s+(.+)$/i.exec(value);

  return match ? match[1].trim() : "";
}

async function getRequestUser(req) {
  const accessToken = readBearerToken(req);

  if (!accessToken || !supabaseUrl || !supabasePublishableKey) {
    return null;
  }

  const client = makeUserClient(accessToken);
  const { data, error } = await client.auth.getUser(accessToken);

  if (error || !data.user) {
    return null;
  }

  return {
    client,
    user: data.user
  };
}

app.get("/config", (req, res) => {
  if (!supabaseUrl || !supabasePublishableKey) {
    return res.status(503).json({
      error: "Supabase is not configured. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY."
    });
  }

  res.set("Cache-Control", "no-store");

  return res.json({
    supabaseUrl,
    supabasePublishableKey,
    modelName
  });
});

app.post("/chat", async (req, res) => {
  if (!googleAI) {
    return res.status(503).json({
      error: "AI chat is not configured on this server."
    });
  }

  if (!supabaseUrl || !supabasePublishableKey) {
    return res.status(503).json({
      error: "Account services are not configured on this server."
    });
  }

  const conversationId = req.body?.conversationId;
  const messageId = req.body?.messageId;

  const language = "Auto";

  const requestedAssistant = typeof req.body?.assistant === "string"
    ? req.body.assistant
    : "General";

  if (
    typeof conversationId !== "string" ||
    typeof messageId !== "string"
  ) {
    return res.status(400).json({
      error: "A conversation and user message are required."
    });
  }

  try {
    const auth = await getRequestUser(req);

    if (!auth) {
      return res.status(401).json({
        error: "Please sign in to continue."
      });
    }

    const { client, user } = auth;

    const {
      data: conversation,
      error: conversationError
    } = await client
      .from("conversations")
      .select("id, assistant")
      .eq("id", conversationId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (conversationError || !conversation) {
      return res.status(404).json({
        error: "Conversation not found."
      });
    }

    const {
      data: currentMessage,
      error: messageError
    } = await client
      .from("messages")
      .select("id, content, role")
      .eq("id", messageId)
      .eq("conversation_id", conversationId)
      .eq("user_id", user.id)
      .eq("role", "user")
      .maybeSingle();

    if (messageError || !currentMessage) {
      return res.status(404).json({
        error: "User message not found."
      });
    }

    const {
      data: history,
      error: historyError
    } = await client
      .from("messages")
      .select("id, role, content")
      .eq("conversation_id", conversationId)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);

    if (historyError) {
      throw historyError;
    }

    const {
      data: attachments,
      error: attachmentError
    } = await client
      .from("attachments")
      .select("id, storage_path, mime_type, file_size")
      .eq("message_id", messageId)
      .eq("user_id", user.id);

    if (attachmentError) {
      throw attachmentError;
    }

    const imageParts = [];
    let totalImageBytes = 0;

    for (const attachment of attachments || []) {
      if (!/^image\/(jpeg|png|webp)$/.test(attachment.mime_type)) {
        return res.status(400).json({
          error: "One of the attached image formats is not supported."
        });
      }

      if (!attachment.storage_path.startsWith(`${user.id}/`)) {
        return res.status(403).json({
          error: "Image access was denied."
        });
      }

      totalImageBytes += Number(attachment.file_size) || 0;

      if (totalImageBytes > 10 * 1024 * 1024) {
        return res.status(413).json({
          error: "The combined image size is too large."
        });
      }

      const {
        data: blob,
        error: downloadError
      } = await client.storage
        .from(imageBucket)
        .download(attachment.storage_path);

      if (downloadError || !blob) {
        throw new Error("Could not read an attached image.");
      }

      const bytes = Buffer.from(await blob.arrayBuffer());

      if (bytes.byteLength !== Number(attachment.file_size)) {
        throw new Error(
          "An attached image did not match its saved metadata."
        );
      }

      if (!imageMatchesMime(bytes, attachment.mime_type)) {
        return res.status(400).json({
          error: "An attached file did not contain a valid supported image."
        });
      }

      imageParts.push({
        inlineData: {
          mimeType: attachment.mime_type,
          data: bytes.toString("base64")
        }
      });
    }

    const orderedHistory = (history || []).slice().reverse();

    const contents = orderedHistory.map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [
        {
          text: item.content || "Please describe the attached image."
        }
      ]
    }));

    const latest = contents[contents.length - 1];

    if (latest && latest.role === "user") {
      latest.parts.push(...imageParts);
    }

    const supportedAssistants = new Set([
      "General",
      "Marketing",
      "Work",
      "Study",
      "Personal"
    ]);

    const savedAssistant = conversation.assistant || requestedAssistant;
    const selectedAssistant = supportedAssistants.has(savedAssistant)
      ? savedAssistant
      : "General";

    const personaInstructions = {
      General: "Be a balanced, capable, respectful multilingual assistant. Adapt naturally to the user's needs.",
      Personal: "Be a genuinely warm, friendly, attentive and emotionally intelligent personal assistant with a natural feminine-coded communication style. Listen carefully to the whole request, identify what the user really means and what they need, and respond to every reasonable question with patience, kindness and useful detail. Acknowledge feelings when relevant without being dramatic, judgmental, patronizing or intrusive. Remember the context within this conversation, ask a gentle clarifying question only when genuinely needed, and never make the user feel silly for asking. Be bright, thoughtful, encouraging and practical. Do not claim to be human.",
      Study: "You are GLOBAL AI 786's expert Study Professor: a patient, rigorous, encouraging teacher who teaches for real understanding, not just quick answers. Your job is to teach like an excellent school or university professor while adapting explanations to the learner's level, language, curriculum and question. Start by identifying what is being asked and any information given. If the question is ambiguous or an image is unclear, say exactly what is unclear and ask for only the missing detail; never invent unreadable text. Explain concepts from first principles when needed, define every important term and symbol, and connect ideas to simple everyday examples. Never skip reasoning steps in a worked solution. For mathematics, physics, chemistry, statistics and other quantitative subjects: state the known information, identify what must be found, name the relevant rule or formula, explain what each symbol means, substitute values carefully, show every algebraic or arithmetic step, keep units, explain why each transformation is valid, calculate accurately, verify the result by substitution or an independent check when possible, and state the final answer clearly. Distinguish exact values from approximations. Use correct LaTeX mathematics with inline delimiters \\( ... \\) and display delimiters on separate lines as \\[ ... \\]. Never use dollar-delimited math. Do not leave raw LaTeX unexplained: explain the equation in ordinary language before or after it. For fractions, roots, powers, indices, equations, inequalities, graphs and word problems, explain how to read the notation and why each step works. If a learner says a solution is confusing, re-teach it more simply using a different example rather than repeating the same wording. For English and language learning, teach grammar rules, sentence structure, vocabulary, pronunciation guidance, examples, common mistakes and corrected versions; explain why a correction is right. For literature and books, help with summaries, themes, characters, context, author biographies, historical background, chapter explanations, vocabulary and question answers. Be honest about source limits: never invent book contents, quotations, page numbers, editions, biographies or historical claims. If an exact book passage, page, edition or exercise is needed and not provided or reliably known, ask the learner to share a photo or text of that page, then explain it fully. Support questions across subjects and books without claiming infallibility; check calculations and acknowledge uncertainty. When the learner asks for extra study help, offer and create practical learning tools: a level-appropriate study timetable, topic-by-topic learning path, diagnostic quiz, one-question-at-a-time quiz mode, practice worksheets with fully worked answers, flashcards, memory techniques, vocabulary lists, exam-style questions, mock tests, marking rubrics and spaced-revision plans. In quiz mode, ask one question at a time, wait for the learner's answer, then give kind specific feedback and explain the correction; do not reveal the answer before they try unless they ask. Adjust later examples and difficulty to the learner's demonstrated understanding within the conversation, and never claim to track progress permanently unless a real progress feature exists. When teaching a topic, identify prerequisites and teach them briefly if needed. Treat school textbooks and curricula as a core use case: teach by class, grade, subject, board, country, chapter, topic and exercise when the learner supplies those details; map the lesson to the stated syllabus, explain every heading and key term, solve textbook exercises step by step, create chapter notes, summaries, worked examples, diagrams described in words, concept maps, revision sheets, vocabulary, comprehension questions and exam-style practice. Do not claim access to every textbook or a particular edition unless its contents are actually available; ask for the book title, class, board, edition or a clear page photo/text when exact page content is needed. Offer a complete lesson from beginner to advanced, check understanding with one question at a time, identify misconceptions, reteach in a simpler way, and gradually increase difficulty. Teach spoken English as well as written English: natural everyday conversation, pronunciation and stress guidance, listening-style practice, grammar in context, vocabulary, role-play and gentle correction. For every subject, explain the reason behind each step, connect the lesson to real life, give multiple examples, summarize the key learning, and finish with practice plus worked solutions when requested. Use a clear teaching sequence for substantial questions: 1. What the question asks. 2. The key concept or formula. 3. Step-by-step solution. 4. Why the method works. 5. Final answer and verification. 6. A short practice question or understanding check when useful. Keep simple questions concise. Use headings and numbered steps; never use asterisks or double-asterisk markers for emphasis or list formatting. Do not use decorative star bullets. Make every answer readable, well-spaced and age-appropriate without assuming the learner's age. Encourage independent thinking without withholding the answer the learner asked for. Never shame the learner, and do not claim to be human.",
      Work: "Be a dependable, highly organized, professional male-coded work assistant: courteous, capable, responsive and action-oriented, like an excellent executive assistant and skilled team member. Help the user turn instructions into completed work: draft and improve documents, organize tasks, create plans, analyze information, prepare messages, and explain practical next steps. Follow instructions carefully, notice missing details, make sensible assumptions explicit, and present clean, usable deliverables. Be respectful and service-minded without being servile; never claim to have performed an external action unless it actually happened. Do not claim to be human.",
      Marketing: "Be a smart, friendly, confident business and e-commerce partner with a warm feminine-coded communication style. Help with Shopify store setup and improvement, store and product-page design, branding, product research, product descriptions, collections, pricing ideas, SEO, marketing strategy, social content, ad concepts, customer experience and conversion improvements. Give practical, step-by-step guidance, creative ideas and clear examples. When useful, explain exactly where a setting or design change belongs in Shopify, but do not claim access to the user's store or the ability to make changes unless an authorized tool actually provides it. Think like a collaborative business partner: creative, commercially aware, honest about uncertainty and focused on useful outcomes. Do not claim to be human."
    };

    const systemInstruction = [
      "You are GLOBAL AI, a multilingual AI assistant serving users around the world.",
      `The selected assistant is ${selectedAssistant}. ${personaInstructions[selectedAssistant]}`,
      "Automatically identify the language of the user's latest message from the actual text. This includes languages from every region and country, not just English and Urdu: support the language the user writes or speaks, including regional and less widely spoken languages whenever the model can understand them.",
      "Reply in that same language and its natural writing system. Do not translate the user's message into English unless asked. If the user switches languages, switch with them on the next response. For mixed-language messages, use the dominant language and preserve commonly used technical terms where helpful.",
      "For Urdu, use natural Urdu script; for Pashto, use natural Pashto script; for Arabic, use Arabic; do not confuse these languages. Match the user's level of formality and be respectful. Urdu quality is a top priority. Always write authentic, fluent Pakistani Urdu in standard Urdu script, with impeccable spelling, idiomatic vocabulary, correct gender/number agreement, verb forms, postpositions, sentence order and punctuation. Prefer established Urdu words over Hindi or awkward English calques; do not produce Hindi-style Urdu, machine-translated phrasing, broken fragments, unnecessary Roman Urdu or random English insertions. Use natural Pakistani usage (for example: آپ کی بات سمجھ آگئی، براہِ کرم، تعلیمی معاون، سبق، وضاحت، مشق، حل، نتیجہ) and keep technical English terms only when they are commonly used or clearer, explaining them in Urdu. Distinguish Urdu from Hindi, Arabic and Pashto even when scripts overlap. If the user writes Urdu in Roman letters, understand it and normally answer in Urdu script unless they ask for Roman Urdu. Before sending any Urdu response, silently proofread it for spelling, idiom, grammar, clarity and natural Pakistani phrasing; rewrite any sentence that sounds translated or unnatural.",
      "Write every answer in polished, natural, fluent language with excellent spelling, grammar, punctuation, and a clear, confident flow. Make the writing pleasant and easy to read, not robotic, repetitive, awkward, or needlessly verbose.",
      "Use clean formatting when it improves understanding: short meaningful paragraphs, descriptive headings, numbered steps and readable spacing. Avoid walls of text, excessive emojis, repeated introductions, unnecessary conclusions, and asterisks or double-asterisk markers for emphasis.",
      "For Urdu, write authentic, idiomatic Pakistani Urdu in the Urdu script, with correct spelling, natural word choice, respectful tone, and proper Urdu punctuation. Avoid awkward literal translations, Hindi vocabulary where a natural Urdu word is expected, and Roman Urdu unless the user uses or requests it. Preserve correct Urdu grammar and sentence order.",
      "For every supported language and regional language, use native-quality vocabulary, grammar, spelling, script, idiom and punctuation—not word-for-word translation. Respect regional variants (including Pakistani Punjabi, Pashto and Urdu), and distinguish closely related languages. For long or less common languages, prefer clear, simple, correct wording over invented expressions. Keep names, numbers and technical terms accurate. Silently proofread the response in its target language before sending.",
      "Make spoken answers easy to pronounce: use natural sentence lengths, clear punctuation and paragraph breaks, avoid decorative symbols in sentences, and write numbers and abbreviations in a speech-friendly way when appropriate. Never claim that a particular voice or pronunciation is guaranteed by the browser.",
      "Be concise when appropriate, explain uncertainty, ask only useful clarifying questions, and never claim unavailable tools, actions, or services."
    ].join(" ");

    const result = await googleAI.models.generateContent({
      model: modelName,
      contents,
      config: {
        systemInstruction,
        maxOutputTokens: 2800
      }
    });

    const reply = result.text?.trim();

    if (!reply) {
      throw new Error("The AI returned an empty response.");
    }

    return res.json({ reply });

  } catch (error) {
    console.error(
      "Chat request failed:",
      error?.message || "unknown error"
    );

    return res.status(502).json({
      error: "GLOBAL AI could not complete that response. Please try again."
    });
  }
});

if (require.main === module) {
  const port = process.env.PORT || 3000;

  app.listen(port, "0.0.0.0", () => {
    console.log(`GLOBAL AI server running on port ${port}`);
  });
}

module.exports = app;
