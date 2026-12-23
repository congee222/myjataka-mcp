import assert from 'node:assert/strict'
import { handleRpcMessage } from '../src/server.mjs'
import { validateBirthArgs } from '../src/tools.mjs'

async function main() {
  const initResp = await handleRpcMessage({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {},
  })
  assert.equal(initResp.result.serverInfo.name, 'myjataka-mcp')

  const listResp = await handleRpcMessage({
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/list',
  })
  const names = listResp.result.tools.map(t => t.name)
  assert.deepEqual(names, [
    'vedic_birth_chart',
    'sidereal_vs_tropical',
    'vimshottari_dasha',
    'jaimini_karakas',
    'nakshatra_lookup',
  ])

  const parsed = validateBirthArgs({
    date: '1995-07-18',
    time: '14:30',
    place: 'New York, USA',
    utc_offset: -4,
  })
  assert.equal(parsed.date, '1995-07-18')
  assert.equal(parsed.utcOffset, -4)

  assert.throws(() => validateBirthArgs({ date: 'bad', place: 'NYC', utc_offset: -4 }))

  console.log('myjataka-mcp unit tests PASSED (5 tools registered)')
}

main()
