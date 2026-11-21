# Ethiopian Basketball Federation (EBF) Live Standings & Scoreboard Web App

Official modern web application for tracking the Ethiopian Basketball Federation (EBF) Premier League standings, live match scores, and season history.

## 🏀 Features
- **Live Standings Table**: GP, W, L, PF, PA, PD, Form indicator badges, and official FIBA points calculation (Win = 2 pts, Loss = 1 pt).
- **Rounds Navigation**: Switch between Round 1-4 history, Round 5 Active/Live, and Global Season.
- **Matches & Live Scoring**: Real-time scoreboards, quarter breakdown (Q1 to Q4), venue, and match status.
- **Interactive Scorekeeper**: Live match score update buttons (+1, +2, +3, -1) and automatic standings update on match completion.
- **Image Export (PNG)**: 1-click download of the standings table as a high-resolution PNG image.
- **Social Sharing**: Share live link directly to Telegram, WhatsApp, or copy link.

## 🚀 How to Run Locally
```bash
npm install
npm run dev
```

## 🌐 Deploy to Vercel & Connect Yegara Domain (`ethiofightnight.pro.et`)
1. Run `npm run build` to generate the production `dist` folder.
2. Drag and drop the project folder or import from GitHub to [Vercel](https://vercel.com).
3. In Vercel -> Project Settings -> Domains: Add `ethiofightnight.pro.et`.
4. In Yegara Host -> Host Records:
   - Add **A Record**: `@` pointing to `76.76.21.21`
   - Add **CNAME Record**: `www` pointing to `cname.vercel-dns.com`
