# Free Claude plugins for building local business websites

| Plugin | Start it with | What it does |
|---|---|---|
| **website** | `/website:build` | Audits a website, studies the top local competitors, rebuilds it, polishes it and puts it online |
| **preview** | `/preview:outreach` | Finds local businesses with outdated websites, builds each one a new version and helps you send it |

## Install

You need Claude Code: the Claude desktop app on a paid plan, then the **Code** tab. You also need [Node.js](https://nodejs.org).

Paste these one at a time:

```
/plugin marketplace add corbinsylk/claude-business-skills
/plugin install website@creatorpro
/plugin install preview@creatorpro
```

Then start a new chat.

## Good to know

- **Vercel's free plan is for personal, non-commercial use.** A website for a real business needs its paid plan.
- The polish step can download a small helper program from Impeccable's GitHub page. Claude asks you first.
- The outreach plugin asks for your yes before every message. Check the rules on marketing messages in the country you are contacting.
- Finding businesses on Google Maps works best with the Claude in Chrome extension connected.

Built on open source skills by Nutlope, Corey Haines, Paul Bakaus, Anthropic and Vercel. See [CREDITS.md](CREDITS.md).
