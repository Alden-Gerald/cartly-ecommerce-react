export interface User {
  id: number | string
  firstName: string
  lastName: string
  username: string
  email: string
  image?: string
  phone?: string
  /** `local` = created via the Create Profile page, `demo` = DummyJSON account. */
  source: 'local' | 'demo'
}

/** Locally registered account. Password is kept only in this browser (demo purposes). */
export interface LocalAccount extends User {
  password: string
}
