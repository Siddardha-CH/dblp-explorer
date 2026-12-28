import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, get } from './api'

const answer = (status: number, body: string) => vi.stubGlobal('fetch', vi.fn(async () => new Response(body, { status })))

describe('get', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('keeps the status and the message of a missing record', async () => {
    answer(404, '{"detail":"Venue not found"}')
    const error = await get('/api/venues/1').catch((e: Error) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 404, message: 'Venue not found' })
  })

  it('keeps the status of an answer that is not JSON', async () => {
    answer(500, 'Internal Server Error')
    await expect(get('/api/venues/2')).rejects.toMatchObject({ status: 500, message: 'Request failed (500). Please try again.' })
  })

  it('has no status when the backend is not running', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch') }))
    const error = await get('/api/venues/3').catch((e: Error) => e)
    expect(error).not.toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ message: 'Failed to fetch' })
  })
})
