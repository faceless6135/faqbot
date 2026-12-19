# WhatsApp FAQ Bot (Template)

A lightweight Node.js WhatsApp FAQ bot built with `@whiskeysockets/baileys`. It responds to `.bot`-prefixed messages in both DMs and group chats, supports structured links (e.g., Google Drive), and appends a fixed footer tag (`[The Department of Physics FAQ Bot]`, purely for my own selfish reason.) .

## Features
- Pairing-code login (no QR scanning needed).
- Responds only to messages starting with `.bot`.
- Works in both DMs and group chats.
- Simple JSON-based FAQ store (`faqs.json`) with optional link attachments.

---

## 1. Run on Termux (Android)

### Install prerequisites
```bash
pkg update && pkg upgrade -y
pkg install nodejs git -y
```

### Clone and install

```bash
git clone [https://github.com/](https://github.com/)<your-username>/<repo-name>.git
cd <repo-name>
npm install

```

### Add your FAQs

Edit `faqs.json` (see `faqs.example.json` for the expected format):

```bash
nano faqs.json

```

### Start and pair

```bash
node index.js

```

1. Enter your WhatsApp number with country code and no `+` or spaces (e.g. `2348012345678`).
2. Copy the pairing code printed in the terminal.
3. On WhatsApp, go to **Linked Devices → Link with phone number** and enter the code.
4. Once connected, test by sending `.bot <keyword>` from another device or inside a group.

*(Tip: run `termux-wake-lock` to reduce Android killing Termux in the background.)*

---

## 2. Run 24/7 on a Linux VPS (Ubuntu/Debian)

### Install Node.js (v20+) and Git

```bash
sudo apt update && sudo apt install -y git curl
curl -fsSL [https://deb.nodesource.com/setup_20.x](https://deb.nodesource.com/setup_20.x) | sudo -E bash -
sudo apt install -y nodejs

```

### Clone and install

```bash
git clone [https://github.com/](https://github.com/)<your-username>/<repo-name>.git
cd <repo-name>
npm install

```

### Authenticate

* **Pair directly on the VPS:** Run `node index.js`, enter your phone number and pairing code in WhatsApp, wait for it to connect, then press `Ctrl+C`.


### Keep it running with PM2

```bash
sudo npm install -g pm2
pm2 start index.js --name faq-bot
pm2 save
pm2 startup

```

*(Run the command `pm2 startup` prints so the bot auto-starts after a reboot.)*

### Updating FAQs on the VPS

After editing or replacing `faqs.json`:

```bash
pm2 restart faq-bot

```

---

## FAQ Schema (`faqs.json`)

`faqs.json` must be a JSON array. Each entry follows this shape:

```json
[
  {
    "id": "example-hours",
    "tag": "INFO",
    "keywords": ["hours", "office hours"],
    "answer": "Your answer here. WhatsApp *bold* and _italic_ work.",
    "links": [
      {
        "label": "Resource",
        "url": "[https://drive.google.com/](https://drive.google.com/)..."
      }
    ]
  },
  {
    "id": "fallback",
    "tag": "FAQ",
    "keywords": [],
    "answer": "Ask an admin.",
    "links": []
  }
]

```

## Notes
* Restart the bot after editing `faqs.json` so changes take effect.
