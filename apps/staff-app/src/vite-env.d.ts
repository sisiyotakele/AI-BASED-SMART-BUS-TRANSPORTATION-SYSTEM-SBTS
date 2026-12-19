/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_API_BASE_URL: string;
    readonly VITE_WS_URL: string;
    readonly VITE_APP_NAME?: string;
    readonly VITE_APP_SHORT_NAME?: string;
    readonly VITE_APP_TAGLINE?: string;
    readonly VITE_SUPPORT_EMAIL?: string;
    readonly VITE_PRIMARY_COLOR?: string;
    readonly VITE_ACCENT_COLOR?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}

// Asset type declarations
declare module '*.png' {
    const content: string;
    export default content;
}

declare module '*.jpg' {
    const content: string;
    export default content;
}

declare module '*.jpeg' {
    const content: string;
    export default content;
}

declare module '*.svg' {
    const content: string;
    export default content;
}

declare module '*.gif' {
    const content: string;
    export default content;
}

declare module '*.webp' {
    const content: string;
    export default content;
}
