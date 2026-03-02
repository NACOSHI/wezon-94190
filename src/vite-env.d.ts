/// <reference types="vite/client" />

// Extend ServiceWorkerRegistration to include PushManager
interface ServiceWorkerRegistration {
  readonly pushManager: PushManager;
}
