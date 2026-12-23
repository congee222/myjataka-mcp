# myjataka-mcp — Open-Source Vedic Astrology (Jyotish) MCP Server

[![Website](https://img.shields.io/badge/Website-myjataka.com-f59e0b)](https://www.myjataka.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](LICENSE)

An open-source, zero-dependency **Model Context Protocol (MCP) server** written in Node.js (`stdio` transport) that exposes deterministic **Vedic astrology (Jyotish)** tools powered by the public [myjataka.com](https://www.myjataka.com) Swiss Ephemeris calculation API (Lahiri Chitrapaksha ayanamsa, Whole Sign houses, Vimshottari Dasha).

**Why use this MCP server?** General-purpose LLMs routinely hallucinate planetary degrees, Nakshatras, and Dasha dates. This server implements the MCP JSON-RPC 2.0 protocol, validates birth inputs locally, queries deterministic Swiss Ephemeris astronomical endpoints, and returns structured JSON + concise summaries to your AI assistant.

- **Zero npm dependencies** (Node.js 18+ built-in `fetch`, Docker-ready)
- **No API key or signup required**
- **Zero birth-data retention** on calculation endpoints

---

## Implemented MCP Tools

| Tool | Description |
| :--- | :--- |
| `vedic_birth_chart` | Deterministic Lahiri sidereal D1 birth chart: Lagna (Ascendant), Moon sign, Janma Nakshatra, all 9 planetary placements, and current Vimshottari Mahadasha/Antardasha. |
| `sidereal_vs_tropical` | Side-by-side Western (Tropical) vs. Vedic (Lahiri Sidereal) Big Three and all 9 planets, flagging every sign shift from the ~24° ayanamsa. |
| `vimshottari_dasha` | Complete 120-year Vimshottari Mahadasha and Antardasha timeline with exact start/end dates and birth balance. |
| `jaimini_karakas` | Jaimini Atmakaraka (highest-degree soul planet) and Darakaraka (lowest-degree spouse indicator) with D1 and D9 Navamsa placements. |
| `nakshatra_lookup` | Janma Nakshatra (birth star), Pada (1–4), ruler, deity, Gana, Yoni, Nadi, plus planetary Nakshatras. |

---

## Architecture

- `src/server.mjs`: Full MCP JSON-RPC 2.0 protocol handler (`initialize`, `ping`, `tools/list`, `tools/call`) over `stdio`.
- `src/tools.mjs`: Tool JSON Schemas, birth date/time/UTC validation, public calculation API client (`https://www.myjataka.com/api/tools/calc`), and response formatting.
- `bin/myjataka-mcp.mjs`: CLI entrypoint.
- `Dockerfile`: Minimal `node:22-alpine` container image.

---

## Quick Start

### Run with Node.js (Claude Desktop / Cursor / Windsurf)

```json
{
  "mcpServers": {
    "myjataka": {
      "command": "node",
      "args": ["/path/to/myjataka-mcp/bin/myjataka-mcp.mjs"]
    }
  }
}
```

### Run with Docker

```bash
docker build -t myjataka-mcp .
docker run -i --rm myjataka-mcp
```

### Run Tests

```bash
npm test
```

---

## Links & Disclaimer

- **Website:** https://www.myjataka.com
- **Calculation Method:** https://www.myjataka.com/method
- **Disclaimer:** Vedic astrology outputs are educational and for entertainment only. They are not medical, legal, or financial advice.
