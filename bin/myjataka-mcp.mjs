#!/usr/bin/env node
/**
 * myjataka-mcp: Zero-dependency stdio-to-HTTP bridge for the hosted
 * myjataka.com Vedic Astrology Remote MCP Server.
 *
 * Endpoint: https://www.myjataka.com/api/mcp (override via MYJATAKA_MCP_URL)
 */

const ENDPOINT = (
  process.env.MYJATAKA_MCP_URL || 'https://www.myjataka.com/api/mcp'
).trim()

let buffer = ''

async function forwardMessage(rawJson) {
  let reqObj
  try {
    reqObj = JSON.parse(rawJson)
  } catch {
    return
  }

  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(reqObj),
    })

    if (res.status === 202 || res.status === 204) {
      return
    }

    const text = await res.text()
    if (!text.trim()) return

    // Emit newline-delimited JSON-RPC response on stdout
    process.stdout.write(`${text.trim()}\n`)
  } catch (err) {
    if (reqObj && reqObj.id !== undefined) {
      const errorResp = {
        jsonrpc: '2.0',
        id: reqObj.id,
        error: {
          code: -32000,
          message: `Upstream MCP request failed: ${err instanceof Error ? err.message : String(err)}`,
        },
      }
      process.stdout.write(`${JSON.stringify(errorResp)}\n`)
    }
  }
}

process.stdin.setEncoding('utf8')
process.stdin.on('data', chunk => {
  buffer += chunk
  let newlineIdx
  while ((newlineIdx = buffer.indexOf('\n')) !== -1) {
    const line = buffer.slice(0, newlineIdx).trim()
    buffer = buffer.slice(newlineIdx + 1)
    if (!line || line.startsWith('Content-Length:')) continue
    void forwardMessage(line)
  }
})

process.stdin.on('end', () => {
  const rest = buffer.trim()
  if (rest) {
    void forwardMessage(rest)
  }
})
