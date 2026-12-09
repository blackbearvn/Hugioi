declare module 'virtual:hu-classic-scripts' {
  const scripts: readonly `/${string}.js`[];
  export default scripts;
}

interface Window {
  HU_API_BASE: string;
  HU_AUTH_MODE: 'direct';
  HU_LOADER?: { engineReady(state: { ready: boolean }): void };
  HU_AUTH?: { boot(options: { prepareGame: () => Promise<void> }): void };
  HU_GAME?: { READY: boolean };
  HU_UI?: { booted: boolean };
}

interface ImportMetaEnv {
  readonly MODE: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
