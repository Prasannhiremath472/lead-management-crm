/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_DEMO_PASSWORD?: string;
  readonly VITE_DEMO_STUDENT_PASSWORD?: string;
  readonly VITE_APP_NAME?: string;
  readonly VITE_INSTITUTE_NAME?: string;
  readonly VITE_COMPANY_WEBSITE?: string;
  readonly VITE_APP_MODE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
