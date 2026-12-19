import fs from "node:fs";
import readline from "node:readline";
import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
} from "@whiskeysockets/baileys";
import { Boom } from "@hapi/boom";
import pino from "pino";
import { findFaqAnswer } from "./matcher.js";

const faqs = JSON.parse(fs.readFileSync("./faqs.json", "utf8"));
const logger = pino({ level: "silent" });
const FOOTER_TAG = "[The Department of Physics FAQ Bot]";

function askQuestion(query) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) =>
    rl.question(query, (ans) => {
      rl.close();
      resolve(ans.trim());
    })
  );
}

function extractText(msg) {
  const m = msg.message;
  if (!m) return "";
  return (
    m.conversation ||
    m.extendedTextMessage?.text ||
    m.imageMessage?.caption ||
    m.videoMessage?.caption ||
    ""
  );
}

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("./auth_info");
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger,
    browser: ["Termux", "Chrome", "1.0.0"],
  });

  if (!sock.authState.creds.registered) {
    const rawNumber = await askQuestion(
      "Enter WhatsApp number (country code + number, no + or spaces, e.g. 2348012345678): "
    );
    const phoneNumber = rawNumber.replace(/\D/g, "");
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(phoneNumber);
        console.log("Pairing code:", code);
        console.log(
          "In WhatsApp: Linked Devices -> Link with phone number -> enter the code above."
        );
      } catch (err) {
        console.error("Failed to request pairing code:", err);
      }
    }, 2000);
  }

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    if (connection === "open") {
      console.log("Bot connected and listening for FAQs...");
    }

    if (connection === "close") {
      const code =
        lastDisconnect?.error instanceof Boom
          ? lastDisconnect.error.output?.statusCode
          : undefined;
      const shouldReconnect = code !== DisconnectReason.loggedOut;
      console.log("Disconnected. Code:", code, "Reconnecting:", shouldReconnect);
      if (shouldReconnect) startBot();
    }
  });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;

    for (const msg of messages) {
      if (!msg.key?.remoteJid) continue;
      if (msg.key.fromMe) continue;

      const text = extractText(msg);
      const result = findFaqAnswer(faqs, text);
      if (!result) continue;

      const linksBlock = result.links.length
        ? "\n\nLinks:\n" +
          result.links.map((item) => `- ${item.label}: ${item.url}`).join("\n")
        : "";

      const formattedReply = `${result.answer}${linksBlock}\n\n${FOOTER_TAG}`;

      await sock.sendMessage(
        msg.key.remoteJid,
        { text: formattedReply },
        { quoted: msg }
      );
    }
  });
}

startBot();

