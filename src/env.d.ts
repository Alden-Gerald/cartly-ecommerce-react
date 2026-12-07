/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the DummyJSON-compatible API. Defaults to https://dummyjson.com. */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
