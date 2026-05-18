import { registerSW } from "virtual:pwa-register";

export function setupPwa() {
  // Keeps the wall "event-ready": fast refresh when updates deploy.
  registerSW({
    immediate: true
  });
}

