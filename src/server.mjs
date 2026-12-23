/**
 * Self-contained Model Context Protocol (JSON-RPC 2.0 over stdio) server
 * implementation for myjataka-mcp.
 */

import { TOOL_DEFINITIONS, runTool } from './tools.mjs'

export const PROTOCOL_VERSION = '2025-03-26'
export const SERVER_INFO = {
  name: 'myjataka-mcp',
  version: '1.1.0',
}

export async function handleRpcMessage(msg) {
  if (!msg || typeof msg !== 'object' || typeof msg.method !== 'string') {
    return {
      jsonrpc: '2.0',
      id: msg?.id ?? null,
      error: { code: -32600, message: 'Invalid Request: missing method' },
    }
  }

  const { id, method, params } = msg

  if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
    return null
  }

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id: id ?? null,
      result: {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
        instructions:
          'Deterministic sidereal Vedic astrology (Jyotish) MCP server using Swiss Ephemeris, Lahiri ayanamsa, and whole-sign houses via myjataka.com. Educational and entertainment only.',
      },
    }
  }

  if (method === 'ping') {
    return { jsonrpc: '2.0', id: id ?? null, result: {} }
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id: id ?? null,
      result: { tools: TOOL_DEFINITIONS },
    }
  }

  if (method === 'tools/call') {
    const toolName = typeof params?.name === 'string' ? params.name : ''
    const toolArgs =
      params?.arguments && typeof params.arguments === 'object'
        ? params.arguments
        : {}

    if (!toolName) {
      return {
        jsonrpc: '2.0',
        id: id ?? null,
        error: { code: -32602, message: 'Invalid params: missing tool name' },
      }
    }

    try {
      const result = await runTool(toolName, toolArgs)
      return { jsonrpc: '2.0', id: id ?? null, result }
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id: id ?? null,
        result: {
          isError: true,
          content: [
            {
              type: 'text',
              text: err instanceof Error ? err.message : String(err),
            },
          ],
        },
      }
    }
  }

  return {
    jsonrpc: '2.0',
    id: id ?? null,
    error: { code: -32601, message: `Method not found: ${method}` },
  }
}

export function startStdioServer() {
  let buffer = ''

  async function processLine(line) {
    let parsed
    try {
      parsed = JSON.parse(line)
    } catch {
      const parseErr = {
        jsonrpc: '2.0',
        id: null,
        error: { code: -32700, message: 'Parse error: invalid JSON' },
      }
      process.stdout.write(`${JSON.stringify(parseErr)}\n`)
      return
    }

    const response = await handleRpcMessage(parsed)
    if (response !== null && parsed.id !== undefined) {
      process.stdout.write(`${JSON.stringify(response)}\n`)
    }
  }

  process.stdin.setEncoding('utf8')
  process.stdin.on('data', chunk => {
    buffer += chunk
    let idx
    while ((idx = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, idx).trim()
      buffer = buffer.slice(idx + 1)
      if (!line || line.startsWith('Content-Length:')) continue
      void processLine(line)
    }
  })

  process.stdin.on('end', () => {
    const rest = buffer.trim()
    if (rest) void processLine(rest)
  })
}
