const BASE_URL = import.meta.env.VITE_API_URL || '/api'

async function handleResponse(res) {
  if (!res.ok) {
    let detail = `Request failed with status ${res.status}`
    try {
      const body = await res.json()
      detail = body.detail || detail
    } catch {
      // response wasn't JSON; keep default message
    }
    throw new Error(detail)
  }
  return res.json()
}

export async function sendChatMessage(message, history = []) {
  const res = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history }),
  })
  return handleResponse(res)
}

export async function streamChatMessage(message, history = [], onToken, onDone, onError) {
  try {
    const res = await fetch(`${BASE_URL}/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history }),
    })
    if (!res.ok || !res.body) {
      throw new Error(`Stream request failed with status ${res.status}`)
    }
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let full = ''
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const text = decoder.decode(value, { stream: true })
      full += text
      onToken(text)
    }
    onDone(full)
  } catch (err) {
    onError(err)
  }
}

export async function fetchDocuments() {
  const res = await fetch(`${BASE_URL}/documents`)
  return handleResponse(res)
}

export async function fetchHealth() {
  const res = await fetch(`${BASE_URL}/health`)
  return handleResponse(res)
}

export async function fetchUsageStats() {
  const res = await fetch(`${BASE_URL}/usage`)
  return handleResponse(res)
}

export async function semanticSearch(query, topK = 5) {
  const res = await fetch(`${BASE_URL}/search?q=${encodeURIComponent(query)}&top_k=${topK}`)
  return handleResponse(res)
}

export async function uploadDocument(file, adminKey) {
  const formData = new FormData()
  formData.append('file', file)
  const res = await fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminKey}` },
    body: formData,
  })
  return handleResponse(res)
}

export async function deleteDocument(docId, adminKey) {
  const res = await fetch(`${BASE_URL}/documents/${encodeURIComponent(docId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminKey}` },
  })
  return handleResponse(res)
}

export async function reindex(mode = 'reembed', adminKey) {
  const res = await fetch(`${BASE_URL}/reindex?mode=${mode}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminKey}` },
  })
  return handleResponse(res)
}
