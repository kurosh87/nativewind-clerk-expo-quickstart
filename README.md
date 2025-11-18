# Nativewind Clerk Expo Quickstart

A production-ready Expo Router starter that blends **Nativewind UI**, **Clerk authentication**, **Supabase storage**, and an optional **OpenAI-powered chat tab**. The goal is to let any team clone this repo, drop in their keys, and start shipping cross-platform mobile product experiments in minutes. The entire project is open source and free to use.

## Highlights
- **Nativewind UI foundations** – theme-aware components, typography, forms, list patterns, headers, badges, and toggles you can remix quickly.
- **Clerk MFA flows** – email + OTP onboarding, forgot password, consent capture, and session-aware routing already wired up.
- **Expo Router navigation** – tabbed home/discover/capture/chat experience with large-title headers and dedicated profile + settings stacks.
- **Supabase utilities** – simple helpers to upload, list, and delete files in storage using React Native friendly polyfills.
- **AI chat tab** – powered by the `ai` SDK with streaming OpenAI GPT-5.1 responses via an in-app API route so it works in Expo Go or dev clients.
- **Ready-to-style theme** – color tokens, Tailwind + Nativewind config, and cross-platform typography utilities for rapid customization.

## Quick start
1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Copy the example environment file** (create `apps/mobile/.env`).
3. **Fill in the variables** (see below).
4. **Run the Expo dev server**
   ```bash
   cd apps/mobile
   npx expo start --clear
   ```
5. Launch on iOS Simulator, Android emulator, or Expo Go to see the full experience.

## Environment variables (`apps/mobile/.env`)
| Name | Description |
| --- | --- |
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | Publishable key from your Clerk instance. |
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL. |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key. |
| `EXPO_PUBLIC_SUPABASE_KEY` | Optional service key if you need admin features during prototyping. |
| `EXPO_PUBLIC_API_BASE_URL` | Base URL for REST calls when not hitting the local in-app API (e.g. `https://api.yourapp.com`). |
| `EXPO_PUBLIC_OPENAI_API_KEY` | OpenAI API key for the chat tab. |
| `EXPO_PUBLIC_OPENAI_MODEL` | Optional model override (defaults to `gpt-5.1`). |
| `OPENAI_PROJECT` | Optional OpenAI organization/project ID if your account requires it. |

> **Tip:** In dev, `generateAPIUrl()` automatically points to the Expo dev server origin so `app/api/*` routes work without tunneling.

## Scripts
| Command | Description |
| --- | --- |
| `npm run start` | Start Expo dev server (prompts for platform). |
| `npm run ios` / `npm run android` | Launch Expo dev client directly on the chosen platform. |
| `npm run web` | Start Expo for web. |
| `npm run lint` | Run ESLint + Prettier in check mode. |
| `npm run format` | Auto-fix ESLint and format with Prettier. |

## Project structure (excerpt)
```
apps/mobile
├── app
│   ├── (tabs)
│   │   ├── _layout.tsx     # Tab bar + icon animations
│   │   ├── chat.tsx        # AI chat UI using ai-sdk/react
│   │   ├── capture.tsx
│   │   ├── discover.tsx
│   │   └── home.tsx
│   ├── api/chat+api.ts     # Streaming OpenAI endpoint
│   ├── auth/...            # Clerk flows
│   ├── profile/...         # Profile + settings stacks
│   └── welcome-consent.tsx
├── components/nativewindui # Shared UI primitives
├── lib
│   ├── api                 # REST client helpers
│   ├── supabase            # Storage + client init
│   └── useColorScheme.tsx
├── utils/index.ts          # Dev-aware API URL helper
└── polyfills.js            # TextEncoder/Decoder + structuredClone
```

## Customizing
- **Design system** – tweak colors in `apps/mobile/theme/colors.ts` and extend Tailwind tokens in `tailwind.config.js` / `nativewind-env.d.ts`.
- **Authentication** – update Clerk instance settings or swap UI copy inside `apps/mobile/app/auth/*`.
- **API & storage** – point `EXPO_PUBLIC_API_BASE_URL` to your backend and adjust Supabase bucket names in `lib/supabase/storage.ts`.
- **AI models** – change the model in `app/api/chat+api.ts` or use a different `ai` SDK provider.

## Contributing & reuse
This starter is intentionally MIT licensed. Fork it, copy-and-paste sections into your own monorepo, or raise a PR if you spot an improvement. Please:
1. Open an issue describing the bug/feature.
2. Create a feature branch (`git checkout -b feature/some-idea`).
3. Run `npm run lint` before submitting a pull request.

## License
This project is open source under the [MIT License](./LICENSE). You are free to use it in commercial or hobby projects with attribution.
