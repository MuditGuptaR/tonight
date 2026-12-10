# Date Page — Interactive Hangout Story Deck

A mobile-first & desktop-ready interactive invite webpage featuring the **Chubby Bear** SVG mascot in cozy chai & sunset moods, 7 playful slides, a hybrid dodging + pleading **No** button, an outing & today-time picker (with custom suggestions), gentle Web Audio chimes, and a printable-style **Date Pass** with pre-filled WhatsApp reply.

## Customize Copy, Spots & Contact

Open [`public/config.js`](public/config.js) and edit:
- `herNickname`, `yourName`, and `whatsappNumber`
- Slide 2 note, optional Polaroid photo path (drop any photo into `public/assets/`), and social-battery slider labels
- Slide 3 tap-to-claim date perk bubbles
- Slide 4 "Go out with me today?" pleading lines
- Slide 5 outing options (featured spot **Fursat ke Pal**, **Chai Date**, **Long Drive**, **Quick Bite Out**, **Chai + Long Drive Combo**, and **Your Idea**)
- Slide 6 today-focused time slots + custom time & extra note prompts
- Slide 7 Date Pass & WhatsApp message formatting

## Run Locally

Requires Node.js 20+ (no `npm install` needed):

```bash
node server.js
```

Then open `http://localhost:3000`. Interactions are logged to `data/events.jsonl`.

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
