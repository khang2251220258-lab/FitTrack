// Bridge file so Expo started at the monorepo root can find the mobile app entry.
// Re-export the default App from the mobile workspace using ESM syntax so the
// Metro bundler can statically analyze the export.
export { default } from './mobile/App';
