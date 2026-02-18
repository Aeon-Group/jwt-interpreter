# Agent Running Instructions — JWT Interpreter

Instructions for an AI agent to validate dependencies, install them, and run this project locally.

---

## Prerequisites

This is a static HTML/CSS/JS project with **zero npm dependencies**. However, a local HTTP server is required for proper testing (some browser features like clipboard API work better over `http://` than `file://`).

You need **one** of the following to serve the files:
- **Node.js** (v16+) — preferred
- **Python** (v3.x) — alternative

---

## Step 1: Validate Environment

Run the following commands to check what's available:

```bash
node --version
npm --version
python --version
```

### Decision tree:
- If `node` is available → proceed to **Step 2a**
- If only `python` is available → proceed to **Step 2b**
- If neither is available → proceed to **Step 2c**

---

## Step 2a: Run with Node.js (preferred)

No installation needed — use `npx` to run a local server:

```bash
# On Windows, if you get an ExecutionPolicy error, use:
powershell -ExecutionPolicy Bypass -Command "npx -y serve . -p 3456"

# On macOS/Linux:
npx -y serve . -p 3456
```

The app will be available at **http://localhost:3456**

---

## Step 2b: Run with Python

```bash
python -m http.server 3456
```

The app will be available at **http://localhost:3456**

---

## Step 2c: Install Node.js

### Windows (with Chocolatey)
```bash
choco install nodejs -y
refreshenv
```

### Windows (with winget)
```bash
winget install OpenJS.NodeJS.LTS
# Restart your terminal after install
```

### macOS
```bash
brew install node
```

### Linux (Ubuntu/Debian)
```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs
```

After installation, return to **Step 2a**.

---

## Step 3: Verify the Application

Once the server is running, verify the following:

### 3.1 — Page loads correctly
Navigate to `http://localhost:3456` in the browser. You should see:
- The "JWT Interpreter 🔑" title with a neon gradient
- A retro synthwave grid background
- An input textarea with "Try an example" and "Clear" buttons

### 3.2 — Example JWT decodes correctly
Click the **"Try an example"** button. You should see:
- A **color-coded token preview** (cyan header, pink payload, green signature)
- A **green status badge** showing "✅ Valid — expires in ..."
- Three decoded panels: **Header** (cyan), **Signature** (green), **Payload** (pink)
- A **Claim Explorer** table with human-readable claim descriptions

### 3.3 — Header panel shows correct JSON
The Header panel should display:
```json
{
  "alg": "RS256",
  "typ": "JWT",
  "kid": "test-key-123"
}
```
Below the JSON, it should show: `🔐 RS256 — RSASSA-PKCS1-v1_5 using SHA-256 (asymmetric)`

### 3.4 — Claim Explorer shows correct data
The Claim Explorer table should include rows for:
- `iss` → `https://auth.example.com` → "Issuer — Who created and signed this token"
- `sub` → `user_42` → "Subject — The user or entity this token represents"
- `exp` → A formatted date → "Expiration Time — When this token expires"
- `name` → `Ada Lovelace` → "Full Name — The user's full name"
- `roles` → `["admin","editor"]` → "Roles — The roles assigned to the user"

### 3.5 — Error handling works
Clear the input and type `not-a-jwt`. You should see:
- A **red error panel** with a 💥 emoji
- The message: "A JWT must have exactly 3 segments separated by dots (header.payload.signature). Found 1 segment."

### 3.6 — Malformed base64 handling
Clear the input and type `aaa.bbb.ccc`. You should see:
- Error messages about "Header decode failed" and/or "Payload decode failed"

### 3.7 — Copy to clipboard works
1. Click "Try an example" to load a token
2. Click the "Copy" button on the Header panel
3. A toast notification should appear saying "Copied to clipboard!"
4. The button text should briefly change to "Copied!"

---

## Project Structure

```
jwt-interpreter/
├── index.html            # Single-page app entry point
├── css/
│   └── style.css         # Synthwave design system (all styling)
├── js/
│   ├── jwt-decoder.js    # Pure decode logic (no DOM, no dependencies)
│   └── app.js            # UI controller (event handling, rendering)
├── screenshot.png        # Hero image for README
├── README.md             # Project documentation
└── agent-running-instructions.md  # This file
```

## Key Technical Details

- **Zero dependencies** — no npm packages, no build step, no bundler
- **Pure static site** — just HTML, CSS, and vanilla JavaScript
- **Client-side only** — all decoding happens in the browser via `atob()` and `JSON.parse()`
- **No framework** — everything is hand-written for maximum simplicity
- **Google Fonts** — loaded via CDN (Inter, JetBrains Mono, Outfit)

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `npx` not recognized | Node.js is not installed or not in PATH. Install it per Step 2c. |
| ExecutionPolicy error on Windows | Use `powershell -ExecutionPolicy Bypass -Command "npx -y serve ."` |
| Fonts not loading | Ensure internet connectivity (Google Fonts are loaded via CDN) |
| Clipboard copy not working | Must be served over `http://` or `https://`, not `file://` |
| Port 3456 already in use | Change the port: `npx -y serve . -p 8080` |
