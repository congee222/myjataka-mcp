# myjataka-mcp — Deterministic Vedic Astrology (Jyotish) MCP Server

[![Website](https://img.shields.io/badge/Website-myjataka.com-f59e0b)](https://www.myjataka.com)
[![Protocol](https://img.shields.io/badge/MCP-Streamable%20HTTP%20%26%20stdio-6366f1)](https://www.myjataka.com/.well-known/mcp.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](LICENSE)

**Stop LLMs from hallucinating birth charts.**

`myjataka-mcp` connects Claude, Cursor, Windsurf, ChatGPT, and custom AI agents directly to [myjataka.com](https://www.myjataka.com)'s deterministic **Swiss Ephemeris** Vedic astrology (Jyotish) calculation engine — using the **Lahiri (Chitrapaksha) ayanamsa**, **Whole Sign houses**, and **Vimshottari Dasha** (K. N. Rao school).

- **No signup & no API key required** (free read-only calculators; rate-limited to protect ephemeris compute).
- **Zero data retention**: birth details passed to MCP calculation tools are never stored.
- **Deterministic astronomy first**: exact planetary longitudes, Nakshatras, Padas, and Dasha dates are computed server-side before your LLM interprets them.

---

## Available Tools

| Tool | What It Calculates |
| :--- | :--- |
| `vedic_birth_chart` | Full Lahiri sidereal D1 chart: Lagna (Ascendant), Moon sign, Janma Nakshatra, all 9 planetary positions, and current Vimshottari Mahadasha/Antardasha. |
| `sidereal_vs_tropical` | Side-by-side Western (Tropical) vs. Vedic (Lahiri Sidereal) Big Three and all 9 planets, flagging every sign shift from the ~24° ayanamsa. |
| `vimshottari_dasha` | Complete 120-year Vimshottari Mahadasha and Antardasha timeline with exact start/end dates and birth balance. |
| `jaimini_karakas` | Jaimini Atmakaraka (highest-degree soul planet) and Darakaraka (lowest-degree spouse indicator) with D1 and D9 Navamsa placements. |
| `nakshatra_lookup` | Janma Nakshatra (birth star), Pada (1–4), ruler, deity, Gana, Yoni, Nadi, plus Ascendant and planetary Nakshatras. |

---

## Quick Setup

### Option 1: Direct Remote MCP (Streamable HTTP — Recommended)

If your MCP client supports Remote Streamable HTTP servers (Cursor, Claude, Windsurf, custom agents):

```json
{
  "mcpServers": {
    "myjataka": {
      "url": "https://www.myjataka.com/api/mcp"
    }
  }
}
```

### Option 2: Local `stdio` Bridge (Claude Desktop / Any stdio MCP Client)

Requires Node.js 18+ (zero external npm dependencies):

```json
{
  "mcpServers": {
    "myjataka": {
      "command": "npx",
      "args": ["-y", "myjataka-mcp"]
    }
  }
}
```

Or run directly from a cloned repository:

```bash
node ./bin/myjataka-mcp.mjs
```

---

## Example Prompts to Try

- *"Use myjataka to calculate my Lahiri sidereal Vedic birth chart for 1995-07-18 at 14:30 in New York, USA (UTC -4)."*
- *"Compare my Western Tropical Big Three with my Vedic Lahiri Sidereal placements using sidereal_vs_tropical."*
- *"Which Vimshottari Mahadasha and Antardasha am I currently in, and when does the next chapter start?"*
- *"Find my Jaimini Atmakaraka and Darakaraka with D1 and D9 Navamsa placements."*

---

## Discovery & Documentation

- **Website:** https://www.myjataka.com
- **Calculation Method & Transparency:** https://www.myjataka.com/method
- **Remote MCP Endpoint:** https://www.myjataka.com/api/mcp
- **MCP Discovery Manifest:** https://www.myjataka.com/.well-known/mcp.json
- **OpenAPI Spec:** https://www.myjataka.com/openapi.json
- **LLM Index:** https://www.myjataka.com/llms.txt

---

## Disclaimer

Vedic astrology outputs are educational and for entertainment only. They are not medical, legal, or financial advice.
