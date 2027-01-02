(() => {
  "use strict";

  const BUCKET = "chat-images";
  const MAX_FILE_BYTES = 8 * 1024 * 1024;
  const MAX_MESSAGE_IMAGE_BYTES = 10 * 1024 * 1024;
  const MAX_FILES = 4;
  const MERGE_DB = "global-ai-guest-merge";
  const MERGE_STORE = "pending";
  const LANGUAGES = {
    English: { code: "en", dir: "ltr", speech: "en-US" },
    Urdu: { code: "ur", dir: "rtl", speech: "ur-PK" },
    Pashto: { code: "ps", dir: "rtl", speech: "ps" },
    Hindko: { code: "ur", dir: "rtl", speech: "ur-PK" },
    French: { code: "fr", dir: "ltr", speech: "fr-FR" },
    Arabic: { code: "ar", dir: "rtl", speech: "ar-SA" }
  };
  const TRANSLATIONS = {
    English: { login: "Log in", signup: "Sign up", newChat: "New chat", workspace: "Workspace", aiChat: "AI Chat", gallery: "Gallery", history: "Chat history", assistants: "Assistants", marketing: "Market assistant", work: "Work assistant", study: "Study assistant", personal: "Personal assistant", account: "Account", savedAnswers: "Saved answers", settings: "Settings", logout: "Log out", attach: "Attach images", dictate: "Start voice typing", send: "Send message", voiceChat: "Start voice chat", guest: "Continue as guest", loginHeading: "Welcome to Global AI", loginSubtitle: "Sign in to continue to your workspace.", signupHeading: "Create your Global AI account", signupSubtitle: "Create an account to sync your chats, images, and saved answers.", name: "Your name", email: "Email", password: "Password", forgot: "Forgot password?", show: "Show", hide: "Hide" },
    Urdu: { login: "لاگ اِن", signup: "اکاؤنٹ بنائیں", newChat: "نئی گفتگو", workspace: "ورک اسپیس", aiChat: "اے آئی چیٹ", gallery: "گیلری", history: "گفتگو کی تاریخ", assistants: "معاونین", marketing: "مارکیٹنگ معاون", work: "کام کا معاون", study: "تعلیم کا معاون", personal: "ذاتی معاون", account: "اکاؤنٹ", savedAnswers: "محفوظ جوابات", settings: "ترتیبات", logout: "لاگ آؤٹ", attach: "تصاویر منسلک کریں", dictate: "آواز سے لکھیں", send: "پیغام بھیجیں", voiceChat: "وائس چیٹ شروع کریں", guest: "مہمان کے طور پر جاری رکھیں", loginHeading: "Global AI میں خوش آمدید", loginSubtitle: "اپنے ورک اسپیس میں جانے کے لیے لاگ اِن کریں۔", signupHeading: "Global AI اکاؤنٹ بنائیں", signupSubtitle: "اپنی گفتگو، تصاویر اور محفوظ جوابات ہم آہنگ کرنے کے لیے اکاؤنٹ بنائیں۔", name: "آپ کا نام", email: "ای میل", password: "پاس ورڈ", forgot: "پاس ورڈ بھول گئے؟", show: "دکھائیں", hide: "چھپائیں" },
    Pashto: { login: "ننوتل", signup: "حساب جوړول", newChat: "نوې خبرې", workspace: "کاري ځای", aiChat: "AI خبرې", gallery: "ګالري", history: "د خبرو تاریخ", assistants: "مرستندویان", marketing: "د بازار موندنې مرستیال", work: "د کار مرستیال", study: "د زده کړې مرستیال", personal: "شخصي مرستیال", account: "حساب", savedAnswers: "خوندي ځوابونه", settings: "تنظیمات", logout: "وتل", attach: "انځورونه ورزیات کړئ", dictate: "غږ لیکل پیل کړئ", send: "پیغام واستوئ", voiceChat: "غږیزې خبرې پیل کړئ", guest: "د مېلمه په توګه دوام ورکړئ" },
    Hindko: { login: "لاگ اِن", signup: "اکاؤنٹ بناؤ", newChat: "نئی گل بات", workspace: "کم دی تھاں", aiChat: "اے آئی گل بات", gallery: "گیلری", history: "گل بات دی تاریخ", assistants: "مددگار", marketing: "مارکیٹنگ مددگار", work: "کم دا مددگار", study: "پڑھائی دا مددگار", personal: "ذاتی مددگار", account: "اکاؤنٹ", savedAnswers: "بچائے جواب", settings: "ترتیباں", logout: "لاگ آؤٹ", attach: "تصویراں لاؤ", dictate: "آواز نال لکھو", send: "پیغام بھیجو", voiceChat: "وائس چیٹ شروع کرو", guest: "مہمان وانگ جاری رکھو" },
    French: { login: "Connexion", signup: "Créer un compte", newChat: "Nouvelle discussion", workspace: "Espace de travail", aiChat: "Discussion IA", gallery: "Galerie", history: "Historique", assistants: "Assistants", marketing: "Assistant marketing", work: "Assistant travail", study: "Assistant études", personal: "Assistant personnel", account: "Compte", savedAnswers: "Réponses enregistrées", settings: "Paramètres", logout: "Déconnexion", attach: "Ajouter des images", dictate: "Dicter un message", send: "Envoyer", voiceChat: "Démarrer la conversation vocale", guest: "Continuer comme invité" },
    Arabic: { login: "تسجيل الدخول", signup: "إنشاء حساب", newChat: "محادثة جديدة", workspace: "مساحة العمل", aiChat: "محادثة الذكاء الاصطناعي", gallery: "المعرض", history: "سجل المحادثات", assistants: "المساعدون", marketing: "مساعد التسويق", work: "مساعد العمل", study: "مساعد الدراسة", personal: "المساعد الشخصي", account: "الحساب", savedAnswers: "الإجابات المحفوظة", settings: "الإعدادات", logout: "تسجيل الخروج", attach: "إرفاق الصور", dictate: "بدء الإملاء الصوتي", send: "إرسال الرسالة", voiceChat: "بدء المحادثة الصوتية", guest: "المتابعة كضيف", loginHeading: "مرحباً بك في Global AI", loginSubtitle: "سجّل الدخول للمتابعة إلى مساحة العمل.", signupHeading: "أنشئ حساب Global AI", signupSubtitle: "أنشئ حساباً لمزامنة محادثاتك وصورك وإجاباتك المحفوظة.", name: "اسمك", email: "البريد الإلكتروني", password: "كلمة المرور", forgot: "هل نسيت كلمة المرور؟", show: "إظهار", hide: "إخفاء" }
  };

  Object.assign(TRANSLATIONS, {
    Urdu: { readAloud: "بلند آواز سے پڑھیں", stopReading: "پڑھنا روکیں", save: "محفوظ کریں", saved: "محفوظ ہے", copy: "کاپی کریں", good: "اچھا جواب", bad: "خراب جواب", download: "ڈاؤن لوڈ" },
    Pashto: { readAloud: "په لوړ غږ یې ولولئ", stopReading: "لوستل ودروئ", save: "خوندي کړئ", saved: "خوندي شو", copy: "کاپي", good: "ښه ځواب", bad: "ناسم ځواب", download: "ډاونلوډ" },
    Hindko: { readAloud: "آواز نال پڑھو", stopReading: "پڑھنا روک دو", save: "محفوظ کرو", saved: "محفوظ اے", copy: "کاپی کرو", good: "چنگا جواب", bad: "غلط جواب", download: "ڈاؤن لوڈ" },
    French: { readAloud: "Lire à voix haute", stopReading: "Arrêter la lecture", save: "Enregistrer", saved: "Enregistré", copy: "Copier", good: "Bonne réponse", bad: "Mauvaise réponse", download: "Télécharger" },
    Arabic: { readAloud: "اقرأ بصوت عالٍ", stopReading: "إيقاف القراءة", save: "حفظ", saved: "تم الحفظ", copy: "نسخ", good: "إجابة جيدة", bad: "إجابة سيئة", download: "تنزيل" }
  });
  const el = (id) => document.getElementById(id);
  const authScreen = el("authScreen");
  const appShell = el("appShell");
  const authMessage = el("authMessage");
  const authForm = el("authForm");
  const emailInput = el("email");
  const passwordInput = el("password");
  const messageInput = el("messageInput");
  const imageInput = el("imageInput");
  const attachmentStrip = el("attachmentStrip");
  const messagesNode = el("messages");
  const toastNode = el("toast");
  const iconPaths = {
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5"/><path d="M5 17v4h14v-4"/>',
    good: '<path d="M7 10v10M7 10l3-3 4 1 3-2 2 2-2 4H11"/><path d="M7 20H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h2"/>',
    bad: '<path d="M7 14V4M7 14l3 3 4-1 3 2 2-2-2-4H11"/><path d="M7 4H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/>',
    speaker: '<path d="M4 10v4h3l5 4V6l-5 4H4Z"/><path d="M16 9a5 5 0 0 1 0 6M18.5 6.5a9 9 0 0 1 0 11"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    save: '<path d="M6 4h12v17l-6-4-6 4z"/>',
    trash: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/>',
    open: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>',
    mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8"/>',
    mute: '<path d="M4 10v4h3l5 4v-5M12 6V5M16 9a5 5 0 0 1 1 3M3 3l18 18"/>'
  };

  let supabaseClient = null;
  let currentUser = null;
  let currentProfile = null;
  let currentConversation = null;
  let currentMessages = [];
  let selectedFiles = [];
  let currentView = "chat";
  let activeAssistant = "General";
  let authMode = "login";
  let sending = false;
  let toastTimer = null;
  let mergeDialogOpen = false;
  let dictationActive = false;
  let dictationRestartTimer = null;
  let dictationBase = "";
  let dictationFinal = "";
  let voiceChatActive = false;
  let voiceChatMuted = false;
  let voiceTurnBusy = false;
  let voiceNeedsReview = false;
  let voiceTranscriptFinal = "";
  let voiceTranscriptInterim = "";
  let voiceSilenceTimer = null;
  let recognition = null;
  let recognitionMode = null;
  let pendingVoiceSignup = null;
  let speakingMessageId = null;
  let speechRunId = 0;

  function safeText(value, fallback = "") {
    return typeof value === "string" ? value : fallback;
  }

  function escapeLike(value) {
    return value.replace(/[\\%_]/g, "\\$&");
  }

  function uuid() {
    return crypto.randomUUID();
  }

  let activeLanguage = "English";
  let activeSpeechLocale = "ur-PK";
  const SPEECH_INPUT_LOCALES = {
    English: "en-US", Urdu: "ur-PK", Hindko: "ur-PK", Pashto: "ps-AF",
    Arabic: "ar-SA", Hindi: "hi-IN", French: "fr-FR", Spanish: "es-ES",
    German: "de-DE", Portuguese: "pt-BR", Italian: "it-IT", Turkish: "tr-TR",
    Indonesian: "id-ID", Bengali: "bn-BD", Punjabi: "pa-IN", Tamil: "ta-IN",
    Telugu: "te-IN", Kannada: "kn-IN", Malayalam: "ml-IN", Thai: "th-TH",
    Russian: "ru-RU", Chinese: "zh-CN", Japanese: "ja-JP", Korean: "ko-KR"
  };
  function recognitionLocale() {
    const selected = el("speechLanguage")?.value;
    if (selected && selected !== "auto") return selected;
    if (activeLanguage === "English" && activeSpeechLocale === "ur-PK") return "ur-PK";
    return SPEECH_INPUT_LOCALES[activeLanguage] || activeSpeechLocale || "ur-PK";
  }
  function detectLanguage(value) {
    const text = String(value || "");
    if (/[ښږڅډړټڼګځ]/.test(text)) return "Pashto";
    if (/[ٹڈڑںھہےپچژگک]/.test(text)) return "Urdu";
    if (/[\u0D80-\u0DFF]/.test(text)) return "Sinhala";
    if (/[\u1000-\u109F]/.test(text)) return "Burmese";
    if (/[\u1780-\u17FF]/.test(text)) return "Khmer";
    if (/[\u0E80-\u0EFF]/.test(text)) return "Lao";
    if (/[\u1200-\u137F]/.test(text)) return "Amharic";
    if (/[\u10A0-\u10FF]/.test(text)) return "Georgian";
    if (/[\u0530-\u058F]/.test(text)) return "Armenian";
    if (/[\u0370-\u03FF]/.test(text)) return "Greek";
    if (/[\u0590-\u05FF]/.test(text)) return "Hebrew";
    if (/[\u0E00-\u0E7F]/.test(text)) return "Thai";
    if (/[\u0400-\u04FF]/.test(text)) return "Russian";
    if (/[\u3040-\u30FF]/.test(text)) return "Japanese";
    if (/[\u4E00-\u9FFF]/.test(text)) return "Chinese";
    if (/[\uAC00-\uD7AF]/.test(text)) return "Korean";
    if (/[\u0A00-\u0A7F]/.test(text)) return "Punjabi";
    if (/[\u0B80-\u0BFF]/.test(text)) return "Tamil";
    if (/[\u0C00-\u0C7F]/.test(text)) return "Telugu";
    if (/[\u0C80-\u0CFF]/.test(text)) return "Kannada";
    if (/[\u0D00-\u0D7F]/.test(text)) return "Malayalam";
    if (/[\u0980-\u09FF]/.test(text)) return "Bengali";
    if (/[\u0900-\u097F]/.test(text)) return "Hindi";
    if (/[\u0600-\u06FF]/.test(text)) return "Arabic";
    const lower = text.toLowerCase();
    if (/\b(bonjour|merci|avec|pour|vous|je|suis|est|une|des|les)\b/.test(lower)) return "French";
    if (/\b(hola|gracias|por favor|buenos|buenas|usted|estoy|quiero|para|los|las)\b/.test(lower)) return "Spanish";
    if (/\b(hallo|danke|bitte|und|ich|nicht|ist|sind|mit|für)\b/.test(lower)) return "German";
    if (/\b(obrigado|obrigada|olá|você|vocês|para|não|uma|com)\b/.test(lower)) return "Portuguese";
    if (/\b(ciao|grazie|buongiorno|sono|perché|che|una|con)\b/.test(lower)) return "Italian";
    if (/\b(merhaba|teşekkür|lütfen|nasılsın|için|değil)\b/.test(lower)) return "Turkish";
    if (/\b(halo|terima kasih|selamat|saya|anda|tidak|dengan)\b/.test(lower)) return "Indonesian";
    return "English";
  }
  function language() { return activeLanguage; }

  function translate(key) {
    return (TRANSLATIONS[language()] || TRANSLATIONS.English)[key] || TRANSLATIONS.English[key] || key;
  }

  function applyLanguage() {
    const current = LANGUAGES[language()];
    document.documentElement.lang = current?.code || activeSpeechLocale || "en";
    document.documentElement.dir = current?.dir || (/^(ar|ur|ps|fa|he)/i.test(activeSpeechLocale) ? "rtl" : "ltr");
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      node.textContent = translate(node.dataset.i18n);
    });
    el("newChatButton").setAttribute("aria-label", translate("newChat"));
    el("attachButton").setAttribute("aria-label", translate("attach"));
    el("dictationButton").setAttribute("aria-label", translate("dictate"));
    el("sendButton").setAttribute("aria-label", translate("send"));
    const legacyVoiceButton = el("voiceChatButton");
    if (legacyVoiceButton) legacyVoiceButton.textContent = translate("voiceChat");
    el("messageInput").placeholder = "Message Global AI";
  }

  function toast(message, isError = false) {
    toastNode.textContent = message;
    toastNode.classList.toggle("error", isError);
    toastNode.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastNode.hidden = true; }, 3200);
  }

  function setAuthMessage(message, type = "") {
    authMessage.textContent = message;
    authMessage.className = `auth-message${type ? ` ${type}` : ""}`;
  }

  function authError(error) {
    const message = safeText(error?.message, "Please try again.");
    if (/invalid login credentials/i.test(message)) return "Email or password was not recognized.";
    if (/email not confirmed/i.test(message)) return "Please confirm your email using the link we sent.";
    if (/user already registered|email_exists/i.test(message)) return "That email already has an account. Log in instead.";
    if (/password should be at least|password.*characters/i.test(message)) return "Use a password with at least 8 characters.";
    return message;
  }

  function setAuthMode(mode) {
    authMode = mode;
    const isSignup = mode === "signup";
    const recovery = mode === "recovery";
    el("loginTab").classList.toggle("active", mode === "login");
    el("signupTab").classList.toggle("active", isSignup);
    el("loginTab").setAttribute("aria-selected", String(mode === "login"));
    el("signupTab").setAttribute("aria-selected", String(isSignup));
    el("loginTab").textContent = translate("login");
    el("signupTab").textContent = translate("signup");
    el("displayNameField").hidden = !isSignup;
    el("displayName").required = isSignup;
    emailInput.closest(".field").hidden = recovery;
    emailInput.required = !recovery;
    passwordInput.closest(".field").hidden = false;
    passwordInput.minLength = isSignup || recovery ? 8 : 1;
    el("forgotPassword").hidden = isSignup || recovery;
    const guestButton = el("guestButton");
    if (guestButton) guestButton.hidden = recovery;
    el("authHeading").textContent = recovery ? "Choose a new password" : isSignup ? translate("signupHeading") : translate("loginHeading");
    el("authSubtitle").textContent = recovery ? "Set a new password for your account." : isSignup ? translate("signupSubtitle") : translate("loginSubtitle");
    el("authSubmit").textContent = recovery ? "Update password" : translate(isSignup ? "signup" : "login");
    el("authForm").querySelector('label[for="displayName"]').textContent = translate("name");
    el("authForm").querySelector('label[for="email"]').textContent = translate("email");
    el("authForm").querySelector('label[for="password"]').textContent = translate("password");
    el("forgotPassword").textContent = translate("forgot");    document.querySelector("[data-toggle-password]").textContent = translate("show");
    passwordInput.autocomplete = isSignup || recovery ? "new-password" : "current-password";
    setAuthMessage("");
  }

  function showAuth(message = "") {
    authScreen.hidden = false;
    appShell.hidden = true;
    setAuthMode(authMode === "recovery" ? "login" : authMode);
    setAuthMessage(message);
    el("guestMergePrompt").hidden = true;
  }

  async function fetchAll(query, pageSize = 500) {
    const items = [];
    for (let start = 0; ; start += pageSize) {
      const { data, error } = await query.range(start, start + pageSize - 1);
      if (error) throw error;
      items.push(...(data || []));
      if (!data || data.length < pageSize) return items;
    }
  }

  function openMergeDatabase() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error("This browser cannot stage guest data safely for account merging."));
      const request = indexedDB.open(MERGE_DB, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(MERGE_STORE)) request.result.createObjectStore(MERGE_STORE, { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open guest data staging."));
    });
  }

  async function mergeStore(operation, value) {
    const db = await openMergeDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(MERGE_STORE, "readwrite");
      const store = transaction.objectStore(MERGE_STORE);
      let request;
      if (operation === "put") request = store.put(value);
      else if (operation === "get") request = store.get("guest");
      else request = store.delete("guest");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Guest-data staging failed."));
      transaction.oncomplete = () => db.close();
      transaction.onerror = () => { db.close(); reject(transaction.error); };
    });
  }

  async function captureGuestData() {
    if (!currentUser?.is_anonymous) return null;
    const [conversations, messages, savedAnswers, attachments] = await Promise.all([
      fetchAll(supabaseClient.from("conversations").select("*").eq("user_id", currentUser.id).order("created_at")),
      fetchAll(supabaseClient.from("messages").select("*").eq("user_id", currentUser.id).order("created_at")),
      fetchAll(supabaseClient.from("saved_answers").select("*").eq("user_id", currentUser.id).order("created_at")),
      fetchAll(supabaseClient.from("attachments").select("*").eq("user_id", currentUser.id).order("created_at"))
    ]);
    const files = [];
    for (const attachment of attachments) {
      const { data, error } = await supabaseClient.storage.from(BUCKET).download(attachment.storage_path);
      if (error || !data) throw new Error("A guest image could not be safely staged. Your guest session is still active; please try again.");
      files.push({ attachmentId: attachment.id, blob: data });
    }
    const snapshot = {
      id: "guest",
      sourceUserId: currentUser.id,
      createdAt: new Date().toISOString(),
      conversations,
      messages,
      savedAnswers,
      attachments,
      files
    };
    if (!conversations.length && !messages.length && !savedAnswers.length && !attachments.length) return null;
    await mergeStore("put", snapshot);
    return snapshot;
  }

  async function loadPendingGuestMerge() {
    try { return await mergeStore("get"); } catch { return null; }
  }

  function showMergeDialog(snapshot) {
    if (!snapshot || currentUser?.is_anonymous || mergeDialogOpen) return;
    mergeDialogOpen = true;
    openModal(
      "Import your guest data?",
      `We found ${snapshot.conversations.length} guest conversation(s), ${snapshot.savedAnswers.length} saved answer(s), and ${snapshot.attachments.length} image attachment(s). They will be added to this account.`,
      [
        { label: "Import data", primary: true, action: async () => { closeModal(); await importGuestSnapshot(snapshot); } },
        { label: "Keep for later", action: () => { closeModal(); toast("Guest data remains staged on this device."); } }
      ]
    );
  }

  function openModal(title, text, actions) {
    el("modalTitle").textContent = title;
    el("modalText").textContent = text;
    const container = el("modalActions");
    container.replaceChildren();
    actions.forEach((item) => {
      const button = document.createElement("button");
      button.className = `small-btn${item.primary ? " primary" : ""}`;
      button.type = "button";
      button.textContent = item.label;
      button.addEventListener("click", item.action);
      container.append(button);
    });
    el("modalBackdrop").hidden = false;
  }

  function closeModal() {
    el("modalBackdrop").hidden = true;
    mergeDialogOpen = false;
  }

  async function importGuestSnapshot(snapshot) {
    if (!currentUser || currentUser.is_anonymous) return;
    const button = document.querySelector("#modalActions button");
    if (button) button.disabled = true;
    toast("Importing guest data…");
    try {
      const ownerId = currentUser.id;
      const conversations = snapshot.conversations.map((row) => ({ ...row, user_id: ownerId }));
      const messages = snapshot.messages.map((row) => ({ ...row, user_id: ownerId }));
      const filesById = new Map(snapshot.files.map((file) => [file.attachmentId, file.blob]));
      const attachments = [];
      for (const row of snapshot.attachments) {
        const blob = filesById.get(row.id);
        if (!blob) throw new Error("A staged guest image is missing. The guest data has been retained for retry.");
        const extension = row.mime_type === "image/png" ? "png" : row.mime_type === "image/webp" ? "webp" : "jpg";
        const storagePath = `${ownerId}/${row.id}/${row.id}.${extension}`;
        const { error: uploadError } = await supabaseClient.storage.from(BUCKET).upload(storagePath, blob, {
          contentType: row.mime_type,
          upsert: true
        });
        if (uploadError) throw uploadError;
        attachments.push({ ...row, user_id: ownerId, storage_path: storagePath });
      }

      await upsertInBatches("conversations", conversations);
      await upsertInBatches("messages", messages);
      await upsertInBatches("attachments", attachments);
      await upsertInBatches("saved_answers", snapshot.savedAnswers.map((row) => ({ ...row, user_id: ownerId })));
      await mergeStore("delete");
      toast("Guest data was imported into your account.");
      await refreshAllPanels();
    } catch (error) {
      console.error("Guest-data import failed:", error?.message || "unknown error");
      toast("Import paused. Your staged guest data is still available to retry.", true);
    }
  }

  async function upsertInBatches(table, rows) {
    for (let start = 0; start < rows.length; start += 100) {
      const batch = rows.slice(start, start + 100);
      if (!batch.length) continue;
      const { error } = await supabaseClient.from(table).upsert(batch, { onConflict: "id", ignoreDuplicates: true });
      if (error) throw error;
    }
  }

  async function hydrateUser(user) {
    currentUser = user;
    if (!user) {
      currentProfile = null;
      showAuth();
      return;
    }
    authScreen.hidden = true;
    appShell.hidden = false;
    const { data: profile, error } = await supabaseClient.from("profiles").select("id, display_name").eq("id", user.id).maybeSingle();
    if (error) console.error("Profile load failed:", error.message);
    currentProfile = profile || {
      id: user.id,
      display_name: user.is_anonymous
        ? "Guest"
        : (user.user_metadata?.display_name || (user.email || "Global AI user").split("@")[0])
    };
    el("profileName").value = currentProfile.display_name;
    el("profileEmail").textContent = user.email || (user.is_anonymous ? "Guest session" : "");
    const identity = user.is_anonymous ? "Guest session" : user.email;
    el("sidebarUser").querySelector(".profile-avatar").textContent = (currentProfile.display_name || "U").trim().charAt(0).toUpperCase();
    el("sidebarUser").querySelector("strong").textContent = currentProfile.display_name;
    el("sidebarUser").querySelector("small").textContent = "Profile & account";
    if (user.is_anonymous) {
      const guestBadge = document.createElement("span");
      guestBadge.className = "guest-pill";
      guestBadge.textContent = "GUEST · SAVED TO SUPABASE";
      el("sidebarUser").append(guestBadge);
      el("logoutButton").querySelector("span").textContent = "End guest session";
    } else {
      el("logoutButton").querySelector("span").textContent = translate("logout");
    }
    await refreshAllPanels();
    const pending = await loadPendingGuestMerge();
    if (pending && !user.is_anonymous) showMergeDialog(pending);
    const pendingEmail = localStorage.getItem("globalAiPendingGuestSignup");
    if (pendingEmail && user.email && user.email.toLowerCase() === pendingEmail.toLowerCase() && !user.new_email) {
      pendingVoiceSignup = pendingEmail;
      showAuth("Your email is confirmed. Set your password to finish creating the account.");
      setAuthMode("recovery");
      el("authHeading").textContent = "Finish creating your account";
      el("authSubtitle").textContent = "Choose a password. Your guest chats are already attached to this account.";
      return;
    }
  }

  async function initSupabase() {
    try {
      const response = await fetch("/config", { cache: "no-store" });
      const config = await response.json();
      if (!response.ok) throw new Error(config.error || "Supabase configuration is missing.");
      if (!window.supabase?.createClient) throw new Error("The Supabase browser library did not load. Check your connection and reload.");
      supabaseClient = window.supabase.createClient(config.supabaseUrl, config.supabasePublishableKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      const { data: { session }, error } = await supabaseClient.auth.getSession();
      if (error) throw error;
      const recoveryInUrl = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("type") === "recovery";
      await hydrateUser(session?.user || null);
      if (recoveryInUrl && session?.user) {
        showAuth("Choose a new password for your account.");
        setAuthMode("recovery");
      }
      supabaseClient.auth.onAuthStateChange((event, nextSession) => {
        queueMicrotask(() => {
          if (event === "PASSWORD_RECOVERY") {
            showAuth("Choose a new password for your account.");
            setAuthMode("recovery");
            return;
          }
          if (event === "TOKEN_REFRESHED" && nextSession?.user?.id === currentUser?.id) {
            currentUser = nextSession.user;
            return;
          }
          hydrateUser(nextSession?.user || null).catch((error) => {
            console.error("Session update failed:", error?.message || "unknown error");
            toast("Could not refresh account data. Please reload.", true);
          });
        });
      });
    } catch (error) {
      setAuthMessage(authError(error), "error");
    }
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    if (!supabaseClient) {
      setAuthMessage("Account services are unavailable. Check the Supabase configuration and reload.", "error");
      return;
    }
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const displayName = el("displayName").value.trim();
    const button = el("authSubmit");
    if (authMode !== "recovery" && (!email || !emailInput.validity.valid)) {
      setAuthMessage("Enter a valid email address.", "error");
      emailInput.focus();
      return;
    }
    if (!password || ((authMode === "signup" || authMode === "recovery") && password.length < 8)) {
      setAuthMessage("Use a password with at least 8 characters.", "error");
      passwordInput.focus();
      return;
    }
    if (authMode === "signup" && !displayName) {
      setAuthMessage("Enter your name to create your profile.", "error");
      el("displayName").focus();
      return;
    }
    button.disabled = true;
    button.textContent = "Please wait...";
    setAuthMessage("");
    try {
      if (authMode === "recovery") {
        const { error } = await supabaseClient.auth.updateUser({ password });
        if (error) throw error;
        localStorage.removeItem("globalAiPendingGuestSignup");
        pendingVoiceSignup = null;
        passwordInput.value = "";
        toast("Password updated.");
        const { data: { session } } = await supabaseClient.auth.getSession();
        await hydrateUser(session?.user || null);
        return;
      }

      if (authMode === "signup" && currentUser?.is_anonymous) {
        localStorage.setItem("globalAiPendingGuestSignup", email);
        const { data, error } = await supabaseClient.auth.updateUser({
          email,
          data: { display_name: displayName || "Global AI user" }
        });
        if (error) throw error;
        const { error: profileError } = await supabaseClient.from("profiles").update({
          display_name: displayName || "Global AI user",
          updated_at: new Date().toISOString()
        }).eq("id", currentUser.id);
        if (profileError) throw profileError;
        const updatedUser = data.user;
        if (updatedUser?.email?.toLowerCase() === email && !updatedUser.new_email) {
          const { error: passwordError } = await supabaseClient.auth.updateUser({ password });
          if (passwordError) throw passwordError;
          localStorage.removeItem("globalAiPendingGuestSignup");
          toast("Your guest account is now protected with email and password.");
          return;
        }
        setAuthMessage("Check your email to confirm this address. Your guest data remains attached while you confirm.", "success");
        return;
      }

      if (authMode === "signup") {
        const { data, error } = await supabaseClient.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName || "Global AI user" },
            emailRedirectTo: window.location.origin
          }
        });
        if (error) throw error;
        if (!data.session) {
          setAuthMessage("Check your email for the confirmation link, then return here to log in.", "success");
          return;
        }
        await hydrateUser(data.user);
        return;
      }

      if (currentUser?.is_anonymous) {
        setAuthMessage("Safely staging your guest history before login…");
        await captureGuestData();
      }
      const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await hydrateUser(data.user);
    } catch (error) {
      setAuthMessage(authError(error), "error");
    } finally {
      button.disabled = false;
      button.textContent = authMode === "recovery" ? "Update password" : translate(authMode === "signup" ? "signup" : "login");
    }
  }

  async function startGoogleSignIn() {
    if (!supabaseClient) {
      setAuthMessage("Account services are unavailable. Please reload and try again.", "error");
      return;
    }
    const button = el("googleButton");
    button.disabled = true;
    setAuthMessage("Connecting to Google…");
    try {
      const { error } = await supabaseClient.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin }
      });
      if (error) throw error;
    } catch (error) {
      setAuthMessage(authError(error), "error");
      button.disabled = false;
    }
  }

  async function requestPasswordReset() {
    if (!supabaseClient) return;
    const email = emailInput.value.trim().toLowerCase();
    if (!email) return setAuthMessage("Enter your email address first.", "error");
    el("forgotPassword").disabled = true;
    try {
      const { error } = await supabaseClient.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
      if (error) throw error;
      setAuthMessage("If that account exists, a password reset email is on its way.", "success");
    } catch (error) {
      setAuthMessage(authError(error), "error");
    } finally {
      el("forgotPassword").disabled = false;
    }
  }

  async function logout() {
    if (!currentUser || !supabaseClient) return;
    if (currentUser.is_anonymous) {
      openModal("End this guest session?", "Guest data is saved in Supabase, but an anonymous session cannot be recovered after you end it. Convert it to an email account first to keep access.", [
        { label: "Keep guest session", primary: true, action: closeModal },
        { label: "End guest session", action: async () => { closeModal(); await performLogout(); } }
      ]);
      return;
    }
    await performLogout();
  }

  async function performLogout() {
    stopDictation();
    exitVoiceChat();
    const { error } = await supabaseClient.auth.signOut({ scope: "local" });
    if (error) toast(authError(error), true);
    else showAuth();
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (!currentUser) return;
    const displayName = el("profileName").value.trim();
    if (!displayName) return;
    el("profileStatus").textContent = "Saving…";
    const { error } = await supabaseClient.from("profiles").update({ display_name: displayName, updated_at: new Date().toISOString() }).eq("id", currentUser.id);
    if (error) {
      el("profileStatus").textContent = "Profile could not be saved.";
      return toast("Profile could not be saved.", true);
    }
    currentProfile.display_name = displayName;
    el("sidebarUser").querySelector("strong").textContent = displayName;
    el("sidebarUser").querySelector(".profile-avatar").textContent = displayName.charAt(0).toUpperCase();
    el("profileStatus").textContent = "Profile saved.";
  }

  async function refreshAllPanels() {
    if (!currentUser) return;
    await Promise.allSettled([renderHistory(), renderGallery(), renderSavedAnswers()]);
  }

  function switchView(view) {
    currentView = view;
    const ids = { chat: "chatView", history: "historyView", gallery: "galleryView", saved: "savedView", settings: "settingsView", voice: "voiceView" };
    Object.entries(ids).forEach(([name, id]) => { el(id).hidden = name !== view; });
    document.querySelectorAll(".nav-btn[data-view]").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
    const titles = { chat: currentConversation?.title || "Global AI", history: "Chat history", gallery: "Gallery", saved: "Saved answers", settings: "Settings", voice: "Voice chat" };
    el("topTitle").textContent = view === "chat" && activeAssistant === "Work" ? "Work Assistant" : titles[view] || "Global AI";
    if (view === "history") renderHistory();
    el("sidebar").classList.remove("open");
  }

  function newChat() {
    currentConversation = null;
    currentMessages = [];
    stopDictation();
    renderMessages();
    switchView("chat");
    messageInput.value = "";
    messageInput.focus();
  }

  async function loadConversation(id) {
    const { data: conversation, error } = await supabaseClient.from("conversations").select("*").eq("id", id).maybeSingle();
    if (error || !conversation) return toast("Conversation could not be opened.", true);
    const { data: rows, error: messagesError } = await supabaseClient.from("messages").select("*").eq("conversation_id", id).order("created_at", { ascending: true });
    if (messagesError) return toast("Conversation messages could not be loaded.", true);
    const [{ data: attachmentRows }, { data: savedRows }] = await Promise.all([
      supabaseClient.from("attachments").select("*").eq("conversation_id", id),
      supabaseClient.from("saved_answers").select("message_id").eq("conversation_id", id)
    ]);
    const savedIds = new Set((savedRows || []).map((row) => row.message_id));
    const byMessage = new Map();
    for (const attachment of attachmentRows || []) {
      const { data } = await supabaseClient.storage.from(BUCKET).createSignedUrl(attachment.storage_path, 300);
      if (!byMessage.has(attachment.message_id)) byMessage.set(attachment.message_id, []);
      if (data?.signedUrl) byMessage.get(attachment.message_id).push({ ...attachment, url: data.signedUrl });
    }
    currentConversation = conversation;
    activeAssistant = conversation.assistant;
    currentMessages = (rows || []).map((row) => ({ ...row, saved: savedIds.has(row.id), attachments: byMessage.get(row.id) || [] }));
    renderMessages();
    switchView("chat");
    el("welcome").hidden = currentMessages.length > 0;
    messageInput.placeholder = `Message ${conversation.assistant === "General" ? "Global AI" : conversation.assistant === "Work" ? "Work Assistant" : `${conversation.assistant} Assistant`}…`;
  }

  async function renderHistory() {
    const list = el("historyList");
    list.replaceChildren();
    let data;
    try { data = await fetchAll(supabaseClient.from("conversations").select("id,title,assistant,updated_at").order("updated_at", { ascending: false })); }
    catch { return showEmpty(list, "Chat history could not be loaded."); }
    if (!data?.length) return showEmpty(list, "No conversations yet. Start a new chat to see it here.");
    data.forEach((item) => {
      const row = document.createElement("div");
      row.className = "history-row";
      const main = document.createElement("button");
      main.className = "row-main";
      main.type = "button";
      const title = document.createElement("strong");
      title.textContent = item.title;
      const meta = document.createElement("small");
      meta.textContent = `${item.assistant} · ${new Date(item.updated_at).toLocaleString()}`;
      main.append(title, meta);
      main.addEventListener("click", () => loadConversation(item.id));
      const actions = document.createElement("div");
      actions.className = "row-actions";
      const open = actionButton("Open", "open", () => loadConversation(item.id));
      const remove = actionButton("Delete", "trash", () => deleteConversation(item.id));
      actions.append(open, remove);
      row.append(main, actions);
      const projectQuery = el("projectSearch")?.value.trim().toLocaleLowerCase() || "";
      row.hidden = Boolean(projectQuery) && !row.textContent.toLocaleLowerCase().includes(projectQuery);
      list.append(row);
    });
  }

  async function deleteConversation(id) {
    openModal("Delete this conversation?", "Its messages, saved answers, and attached images will be removed from your account.", [
      { label: "Cancel", action: closeModal },
      { label: "Delete conversation", primary: true, action: async () => {
        closeModal();
        const { data: attachments, error: listError } = await supabaseClient.from("attachments").select("storage_path").eq("conversation_id", id);
        if (listError) return toast("Could not prepare conversation deletion.", true);
        if (attachments?.length) {
          const { error } = await supabaseClient.storage.from(BUCKET).remove(attachments.map((item) => item.storage_path));
          if (error) return toast("Images could not be removed. The conversation was kept.", true);
        }
        const { error } = await supabaseClient.from("conversations").delete().eq("id", id);
        if (error) return toast("Conversation could not be deleted.", true);
        if (currentConversation?.id === id) newChat();
        await refreshAllPanels();
        toast("Conversation deleted.");
      } }
    ]);
  }

  async function renderGallery() {
    const grid = el("galleryList");
    grid.replaceChildren();
    let data;
    try { data = await fetchAll(supabaseClient.from("attachments").select("id,storage_path,original_name,mime_type,created_at,conversation_id").order("created_at", { ascending: false })); }
    catch { return showEmpty(grid, "Gallery could not be loaded."); }
    if (!data?.length) return showEmpty(grid, "Images attached to your chats will appear here.");
    for (const item of data) {
      const { data: signed, error: signError } = await supabaseClient.storage.from(BUCKET).createSignedUrl(item.storage_path, 300);
      if (signError || !signed?.signedUrl) continue;
      const card = document.createElement("article");
      card.className = "gallery-item";
      const link = document.createElement("a");
      link.href = signed.signedUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      const image = document.createElement("img");
      image.src = signed.signedUrl;
      image.alt = item.original_name;
      link.append(image);
      const meta = document.createElement("div");
      meta.className = "gallery-meta";
      const name = document.createElement("strong");
      name.textContent = item.original_name;
      const date = document.createElement("small");
      date.textContent = new Date(item.created_at).toLocaleString();
      meta.append(name, date);
      const open = actionButton("Open conversation", "open", () => loadConversation(item.conversation_id));
      meta.append(open);
      card.append(link, meta);
      grid.append(card);
    }
    if (!grid.children.length) showEmpty(grid, "No images are available in this gallery.");
  }

  async function renderSavedAnswers() {
    const list = el("savedList");
    list.replaceChildren();
    let data;
    try { data = await fetchAll(supabaseClient.from("saved_answers").select("id,content,created_at,conversation_id,message_id").order("created_at", { ascending: false })); }
    catch { return showEmpty(list, "Saved answers could not be loaded."); }
    if (!data?.length) return showEmpty(list, "No saved answers yet.");
    data.forEach((item) => {
      const row = document.createElement("div");
      row.className = "saved-row";
      const main = document.createElement("div");
      main.className = "row-main";
      const content = document.createElement("strong");
      content.textContent = item.content;
      const date = document.createElement("small");
      date.textContent = new Date(item.created_at).toLocaleString();
      main.append(content, date);
      const actions = document.createElement("div");
      actions.className = "row-actions";
      actions.append(actionButton("Copy", "copy", () => copyText(item.content)), actionButton("Open chat", "open", () => loadConversation(item.conversation_id)), actionButton("Remove", "trash", () => removeSavedAnswer(item.id, item.message_id)));
      row.append(main, actions);
      list.append(row);
    });
  }

  function showEmpty(container, message) {
    const node = document.createElement("div");
    node.className = "empty-state";
    node.textContent = message;
    container.append(node);
  }

  function actionButton(label, iconName, action, selected = false) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `small-btn${selected ? " selected" : ""}`;
    button.setAttribute("aria-label", label);
    button.title = label;
    if (iconPaths[iconName]) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.innerHTML = iconPaths[iconName];
      svg.setAttribute("aria-hidden", "true");
      button.append(svg);
    }
    const span = document.createElement("span");
    span.textContent = label;
    button.append(span);
    button.addEventListener("click", action);
    return button;
  }

  function svgIcon(paths) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.innerHTML = paths;
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  let thinkingNode = null;

  function showThinking() {
    if (thinkingNode) thinkingNode.remove();
    thinkingNode = document.createElement("div");
    thinkingNode.className = "thinking";
    thinkingNode.setAttribute("role", "status");
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    const label = document.createElement("span");
    label.textContent = "Thinking…";
    thinkingNode.append(spinner, label);
    messagesNode.append(thinkingNode);
    messagesNode.scrollTop = messagesNode.scrollHeight;
  }

  function hideThinking() {
    if (thinkingNode) thinkingNode.remove();
    thinkingNode = null;
  }

  function renderMessages() {
    messagesNode.replaceChildren();
    el("welcome").hidden = currentMessages.length > 0;
    currentMessages.forEach(renderMessage);
    requestAnimationFrame(() => { messagesNode.scrollTop = messagesNode.scrollHeight; });
  }

  function renderMessage(item) {
    const wrapper = document.createElement("article");
    wrapper.className = `message ${item.role === "user" ? "user" : item.role === "error" ? "error" : "ai"}`;
    if (item.role !== "user") {
      const header = document.createElement("div");
      header.className = "message-header";
      if (item.role === "assistant") {
        const mark = document.createElement("span");
        mark.className = "ai-mark";
        mark.textContent = "G";
        header.append(mark, document.createTextNode("Global AI"));
      } else header.textContent = "Global AI";
      wrapper.append(header);
    }
    const body = document.createElement("div");
    body.className = "message-body";
    body.textContent = item.content || "";
    wrapper.append(body);
    if (item.attachments?.length) {
      const attachments = document.createElement("div");
      attachments.className = "message-attachments";
      item.attachments.forEach((attachment) => {
        if (!attachment.url) return;
        const link = document.createElement("a");
        link.href = attachment.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        const image = document.createElement("img");
        image.src = attachment.url;
        image.alt = attachment.original_name || "Chat attachment";
        link.append(image);
        attachments.append(link);
      });
      wrapper.append(attachments);
    }
    if (item.role === "assistant" && item.id) {
      const actions = document.createElement("div");
      actions.className = "reply-tools";
      actions.append(
        replyAction(speakingMessageId === item.id ? translate("stopReading") : translate("readAloud"), speakingMessageId === item.id ? "stop" : "speaker", () => toggleReadAloud(item)),
        replyAction(item.saved ? translate("saved") : translate("save"), "save", () => toggleSaved(item), Boolean(item.saved)),
        replyAction(translate("copy"), "copy", () => copyText(item.content))
      );
      const feedback = document.createElement("div");
      feedback.className = "reply-feedback";
      feedback.append(
        replyAction(translate("good"), "good", () => setFeedback(item, item.feedback === "good" ? null : "good"), item.feedback === "good"),
        replyAction(translate("bad"), "bad", () => setFeedback(item, item.feedback === "bad" ? null : "bad"), item.feedback === "bad")
      );
      actions.append(feedback);
      wrapper.append(actions);
    }
    messagesNode.append(wrapper);
    return wrapper;
  }

  function replyAction(label, iconName, action, selected = false) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `reply-tool${selected ? " selected" : ""}`;
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-pressed", String(selected));
    button.title = label;
    button.append(svgIcon(iconPaths[iconName]));
    const text = document.createElement("span");
    text.textContent = label;
    button.append(text);
    button.addEventListener("click", action);
    return button;
  }

  async function setFeedback(message, feedback) {
    const { error } = await supabaseClient.from("messages").update({ feedback }).eq("id", message.id).eq("user_id", currentUser.id);
    if (error) return toast("Feedback could not be saved.", true);
    message.feedback = feedback;
    renderMessages();
  }

  async function toggleSaved(message) {
    if (message.saved) {
      const { error } = await supabaseClient.from("saved_answers").delete().eq("message_id", message.id).eq("user_id", currentUser.id);
      if (error) return toast("Saved answer could not be removed.", true);
      message.saved = false;
      toast("Answer removed from Saved answers.");
    } else {
      const row = { user_id: currentUser.id, conversation_id: currentConversation.id, message_id: message.id, content: message.content };
      const { error } = await supabaseClient.from("saved_answers").insert(row);
      if (error && error.code !== "23505") return toast("Answer could not be saved.", true);
      message.saved = true;
      toast("Answer saved to your account.");
    }
    renderMessages();
    await renderSavedAnswers();
  }

  async function removeSavedAnswer(id, messageId) {
    const { error } = await supabaseClient.from("saved_answers").delete().eq("id", id);
    if (error) return toast("Saved answer could not be removed.", true);
    const message = currentMessages.find((item) => item.id === messageId);
    if (message) { message.saved = false; renderMessages(); }
    await renderSavedAnswers();
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.append(area);
        area.select();
        if (!document.execCommand("copy")) throw new Error("Copy was not available.");
        area.remove();
      }
      toast("Answer copied.");
    } catch {
      toast("Could not copy this answer. Check clipboard permission.", true);
    }
  }

  function speechLocale(text) {
    const label = detectLanguage(text);
    const locales = {
      Urdu: "ur-PK", Pashto: "ps-AF", Arabic: "ar-SA", Hindi: "hi-IN",
      Bengali: "bn-BD", Punjabi: "pa-IN", Tamil: "ta-IN", Telugu: "te-IN",
      Kannada: "kn-IN", Malayalam: "ml-IN", Thai: "th-TH", Russian: "ru-RU",
      Chinese: "zh-CN", Japanese: "ja-JP", Korean: "ko-KR", French: "fr-FR",
      Spanish: "es-ES", German: "de-DE", Portuguese: "pt-BR", Italian: "it-IT",
      Turkish: "tr-TR", Indonesian: "id-ID", Sinhala: "si-LK", Burmese: "my-MM",
      Khmer: "km-KH", Lao: "lo-LA", Amharic: "am-ET", Georgian: "ka-GE",
      Armenian: "hy-AM", Greek: "el-GR", Hebrew: "he-IL", English: "en-US"
    };
    return locales[label] || activeSpeechLocale || navigator.language || "en-US";
  }

  function downloadAnswer(message) {
    const blob = new Blob([message.content || ""], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "global-ai-answer.txt";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast("Answer downloaded.");
  }

  function cleanSpeechText(value) {
    return String(value || "")
      .replace(/\r/g, "")
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/<https?:\/\/[^>]+>/g, "")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/^`{3}.*$/gm, "")
      .replace(/^~{3}.*$/gm, "")
      .replace(/^\s{0,3}#{1,6}\s*/gm, "")
      .replace(/^\s*>\s?/gm, "")
      .replace(/^\s*(?:point\s*)?\d+(?:\s*[./-]\s*\d+)*(?:[.)])?\s*/gmi, "")
      .replace(/^\s*[-*+]\s+/gm, "")
      .replace(/^\s*[-*_]{3,}\s*$/gm, "")
      .replace(/\|/g, " ")
      .replace(/[*_~`]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }
  function splitSpeechQueue(value, locale, maxLength = 260) {
    let sentenceParts = [];
    try {
      if (typeof Intl.Segmenter === "function") {
        const segmenter = new Intl.Segmenter(locale, { granularity: "sentence" });
        sentenceParts = Array.from(segmenter.segment(value), (part) => part.segment.trim()).filter(Boolean);
      }
    } catch { /* use punctuation fallback for browsers without sentence segmentation */ }
    if (!sentenceParts.length) {
      sentenceParts = value.match(/[^.!?。！？؟؛؛\\n]+[.!?。！？؟؛؛]?/g)?.map((part) => part.trim()).filter(Boolean) || [value];
    }

    const queue = [];
    for (const sentence of sentenceParts) {
      let remaining = sentence;
      while (Array.from(remaining).length > maxLength) {
        const chars = Array.from(remaining);
        let cut = maxLength;
        for (let index = maxLength; index >= Math.floor(maxLength * 0.58); index -= 1) {
          if (/[\\s،؛۔,;:!?]/u.test(chars[index - 1] || "")) {
            cut = index;
            break;
          }
        }
        queue.push(chars.slice(0, cut).join("").trim());
        remaining = chars.slice(cut).join("").trim();
      }
      if (remaining) queue.push(remaining);
    }
    return queue.length ? queue : [value];
  }

  function findSpeechVoice(voices, locale, preference) {
    const prefix = locale.toLowerCase().split("-")[0];
    const matching = voices.filter((voice) => voice.lang?.toLowerCase().startsWith(prefix));
    const exact = matching.filter((voice) => voice.lang?.toLowerCase() === locale.toLowerCase());

    // Match names as complete words; "man" must not accidentally match "Samantha".
    const femalePattern = /\\b(female|woman|zira|samantha|susan|victoria|aria|jenny|sonia|neerja|ava|emma|olivia|linda|natasha|heera|priya|swara|siri)\\b|microsoft.*\\b(aria|jenny|zira)\\b/i;
    const malePattern = /\\b(male|man|david|mark|guy|daniel|alex|ryan|thomas|james|george|liam|andrew|aaron|ravi|amit|asad|ahmad|ahmed|rizwan|hamza|faisal|omar|hassan|mohammed|muhammad|khalid|waleed|salman|bilal|usman|zayd|prabhat|hemant|madhur)\\b|microsoft.*\\b(guy|ryan|davis|tony)\\b/i;
    const preferred = preference === "female" ? femalePattern : malePattern;
    const quality = /natural|neural|online|premium|enhanced/i;
    return exact.find((voice) => preferred.test(voice.name) && quality.test(voice.name))
      || matching.find((voice) => preferred.test(voice.name) && quality.test(voice.name))
      || exact.find((voice) => preferred.test(voice.name))
      || matching.find((voice) => preferred.test(voice.name))
      || exact.find((voice) => voice.default)
      || exact[0]
      || matching.find((voice) => voice.default)
      || matching[0]
      || null;
  }

  function speak(text, thenListen = false, messageId = null) {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      toast("Read Aloud is not supported by this browser. Please try an updated Chrome or Edge browser.", true);
      return;
    }
    const cleanText = cleanSpeechText(text);
    if (!cleanText) return toast("There is no text to read yet.", true);

    const synth = window.speechSynthesis;
    const locale = speechLocale(cleanText);
    const defaults = { Marketing: "female", Sales: "female", Personal: "female", Work: "female", Study: "male" };
    const preference = localStorage.getItem("global-ai-voice-" + activeAssistant) || defaults[activeAssistant] || "female";
    const isFemaleVoice = preference === "female";
    const queue = splitSpeechQueue(cleanText, locale);
    const runId = ++speechRunId;

    // Cancel only the old queue, then start the first utterance synchronously
    // in this click handler so Chrome/Edge keep the user's one-tap audio activation.
    try { synth.cancel(); } catch { /* continue with the new utterance */ }
    try { synth.resume(); } catch { /* browser may resume automatically */ }
    speakingMessageId = messageId;
    if (currentView === "chat") renderMessages();

    let finished = false;
    let index = 0;
    const finish = (failed = false) => {
      if (finished || runId !== speechRunId) return;
      finished = true;
      speakingMessageId = null;
      if (currentView === "chat") renderMessages();
      if (failed) {
        toast("This device could not read this language with its available voice. Try another installed voice or language in your device's speech settings.", true);
      }
      if (thenListen && voiceChatActive && !voiceChatMuted) {
        voiceTurnBusy = false;
        startRecognition("voice");
      }
    };

    const playChunk = (chunk, useDefaultVoice = false) => {
      if (finished || runId !== speechRunId) return;
      if (index >= queue.length && !chunk) return finish();

      const chunkText = chunk || queue[index++];
      const chunkLocale = speechLocale(chunkText);
      const availableVoices = synth.getVoices();
      const selectedVoice = useDefaultVoice ? null : findSpeechVoice(availableVoices, chunkLocale, preference);
      const utterance = new SpeechSynthesisUtterance(chunkText);
      utterance.lang = chunkLocale;
      utterance.rate = activeAssistant === "Study" ? 0.97 : (isFemaleVoice ? 0.98 : preference === "male" ? 0.98 : 1);
      utterance.pitch = activeAssistant === "Study" ? 0.96 : (isFemaleVoice ? 1.08 : preference === "male" ? 0.98 : 1);
      utterance.volume = 1;
      if (selectedVoice) utterance.voice = selectedVoice;

      utterance.onend = () => {
        if (runId !== speechRunId || finished) return;
        if (index < queue.length) window.setTimeout(() => playChunk(), 35);
        else finish();
      };
      utterance.onerror = (event) => {
        if (runId !== speechRunId || finished) return;
        const reason = event?.error || "unknown";
        if (reason === "canceled" || reason === "interrupted") {
          finish(false);
          return;
        }
        // Some devices expose a voice in the list that the active speech
        // engine cannot actually start. Retry that same text once using the
        // browser's default voice rather than stopping the whole answer.
        if (selectedVoice && !useDefaultVoice) {
          window.setTimeout(() => {
            if (runId === speechRunId && !finished) playChunk(chunkText, true);
          }, 40);
          return;
        }
        finish(true);
      };

      try {
        synth.resume();
        synth.speak(utterance);
      } catch {
        if (selectedVoice && !useDefaultVoice) {
          playChunk(chunkText, true);
        } else {
          finish(true);
        }
      }
    };

    if (queue.length) playChunk();
    else finish();
  }

  function toggleReadAloud(message) {
    if (speakingMessageId === message.id) {
      stopSpeaking();
      renderMessages();
      return;
    }
    speak(message.content, false, message.id);
    renderMessages();
  }

  function stopSpeaking() {
    speechRunId += 1;
    speakingMessageId = null;
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch { /* already stopped */ }
      try { window.speechSynthesis.resume(); } catch { /* optional */ }
    }
  }

  function renderAttachmentPreviews() {
    attachmentStrip.replaceChildren();
    attachmentStrip.hidden = selectedFiles.length === 0;
    selectedFiles.forEach((file, index) => {
      const card = document.createElement("div");
      card.className = "attachment-card";
      const image = document.createElement("img");
      image.src = URL.createObjectURL(file);
      image.alt = file.name;
      image.onload = () => URL.revokeObjectURL(image.src);
      const remove = document.createElement("button");
      remove.className = "attachment-remove";
      remove.type = "button";
      remove.textContent = "×";
      remove.title = `Remove ${file.name}`;
      remove.setAttribute("aria-label", `Remove ${file.name}`);
      remove.addEventListener("click", () => {
        selectedFiles.splice(index, 1);
        renderAttachmentPreviews();
      });
      card.append(image, remove);
      attachmentStrip.append(card);
    });
  }

  function addSelectedFiles(files) {
    const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
    const incoming = Array.from(files || []);
    for (const file of incoming) {
      if (!allowed.has(file.type)) return toast(`${file.name}: use a JPEG, PNG, or WebP image.`, true);
      if (file.size < 1 || file.size > MAX_FILE_BYTES) return toast(`${file.name}: each image must be 8 MB or smaller.`, true);
      if (selectedFiles.length >= MAX_FILES) return toast(`Attach up to ${MAX_FILES} images to one message.`, true);
      const total = selectedFiles.reduce((sum, item) => sum + item.size, 0) + file.size;
      if (total > MAX_MESSAGE_IMAGE_BYTES) return toast("The combined image size must be 10 MB or smaller.", true);
      selectedFiles.push(file);
    }
    renderAttachmentPreviews();
    imageInput.value = "";
  }

  async function ensureConversation(firstMessage) {
    if (currentConversation) return currentConversation;
    const title = firstMessage.trim().slice(0, 72) || "New chat";
    const { data, error } = await supabaseClient.from("conversations").insert({
      user_id: currentUser.id,
      title,
      assistant: activeAssistant
    }).select("*").single();
    if (error) throw error;
    currentConversation = data;
    return data;
  }

  async function uploadAttachments(files, conversationId, messageId) {
    const rows = [];
    const uploadedPaths = [];
    try {
      for (const file of files) {
        const attachmentId = uuid();
        const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
        const storagePath = `${currentUser.id}/${attachmentId}/${attachmentId}.${ext}`;
        const { error: uploadError } = await supabaseClient.storage.from(BUCKET).upload(storagePath, file, {
          contentType: file.type,
          upsert: false
        });
        if (uploadError) throw uploadError;
        uploadedPaths.push(storagePath);
        rows.push({
          id: attachmentId,
          user_id: currentUser.id,
          conversation_id: conversationId,
          message_id: messageId,
          storage_path: storagePath,
          original_name: file.name.slice(0, 255),
          mime_type: file.type,
          file_size: file.size
        });
      }
      return { rows, uploadedPaths };
    } catch (error) {
      if (uploadedPaths.length) await supabaseClient.storage.from(BUCKET).remove(uploadedPaths);
      throw error;
    }
  }

  async function sendMessage(options = {}) {
    const studyVoiceSend = voiceChatActive && activeAssistant === "Study" && !options.voiceTurn;
    if (studyVoiceSend) {
      stopVoiceRecognition();
      voiceNeedsReview = false;
      voiceTurnBusy = true;
      voiceTranscriptFinal = "";
      voiceTranscriptInterim = "";
      options = { ...options, voiceTurn: true };
    }
    const text = safeText(options.text, messageInput.value).trim();
    const files = options.files || selectedFiles.slice();
    if ((!text && files.length === 0) || sending || !currentUser) {
      if (studyVoiceSend) voiceTurnBusy = false;
      return;
    }
    if (dictationActive) stopDictation();
    sending = true;
    el("sendButton").disabled = true;
    el("composerStatus").textContent = "Sending…";
    const userContent = text || "Please describe the attached image.";
    let uploadedPaths = [];
    let insertedMessage = false;
    let attachmentRowsPersisted = false;
    let messageId = uuid();
    let conversation;

    try {
      conversation = await ensureConversation(userContent);
      const upload = await uploadAttachments(files, conversation.id, messageId);
      uploadedPaths = upload.uploadedPaths;
      const { error: messageError } = await supabaseClient.from("messages").insert({
        id: messageId,
        conversation_id: conversation.id,
        user_id: currentUser.id,
        role: "user",
        content: userContent
      });
      if (messageError) throw messageError;
      insertedMessage = true;
      if (upload.rows.length) {
        const { error: attachmentError } = await supabaseClient.from("attachments").insert(upload.rows);
        if (attachmentError) throw attachmentError;
      }
      attachmentRowsPersisted = true;
      const attachmentDisplay = await Promise.all(upload.rows.map(async (row) => {
        const { data } = await supabaseClient.storage.from(BUCKET).createSignedUrl(row.storage_path, 300);
        return { ...row, url: data?.signedUrl || "" };
      }));
      currentMessages.push({ id: messageId, conversation_id: conversation.id, user_id: currentUser.id, role: "user", content: userContent, attachments: attachmentDisplay });
      renderMessages();
      showThinking();
      messageInput.value = "";
      messageInput.style.height = "auto";
      selectedFiles = [];
      renderAttachmentPreviews();
      el("welcome").hidden = true;
      if (conversation.title === "New chat") {
        const title = userContent.slice(0, 72);
        const { data: updated } = await supabaseClient.from("conversations").update({ title, updated_at: new Date().toISOString() }).eq("id", conversation.id).select("*").single();
        if (updated) currentConversation = updated;
      } else {
        await supabaseClient.from("conversations").update({ updated_at: new Date().toISOString() }).eq("id", conversation.id);
      }
      activeLanguage = detectLanguage(text);
      activeSpeechLocale = SPEECH_INPUT_LOCALES[activeLanguage] || activeSpeechLocale;
      applyLanguage();
      const response = await fetch("/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${(await supabaseClient.auth.getSession()).data.session?.access_token || ""}`
        },
        body: JSON.stringify({ conversationId: conversation.id, messageId, language: "Auto", assistant: activeAssistant })
      });
      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}));
        throw new Error(errorPayload.error || "Chat request failed.");
      }

      let replyText = "";
      let streamNode = null;
      const reader = response.body?.getReader();
      if (reader) {
        const decoder = new TextDecoder();
        let buffer = "";
        while (true) {
          const { value, done } = await reader.read();
          buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const line of lines) {
            if (!line.trim()) continue;
            const part = JSON.parse(line);
            if (part.error) throw new Error(part.error);
            if (typeof part.text !== "string" || !part.text) continue;
            if (!streamNode) {
              hideThinking();
              streamNode = renderMessage({ role: "assistant", content: "" });
            }
            replyText += part.text;
            streamNode.querySelector(".message-body").textContent = replyText;
            messagesNode.scrollTop = messagesNode.scrollHeight;
          }
          if (done) break;
        }
        if (buffer.trim()) {
          const part = JSON.parse(buffer);
          if (part.error) throw new Error(part.error);
          if (typeof part.text === "string") replyText += part.text;
        }
      } else {
        const payload = await response.json();
        replyText = payload.reply || "";
      }
      hideThinking();
      if (!replyText.trim()) throw new Error("The AI returned an empty response.");
      if (streamNode) streamNode.remove();
      const assistantMessage = {
        id: uuid(), conversation_id: conversation.id, user_id: currentUser.id, role: "assistant", content: replyText
      };
      const { data: savedReply, error: saveError } = await supabaseClient.from("messages").insert(assistantMessage).select("*").single();
      if (saveError) throw new Error("Global AI replied, but the response could not be saved. Please try again before leaving this chat.");
      currentMessages.push({ ...savedReply, saved: false });
      renderMessages();
      await renderHistory();
      if (options.voiceTurn) speak(replyText, true);
    } catch (error) {
      hideThinking();
      if (insertedMessage && !attachmentRowsPersisted) {
        await supabaseClient.from("messages").delete().eq("id", messageId).eq("user_id", currentUser.id);
      }
      if ((!insertedMessage || !attachmentRowsPersisted) && uploadedPaths.length) await supabaseClient.storage.from(BUCKET).remove(uploadedPaths);
      const errorMessage = { role: "error", content: safeText(error?.message, "Something went wrong. Please try again.") };
      currentMessages.push(errorMessage);
      renderMessage(errorMessage);
      if (options.voiceTurn) {
        voiceTurnBusy = false;
        el("voiceChatStatus").textContent = "That message could not be sent. Check the connection and try again.";
        if (voiceChatActive && !voiceChatMuted) setTimeout(() => startRecognition("voice"), 400);
      } else toast(errorMessage.content, true);
    } finally {
      sending = false;
      el("sendButton").disabled = false;
      el("composerStatus").textContent = "";
      hideThinking();
      messagesNode.scrollTop = messagesNode.scrollHeight;
    }
  }

  function recognitionConstructor() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  function startDictation() {
    if (dictationActive) return stopDictation();
    if (voiceChatActive) exitVoiceChat();
    const SpeechRecognition = recognitionConstructor();
    if (!SpeechRecognition) return toast("Voice typing is not supported by this browser. You can still type normally.", true);
    dictationActive = true;
    dictationBase = messageInput.value.trim();
    dictationFinal = "";
    el("dictationButton").classList.add("recording");
    el("dictationButton").setAttribute("aria-label", "Stop voice typing");
    el("composerStatus").textContent = "Listening… your words will stay in the input until you press Send.";
    startRecognition("dictation");
  }

  function startRecognition(mode) {
    const SpeechRecognition = recognitionConstructor();
    if (!SpeechRecognition) return;
    if (recognition) {
      try { recognition.onend = null; recognition.stop(); } catch { /* already stopped */ }
    }
    const instance = new SpeechRecognition();
    recognition = instance;
    recognitionMode = mode;
    instance.continuous = true;
    instance.interimResults = true;
    instance.maxAlternatives = 1;
    instance.lang = recognitionLocale();
    instance.onresult = (event) => handleRecognitionResult(event, mode);
    instance.onerror = (event) => handleRecognitionError(event, mode);
    instance.onend = () => handleRecognitionEnd(mode);
    try { instance.start(); }
    catch (error) {
      if (mode === "dictation") stopDictation();
      if (mode === "voice") {
        voiceChatActive = false;
        updateVoiceChatControls();
        el("voiceChatStatus").textContent = "Microphone could not start. Check browser permission and try again.";
      }
    }
  }

  function handleRecognitionResult(event, mode) {
    if (mode === "dictation") {
      let interim = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (result.isFinal) dictationFinal += `${dictationFinal ? " " : ""}${result[0].transcript.trim()}`;
        else interim += result[0].transcript;
      }
      const value = [dictationBase, dictationFinal, interim.trim()].filter(Boolean).join(" ");
      messageInput.value = value;
      messageInput.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }
    if (!voiceChatActive || voiceChatMuted || voiceTurnBusy) return;
    let interim = "";
    let receivedSpeech = false;
    for (let index = event.resultIndex; index < event.results.length; index += 1) {
      const result = event.results[index];
      const transcript = result[0]?.transcript?.trim() || "";
      if (!transcript) continue;
      receivedSpeech = true;
      if (result.isFinal) {
        voiceTranscriptFinal = [voiceTranscriptFinal, transcript].filter(Boolean).join(" ").trim();
      } else {
        interim = transcript;
      }
    }
    voiceTranscriptInterim = interim;
    const liveTranscript = [voiceTranscriptFinal, voiceTranscriptInterim].filter(Boolean).join(" ").trim();
    if (liveTranscript) {
      messageInput.value = liveTranscript;
      messageInput.dispatchEvent(new Event("input", { bubbles: true }));
      el("composerStatus").textContent = "Listening… your words are appearing here. I’ll send after you finish speaking.";
    }
    if (receivedSpeech && voiceTranscriptFinal) {
      clearTimeout(voiceSilenceTimer);
      voiceSilenceTimer = window.setTimeout(() => submitVoiceTranscript(), activeAssistant === "Study" ? 4200 : 2300);
    }
  }

  function stopVoiceRecognition() {
    clearTimeout(voiceSilenceTimer);
    const activeRecognition = recognition;
    recognition = null;
    if (recognitionMode === "voice") recognitionMode = null;
    if (activeRecognition) {
      activeRecognition.onend = null;
      activeRecognition.onerror = null;
      activeRecognition.onresult = null;
      try { activeRecognition.stop(); } catch { /* already stopped */ }
    }
  }

  function pauseStudyVoiceForReview() {
    voiceNeedsReview = true;
    stopVoiceRecognition();
    el("composerStatus").textContent = "آپ کے بولے ہوئے الفاظ یہاں لکھ دیے گئے ہیں۔ انہیں دیکھ لیں، ضرورت ہو تو درست کریں، پھر Send دبائیں۔";
  }

  function submitVoiceTranscript() {
    clearTimeout(voiceSilenceTimer);
    if (!voiceChatActive || voiceChatMuted || voiceTurnBusy) return;
    if (activeAssistant === "Study") {
      pauseStudyVoiceForReview();
      return;
    }
    const finalText = [voiceTranscriptFinal, voiceTranscriptInterim].filter(Boolean).join(" ").trim();
    if (!finalText) return;
    voiceTurnBusy = true;
    voiceTranscriptFinal = "";
    voiceTranscriptInterim = "";
    try { recognition?.stop(); } catch { /* already stopped */ }
    messageInput.value = finalText;
    messageInput.dispatchEvent(new Event("input", { bubbles: true }));
    el("composerStatus").textContent = "I heard you. Sending your complete message…";
    sendMessage({ text: finalText, files: [], voiceTurn: true });
  }

  function handleRecognitionError(event, mode) {
    const code = event?.error || "unknown";
    if (code === "no-speech" || code === "aborted") return;
    if (mode === "dictation") {
      el("composerStatus").textContent = code === "not-allowed" ? "Microphone permission was denied." : `Voice typing stopped: ${code}.`;
      if (code === "not-allowed" || code === "service-not-allowed" || code === "audio-capture") stopDictation();
      return;
    }

    const fatal = code === "not-allowed" || code === "service-not-allowed" || code === "audio-capture";
    el("composerStatus").textContent = fatal
      ? (code === "not-allowed" ? "Microphone permission was denied. Allow microphone access in your browser, then start again." : "Microphone is unavailable. Check your device and browser permissions.")
      : "Connection interrupted. Reconnecting microphone…";
    if (fatal) {
      stopVoiceChat();
      return;
    }

    // Recover from temporary browser speech-service/network interruptions.
    if (voiceChatActive && !voiceChatMuted && !voiceTurnBusy) {
      window.setTimeout(() => {
        if (voiceChatActive && !voiceChatMuted && !voiceTurnBusy) startRecognition("voice");
      }, 900);
    }
  }

  function handleRecognitionEnd(mode) {
    if (recognitionMode !== mode) return;
    if (mode === "dictation" && dictationActive) {
      clearTimeout(dictationRestartTimer);
      dictationRestartTimer = setTimeout(() => {
        if (dictationActive) startRecognition("dictation");
      }, 300);
      return;
    }
    if (mode === "voice" && voiceChatActive && !voiceChatMuted && !voiceTurnBusy && !voiceNeedsReview) {
      setTimeout(() => {
        if (voiceChatActive && !voiceChatMuted && !voiceTurnBusy) startRecognition("voice");
      }, 350);
    }
  }

  function stopDictation() {
    dictationActive = false;
    clearTimeout(dictationRestartTimer);
    if (recognitionMode === "dictation" && recognition) {
      try { recognition.onend = null; recognition.stop(); } catch { /* already stopped */ }
      recognition = null;
      recognitionMode = null;
    }
    el("dictationButton").classList.remove("recording");
    el("dictationButton").setAttribute("aria-label", translate("dictate"));
    if (currentView === "chat") el("composerStatus").textContent = "Transcript is ready. Press Send when you want to send it.";
    setTimeout(() => { if (!dictationActive && currentView === "chat") el("composerStatus").textContent = ""; }, 3500);
  }

  function startVoiceChat() {
    if (!recognitionConstructor()) return toast("Voice chat is not supported by this browser. Normal text chat is still available.", true);
    stopDictation();
    voiceChatMuted = false;
    voiceTurnBusy = false;
    voiceTranscriptFinal = "";
    voiceTranscriptInterim = "";
    voiceNeedsReview = false;
    clearTimeout(voiceSilenceTimer);
    voiceChatActive = true;
    switchView("chat");
    el("composerStatus").textContent = "Listening… your words will appear in the message box. Pause to send.";
    el("voiceOrb").classList.add("active");
    updateVoiceChatControls();
    startRecognition("voice");
  }

  function updateVoiceChatControls() {
    if (el("voiceMicButton")) {
      el("voiceMicButton").textContent = voiceChatActive ? (voiceChatMuted ? "Microphone muted" : "Microphone on") : "Start microphone";
      el("voiceMicButton").disabled = voiceChatActive;
    }
    if (el("voiceMuteButton")) {
      el("voiceMuteButton").disabled = !voiceChatActive;
      el("voiceMuteButton").textContent = voiceChatMuted ? "Unmute" : "Mute";
    }
    if (el("voiceStopButton")) el("voiceStopButton").disabled = !voiceChatActive && !window.speechSynthesis?.speaking;
    el("voiceOrb").classList.toggle("active", voiceChatActive && !voiceChatMuted);
  }

  function toggleVoiceChatMic() {
    if (!voiceChatActive) {
      voiceChatMuted = false;
      voiceChatActive = true;
      voiceTurnBusy = false;
      startRecognition("voice");
      el("composerStatus").textContent = "Listening… speak naturally. Your words will appear here.";
    }
    updateVoiceChatControls();
  }

  function toggleVoiceMute() {
    if (!voiceChatActive) return;
    voiceChatMuted = !voiceChatMuted;
    if (voiceChatMuted) {
      if (recognitionMode === "voice" && recognition) {
        try { recognition.onend = null; recognition.stop(); } catch { /* already stopped */ }
        recognition = null;
        recognitionMode = null;
      }
      el("composerStatus").textContent = "Microphone muted. Tap Unmute to continue.";
    } else {
      voiceNeedsReview = false;
      voiceTranscriptFinal = messageInput.value.trim();
      voiceTranscriptInterim = "";
      el("voiceChatStatus").textContent = "Listening. Speak when ready.";
      startRecognition("voice");
    }
    updateVoiceChatControls();
  }

  function stopVoiceChat() {
    voiceChatActive = false;
    voiceChatMuted = false;
    voiceTurnBusy = false;
    voiceNeedsReview = false;
    clearTimeout(voiceSilenceTimer);
    voiceTranscriptFinal = "";
    voiceTranscriptInterim = "";
    if (recognitionMode === "voice" && recognition) {
      try { recognition.onend = null; recognition.stop(); } catch { /* already stopped */ }
      recognition = null;
      recognitionMode = null;
    }
    stopSpeaking();
    el("composerStatus").textContent = "Voice chat stopped.";
    updateVoiceChatControls();
  }

  function exitVoiceChat() {
    if (voiceChatActive || recognitionMode === "voice") stopVoiceChat();
    else stopSpeaking();
    voiceChatActive = false;
    voiceChatMuted = false;
    if (el("voiceView")) switchView("chat");
    updateVoiceChatControls();
  }

  function bindEvents() {
    el("loginTab").addEventListener("click", () => setAuthMode("login"));
    el("signupTab").addEventListener("click", () => setAuthMode("signup"));
    authForm.addEventListener("submit", handleAuthSubmit);
    el("googleButton").addEventListener("click", startGoogleSignIn);
    el("forgotPassword").addEventListener("click", requestPasswordReset);
    document.querySelectorAll("[data-toggle-password]").forEach((button) => button.addEventListener("click", () => {
      const input = el(button.dataset.togglePassword);
      input.type = input.type === "password" ? "text" : "password";
      button.textContent = input.type === "password" ? "Show" : "Hide";
    }));
    el("logoutButton").addEventListener("click", logout);
    el("profileForm").addEventListener("submit", saveProfile);
    el("newChatButton").addEventListener("click", newChat);
    el("attachButton").addEventListener("click", () => imageInput.click());
    imageInput.addEventListener("change", () => addSelectedFiles(imageInput.files));
    el("dictationButton").addEventListener("click", startDictation);
    el("sendButton").addEventListener("click", () => sendMessage());
    messageInput.addEventListener("input", () => {
      messageInput.style.height = "auto";
      messageInput.style.height = `${Math.min(messageInput.scrollHeight, 180)}px`;
    });
    messageInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
      }
    });
    if (el("voiceMicButton")) el("voiceMicButton").addEventListener("click", toggleVoiceChatMic);
    if (el("voiceMuteButton")) el("voiceMuteButton").addEventListener("click", toggleVoiceMute);
    if (el("voiceStopButton")) el("voiceStopButton").addEventListener("click", stopVoiceChat);
    if (el("voiceExitButton")) el("voiceExitButton").addEventListener("click", exitVoiceChat);
    el("sidebarUser").addEventListener("click", () => switchView("settings"));
    document.querySelectorAll(".nav-btn[data-view]").forEach((button) => button.addEventListener("click", () => switchView(button.dataset.view)));
    const openAssistantChat = (assistantValue) => {
      const aliases = {
        personal: "Personal", sales: "General", work: "Work",
        study: "Study", marketing: "Marketing", market: "Marketing"
      };
      const assistant = aliases[String(assistantValue || "").trim().toLowerCase()];
      if (!assistant) return;
      stopSpeaking();
      activeAssistant = assistant;
      document.querySelectorAll(".assistant-nav").forEach((item) => item.classList.toggle("active", item.dataset.assistant === activeAssistant));
      newChat();
      const displayName = assistant === "Work" ? "Work Assistant" : assistant === "Marketing" ? "Market Assistant" : `${assistant} Assistant`;
      messageInput.placeholder = `Message ${displayName}…`;
      el("topTitle").textContent = displayName;
      el("welcome").hidden = false;
      const welcomeHeading = el("welcome").querySelector("h1");
      const welcomeMessage = el("welcome").querySelector(".new-year-message");
      if (welcomeHeading) welcomeHeading.textContent = "Hello, I am " + displayName;
      if (welcomeMessage) welcomeMessage.textContent = "I am here and ready to help you. What would you like to do today?";
      el("sidebar").classList.remove("open");
      el("mobileMenu").setAttribute("aria-expanded", "false");
    };
    document.querySelectorAll(".assistant-nav").forEach((button) => button.addEventListener("click", () => openAssistantChat(button.dataset.assistant)));
    document.querySelectorAll("[data-prompt-assistant]").forEach((button) => button.addEventListener("click", () => openAssistantChat(button.dataset.promptAssistant)));
    el("projectSearch")?.addEventListener("input", (event) => {
      const query = event.target.value.trim().toLocaleLowerCase();
      el("historyList")?.querySelectorAll(".history-row").forEach((row) => { row.hidden = !row.textContent.toLocaleLowerCase().includes(query); });
    });
    ["Personal", "Marketing", "Sales", "Work", "Study"].forEach((assistant) => {
      const control = el("voice-" + assistant.toLowerCase());
      if (!control) return;
      control.value = localStorage.getItem("global-ai-voice-" + assistant) || ({Marketing:"female",Sales:"female",Personal:"female",Work:"female",Study:"male"}[assistant]);
      control.addEventListener("change", () => {
        localStorage.setItem("global-ai-voice-" + assistant, control.value);
        toast(assistant + " Assistant voice preference saved.");
      });
    });
    el("mobileMenu").addEventListener("click", (event) => {
      event.stopPropagation();
      const sidebar = el("sidebar");
      const isOpen = sidebar.classList.toggle("open");
      el("mobileMenu").setAttribute("aria-expanded", String(isOpen));
    });
    el("main")?.addEventListener("click", () => {
      el("sidebar").classList.remove("open");
      el("mobileMenu").setAttribute("aria-expanded", "false");
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        el("sidebar").classList.remove("open");
        el("mobileMenu").setAttribute("aria-expanded", "false");
      }
    });
    el("modalBackdrop").addEventListener("click", (event) => { if (event.target === el("modalBackdrop")) closeModal(); });
    window.addEventListener("beforeunload", () => {
      stopDictation();
      stopSpeaking();
    });
  }

  async function boot() {
    applyLanguage();
    bindEvents();
    await initSupabase();
    const requestedAssistant = new URLSearchParams(window.location.search).get("assistant");
    if (requestedAssistant === "Marketing") {
      activeAssistant = "Marketing";
      document.querySelectorAll(".assistant-nav").forEach((item) => item.classList.toggle("active", item.dataset.assistant === activeAssistant));
      newChat();
      messageInput.placeholder = "Message Market Assistant…";
      el("topTitle").textContent = "Market Assistant";
      const url = new URL(window.location.href);
      url.searchParams.delete("assistant");
      window.history.replaceState({}, "", url.toString());
    }
  }

  boot();
})();
