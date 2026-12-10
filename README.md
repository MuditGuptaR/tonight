# Date Page — Interactive Hangout Story Deck

A mobile-first & desktop-ready interactive invite webpage featuring the **Chubby Bear** SVG mascot in cozy chai & sunset moods, 7 playful slides, a hybrid dodging + pleading **No** button, an outing & today-time picker (with custom suggestions), gentle Web Audio chimes, and a printable-style **Date Pass** with pre-filled WhatsApp reply.

## Personal Profiles (`/<name>`)

Each invite lives in its own config file inside [`public/profiles/`](public/profiles/):
- [`public/profiles/mudit.js`](public/profiles/mudit.js) → served at `/mudit`
- [`public/profiles/aryan.js`](public/profiles/aryan.js) → served at `/aryan`

Adding a new `<name>.js` file under `public/profiles/` (lowercase letters, digits, hyphens) automatically enables `/<name>`. Visiting `/` or an unknown path returns a neutral `404` page so no profile details leak.

Inside any profile file, you can edit:
- `herNickname`, `yourName`, and `whatsappNumber`
- Slide 2 note, optional Polaroid photo path (drop any photo into `public/assets/`), and social-battery slider labels
- Slide 3 tap-to-claim date perk bubbles
- Slide 4 pleading lines
- Slide 5 outing options & custom idea box
- Slide 6 tonight time slots + custom time & extra note prompts
- Slide 7 Date Pass & WhatsApp message formatting

## Run Locally

Requires Node.js 20+ (no `npm install` needed):

```bash
node server.js
```

Then open `http://localhost:3000/mudit` or `http://localhost:3000/aryan`. Interactions are logged with their `profile` tag to `data/events.jsonl`.

## Deploy on Your VPS (Docker)

1. Optional: copy `.env.example` to `.env` if you want to override `PORT` (defaults to `3081`):
   ```bash
   cp .env.example .env
   ```
2. Start the container:
   ```bash
   docker compose up -d --build
   ```
3. Point your VPS reverse proxy (Nginx / Caddy / Traefik) to `127.0.0.1:3081`.

Example **Caddyfile**:
```caddy
tonight.yourdomain.com {
    reverse_proxy 127.0.0.1:3081
}
```
