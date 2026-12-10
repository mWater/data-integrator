// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import { createServer, Server } from "node:http"
import { AddressInfo } from "node:net"
import { generateText } from "ai"
import { AiConfig, buildModel } from "../src/aiSettings.js"

/** How long the stand-in model takes to answer the next request. */
let delayMs = 0

/** Chat requests the stand-in model has received. */
let requests = 0

let server: Server
let config: AiConfig

/** A chat completion as an OpenAI-compatible server returns it without streaming. */
const COMPLETION = {
  id: "c1",
  object: "chat.completion",
  created: 0,
  model: "slow",
  choices: [{ index: 0, message: { role: "assistant", content: "OK" }, finish_reason: "stop" }],
  usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 }
}

before(async () => {
  // Like a self-hosted server asked for a whole response: nothing is sent,
  // headers included, until the answer is complete
  server = createServer((req, res) => {
    requests++
    req.resume()
    const timer = setTimeout(() => {
      res.writeHead(200, { "content-type": "application/json" })
      res.end(JSON.stringify(COMPLETION))
    }, delayMs)
    res.on("close", () => clearTimeout(timer))
  })
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve))
  config = {
    provider: "custom",
    model: "slow",
    baseUrl: `http://127.0.0.1:${(server.address() as AddressInfo).port}/v1`,
    apiKey: null
  }
})

after(() => {
  server.closeAllConnections()
  server.close()
})

test("a model that answers inside the limit is waited for", async () => {
  delayMs = 2500
  requests = 0
  const model = buildModel(config, { effort: null, responseTimeoutMin: 1 })
  const result = await generateText({ model, prompt: "Reply with the word OK." })
  assert.equal(result.text, "OK")
  assert.equal(requests, 1)
})

test("a model that outlasts the limit is reported once, with the setting to raise", async () => {
  delayMs = 8000
  requests = 0
  // 1.2 seconds; the environment variable takes whole minutes, the function any number
  const model = buildModel(config, { effort: null, responseTimeoutMin: 0.02 })
  await assert.rejects(generateText({ model, prompt: "Reply with the word OK." }), (err: Error) => {
    assert.equal(err.name, "TimeoutError")
    assert.match(err.message, /did not answer within 0\.02 minutes/)
    assert.match(err.message, /AGENT_RESPONSE_TIMEOUT_MIN/)
    return true
  })
  // Not retried: the same question again would only queue behind the first
  assert.equal(requests, 1)
})
