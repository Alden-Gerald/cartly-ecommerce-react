import type { User } from '@/types/user'
import { request } from './client'

interface DummyAuthResponse {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  image: string
  accessToken: string
}

/** Logs in with a DummyJSON account (e.g. the demo user `emilys`). */
export async function loginWithDummyJson(username: string, password: string): Promise<User> {
  const res = await request<DummyAuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password, expiresInMins: 60 }),
  })
  return {
    id: res.id,
    username: res.username,
    email: res.email,
    firstName: res.firstName,
    lastName: res.lastName,
    image: res.image,
    source: 'demo',
  }
}

/**
 * Sends the new profile to DummyJSON's simulated "add user" endpoint.
 * The API echoes the user back with an id but does not persist it.
 */
export const registerWithDummyJson = (user: Pick<User, 'firstName' | 'lastName' | 'username' | 'email'>) =>
  request<{ id: number }>('/users/add', { method: 'POST', body: JSON.stringify(user) })

export const DEMO_CREDENTIALS = { username: 'emilys', password: 'emilyspass' } as const
