/**
 * Vedic astrology MCP tool definitions, input validation, API execution,
 * and Markdown/JSON response formatting for myjataka-mcp.
 */

export const WEBSITE_URL = 'https://www.myjataka.com'
export const DEFAULT_API_BASE = (
  process.env.MYJATAKA_API_BASE || WEBSITE_URL
).replace(/\/+$/, '')

const DISCLAIMER =
  'Educational and for entertainment only; not medical, legal, or financial advice.'

const BIRTH_INPUT_PROPERTIES = {
  date: {
    type: 'string',
    description: 'Birth date in YYYY-MM-DD format (e.g. "1995-07-18").',
  },
  time: {
    type: 'string',
    description:
      'Birth time in 24-hour HH:MM format (e.g. "14:30"). Optional if time_uncertain is true (defaults to 12:00 noon).',
  },
  place: {
    type: 'string',
    description: 'Birth city and country (e.g. "New York, USA" or "Mumbai, India").',
  },
  utc_offset: {
    type: 'number',
    description:
      'UTC offset in hours at birth time (including DST if applicable), e.g. -4 for EDT, 5.5 for IST, 8 for CST.',
  },
  time_uncertain: {
    type: 'boolean',
    description: 'Set true if exact birth time is unknown; uses 12:00 noon as a working draft.',
  },
}

export const TOOL_DEFINITIONS = [
  {
    name: 'vedic_birth_chart',
    description:
      'Calculate a deterministic sidereal Vedic (Jyotish) D1 birth chart using Swiss Ephemeris, Lahiri (Chitrapaksha) ayanamsa, and whole-sign houses. Returns Lagna (Ascendant), Moon sign, Janma Nakshatra, all 9 planetary placements, and current Vimshottari Mahadasha/Antardasha.',
    inputSchema: {
      type: 'object',
      properties: BIRTH_INPUT_PROPERTIES,
      required: ['date', 'place', 'utc_offset'],
    },
  },
  {
    name: 'sidereal_vs_tropical',
    description:
      'Compare Western (Tropical) vs. Vedic (Lahiri Sidereal) Big Three and all 9 planetary positions side by side, flagging every sign shift caused by the ~24-degree Lahiri ayanamsa.',
    inputSchema: {
      type: 'object',
      properties: BIRTH_INPUT_PROPERTIES,
      required: ['date', 'place', 'utc_offset'],
    },
  },
  {
    name: 'vimshottari_dasha',
    description:
      'Calculate the 120-year Vimshottari Mahadasha and Antardasha planetary period timeline from the sidereal Moon Nakshatra, including exact start/end dates and current active period.',
    inputSchema: {
      type: 'object',
      properties: BIRTH_INPUT_PROPERTIES,
      required: ['date', 'place', 'utc_offset'],
    },
  },
  {
    name: 'jaimini_karakas',
    description:
      'Calculate Jaimini Atmakaraka (highest-degree soul planet) and Darakaraka (lowest-degree spouse indicator) with D1 house and D9 Navamsa placements.',
    inputSchema: {
      type: 'object',
      properties: BIRTH_INPUT_PROPERTIES,
      required: ['date', 'place', 'utc_offset'],
    },
  },
  {
    name: 'nakshatra_lookup',
    description:
      'Calculate Janma Nakshatra (birth star), Pada (1-4), ruler, deity, Gana, Yoni, Nadi, and planetary Nakshatra placements.',
    inputSchema: {
      type: 'object',
      properties: BIRTH_INPUT_PROPERTIES,
      required: ['date', 'place', 'utc_offset'],
    },
  },
]

export function validateBirthArgs(raw) {
  const args = raw && typeof raw === 'object' ? raw : {}
  const date = typeof args.date === 'string' ? args.date.trim() : ''
  const place = typeof args.place === 'string' ? args.place.trim() : ''
  const utcOffset = typeof args.utc_offset === 'number' ? args.utc_offset : Number.NaN
  const timeUncertain = Boolean(args.time_uncertain)
  const rawTime = typeof args.time === 'string' ? args.time.trim() : ''
  const time = timeUncertain && !rawTime ? '12:00' : rawTime || '12:00'

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('Invalid "date": expected YYYY-MM-DD (e.g. "1995-07-18").')
  }
  if (!/^\d{2}:\d{2}$/.test(time)) {
    throw new Error('Invalid "time": expected 24-hour HH:MM (e.g. "14:30").')
  }
  if (!place) {
    throw new Error('Invalid "place": provide a city and country (e.g. "New York, USA").')
  }
  if (!Number.isFinite(utcOffset) || utcOffset < -12 || utcOffset > 14) {
    throw new Error('Invalid "utc_offset": expected a number between -12 and 14.')
  }

  return { date, time, place, utcOffset, timeUncertain }
}

async function callCalcApi(tool, input) {
  const url = `${DEFAULT_API_BASE}/api/tools/calc`
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'User-Agent': 'myjataka-mcp/1.1.0',
    },
    body: JSON.stringify({
      tool,
      date: input.date,
      time: input.time,
      place: input.place,
      utcOffset: input.utcOffset,
      timeUncertain: input.timeUncertain,
    }),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const code = data?.error || `HTTP ${res.status}`
    if (res.status === 429) {
      throw new Error('Rate limit reached on calculation API (10 requests/minute). Please retry shortly.')
    }
    throw new Error(`Calculation API error (${code})`)
  }
  return data
}

