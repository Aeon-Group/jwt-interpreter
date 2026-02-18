<div align="center">

# 🔑 JWT Interpreter

**Decode, explore, and understand your JWT tokens — instantly.**

A synthwave-themed, browser-based JWT decoder that runs entirely client-side.  
Paste a token, see everything. Your tokens never leave your browser.

[![Made for Tiny Tool Town](https://img.shields.io/badge/🏘️-Tiny_Tool_Town-ff2d95?style=for-the-badge&labelColor=0a0a1a)](https://www.tinytooltown.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-00f0ff?style=for-the-badge&labelColor=0a0a1a)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-39ff14?style=for-the-badge&labelColor=0a0a1a)](.)

</div>

---

![JWT Interpreter Screenshot](screenshot.png)

## ✨ Features

| Feature | Description |
|---------|-------------|
| ⚡ **Instant Decode** | Results appear as you type or paste — no button clicks needed |
| 🎨 **Color-Coded Segments** | Header (cyan), Payload (pink), Signature (green) — visually parsed in real-time |
| 🧬 **Claim Explorer** | Human-readable explanations for 20+ standard JWT claims |
| ⏰ **Token Status** | Instantly see if your token is valid, expired, or not yet active — with a countdown |
| 📅 **Timestamp Formatting** | Unix timestamps (exp, iat, nbf) automatically converted to readable dates |
| 🔐 **Algorithm Info** | Descriptions of signing algorithms (HS256, RS256, ES256, EdDSA, etc.) |
| 📋 **Click to Copy** | Copy decoded header, payload, or signature with one click |
| 🌆 **Synthwave UI** | Retro neon aesthetic because developer tools should spark joy |
| 🔒 **100% Private** | Everything runs client-side. No servers, no tracking, no data collection |
| 📱 **Responsive** | Works on desktop, tablet, and mobile |

## 🚀 How to Use

1. **Open** the tool in your browser
2. **Paste** any JWT token into the input area (or click **"Try an example"**)
3. **Done!** Instantly see:
   - 🎯 Color-coded token preview with each segment highlighted
   - ✅ Token validity status with expiration countdown
   - 📦 Decoded **Header** — algorithm, type, key ID
   - 📦 Decoded **Payload** — all claims as formatted JSON
   - 📦 Raw **Signature** — base64url encoded
   - 📊 **Claim Explorer** table with every claim explained in plain English

## 🧰 Supported Claims

The Claim Explorer provides human-readable descriptions for these standard claims:

| Claim | Meaning |
|-------|---------|
| `iss` | Issuer — who created and signed this token |
| `sub` | Subject — the user or entity this token represents |
| `aud` | Audience — the intended recipient(s) |
| `exp` | Expiration Time — when this token expires *(+ formatted date)* |
| `iat` | Issued At — when this token was created *(+ formatted date)* |
| `nbf` | Not Before — token is not valid before this time *(+ formatted date)* |
| `jti` | JWT ID — unique identifier for this token |
| `name` | Full Name |
| `email` | Email Address |
| `roles` | Assigned Roles |
| `scope` | Granted Permissions |
| *...and more* | `kid`, `azp`, `nonce`, `at_hash`, `email_verified`, `picture`, etc. |

## 🎨 Design

Built with a **synthwave / retrowave** aesthetic:

- 🌃 Deep space navy background with perspective retro grid
- 🌅 Glowing sunset orb with ambient neon light radiations
- 💎 Glassmorphism panels with backdrop blur
- ✨ Neon glow accents — cyan, hot pink, green, purple
- 📺 Subtle CRT scanline overlay for authentic retro feel
- 🔤 [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) for code, [Inter](https://fonts.google.com/specimen/Inter) for body text, [Outfit](https://fonts.google.com/specimen/Outfit) for headings

## 📦 Run Locally

This is a static site — no build step, no bundler, no framework. Just files.

**Option 1: Open directly**
```
Just double-click index.html
```

**Option 2: Local server** (for a proper localhost experience)
```bash
npx serve .
```

**Option 3: Python**
```bash
python -m http.server 8000
```

## 🏗️ Project Structure

```
jwt-interpreter/
├── index.html            # Single-page app
├── css/
│   └── style.css         # Synthwave design system
├── js/
│   ├── jwt-decoder.js    # Pure decode logic (no DOM)
│   └── app.js            # UI controller
├── screenshot.png        # README hero image
└── README.md             # You're reading it
```

## 🏘️ Tiny Tool Town

This tool was built for [**Tiny Tool Town**](https://www.tinytooltown.com) — a delightful showcase of free, fun, and open-source tiny tools. Stupid-delightful software made with love.

> *"Does one thing and does it well. Makes you smile. Built because someone wanted it to exist."*

## 🔒 Privacy

**Your tokens never leave your browser.** JWT Interpreter has:

- ❌ No servers or APIs
- ❌ No analytics or tracking
- ❌ No cookies
- ❌ No data collection of any kind
- ✅ Everything decoded locally in your browser using JavaScript

## 📄 License

[MIT](LICENSE) — do whatever you want with it.

---

<div align="center">

Made with 🌆 neon vibes and ❤️ for the developer community

</div>
