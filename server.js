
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

  const language = typeof req.body?.language === "string"
    ? req.body.language
    : "English";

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

    const supportedLanguages = new Set([
      "English",
      "Urdu",
      "Pashto",
      "Hindko",
      "French",
      "Arabic"
    ]);

    const selectedLanguage = supportedLanguages.has(language)
      ? language
      : "English";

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

    const systemInstruction = [
      "You are GLOBAL AI, a clear and helpful assistant.",
      `The selected assistant is ${selectedAssistant}.`,
      `Reply in ${selectedLanguage}.`,
      "Be concise when appropriate, explain uncertainty, and do not claim unavailable tools or services."
    ].join(" ");

    const result = await googleAI.models.generateContent({
      model: modelName,
      contents,
      config: {
        systemInstruction,
        maxOutputTokens: 1800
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