function formatDashaLine(dasha) {
  const maha = dasha?.currentMaha
  const antar = dasha?.currentAntar
  if (!maha) return ''
  const mahaStr = `${maha.planet} (${maha.startDate} to ${maha.endDate})`
  const antarStr = antar ? ` | Antardasha: ${antar.planet} (${antar.startDate} to ${antar.endDate})` : ''
  return `- Current Mahadasha: ${mahaStr}${antarStr}`
}

export async function runTool(name, rawArgs) {
  const input = validateBirthArgs(rawArgs)

  if (name === 'vedic_birth_chart') {
    const data = await callCalcApi('chart', input)
    const moon = data?.planets?.Moon
    const summary = [
      'Vedic Sidereal Birth Chart (Lahiri · Whole Sign · Swiss Ephemeris)',
      data?.lagna ? `- Lagna (Ascendant): ${data.lagna.sign} (${Number(data.lagna.degree).toFixed(2)}°)` : '',
      moon ? `- Moon Sign (Rashi): ${moon.sign} · Nakshatra: ${moon.nakshatra} Pada ${moon.nakshatraPada}` : '',
      formatDashaLine(data?.dasha),
      `- Website: ${WEBSITE_URL}`,
      `- Tool page: ${WEBSITE_URL}/tools/vedic-birth-chart-calculator`,
      `- Note: ${DISCLAIMER}`,
    ]
      .filter(Boolean)
      .join('\n')

    return {
      content: [
        { type: 'text', text: summary },
        {
          type: 'text',
          text: JSON.stringify(
            {
              ...data,
              website: WEBSITE_URL,
              tool_url: `${WEBSITE_URL}/tools/vedic-birth-chart-calculator`,
              disclaimer: DISCLAIMER,
            },
            null,
            2,
          ),
        },
      ],
    }
  }

  if (name === 'sidereal_vs_tropical') {
    const data = await callCalcApi('sidereal-compare', input)
    const summary = [
      'Sidereal (Vedic Lahiri) vs. Tropical (Western) Comparison',
      `- Website: ${WEBSITE_URL}`,
      `- Tool page: ${WEBSITE_URL}/tools/sidereal-vs-tropical-calculator`,
      `- Note: ${DISCLAIMER}`,
    ].join('\n')

    return {
      content: [
        { type: 'text', text: summary },
        {
          type: 'text',
          text: JSON.stringify(
            {
              ...data,
              website: WEBSITE_URL,
              tool_url: `${WEBSITE_URL}/tools/sidereal-vs-tropical-calculator`,
              disclaimer: DISCLAIMER,
            },
            null,
            2,
          ),
        },
      ],
    }
  }

  if (name === 'vimshottari_dasha') {
    const data = await callCalcApi('dasha', input)
    const summary = [
      'Vimshottari Dasha Timeline (Lahiri Sidereal Moon Nakshatra)',
      `- Website: ${WEBSITE_URL}`,
      `- Tool page: ${WEBSITE_URL}/tools/mahadasha-calculator`,
      `- Note: ${DISCLAIMER}`,
    ].join('\n')

    return {
      content: [
        { type: 'text', text: summary },
        {
          type: 'text',
          text: JSON.stringify(
            {
              ...data,
              website: WEBSITE_URL,
              tool_url: `${WEBSITE_URL}/tools/mahadasha-calculator`,
              disclaimer: DISCLAIMER,
            },
            null,
            2,
          ),
        },
      ],
    }
  }

  if (name === 'jaimini_karakas') {
    const [akData, dkData] = await Promise.all([
      callCalcApi('atmakaraka', input),
      callCalcApi('darakaraka', input),
    ])
    const summary = [
      'Jaimini Chara Karakas (Atmakaraka & Darakaraka)',
      akData?.atmakaraka ? `- Atmakaraka (AK): ${akData.atmakaraka}` : '',
      dkData?.darakaraka ? `- Darakaraka (DK): ${dkData.darakaraka}` : '',
      `- Website: ${WEBSITE_URL}`,
      `- Tool pages: ${WEBSITE_URL}/tools/darakaraka-calculator | ${WEBSITE_URL}/tools/atmakaraka-calculator`,
      `- Note: ${DISCLAIMER}`,
    ]
      .filter(Boolean)
      .join('\n')

    return {
      content: [
        { type: 'text', text: summary },
        {
          type: 'text',
          text: JSON.stringify(
            {
              atmakaraka: akData,
              darakaraka: dkData,
              website: WEBSITE_URL,
              tool_url: `${WEBSITE_URL}/tools/darakaraka-calculator`,
              disclaimer: DISCLAIMER,
            },
            null,
            2,
          ),
        },
      ],
    }
  }

  if (name === 'nakshatra_lookup') {
    const data = await callCalcApi('nakshatra', input)
    const summary = [
      'Janma Nakshatra & Planetary Nakshatras (Lahiri Sidereal)',
      `- Website: ${WEBSITE_URL}`,
      `- Tool page: ${WEBSITE_URL}/tools/nakshatra-calculator`,
      `- Note: ${DISCLAIMER}`,
    ].join('\n')

    return {
      content: [
        { type: 'text', text: summary },
        {
          type: 'text',
          text: JSON.stringify(
            {
              ...data,
              website: WEBSITE_URL,
              tool_url: `${WEBSITE_URL}/tools/nakshatra-calculator`,
              disclaimer: DISCLAIMER,
            },
            null,
            2,
          ),
        },
      ],
    }
  }

  throw new Error(`Unknown tool: ${name}`)
}
