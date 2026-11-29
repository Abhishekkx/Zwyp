import { Logo } from '@/components/ui/Logo'

const KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
  'VITE_CLOUDINARY_CLOUD_NAME',
  'VITE_CLOUDINARY_UPLOAD_PRESET',
]

export default function Setup() {
  return (
    <div className="min-h-dvh px-5 py-10">
      <div className="mx-auto max-w-[560px]">
        <Logo />
        <h1 className="mt-10 text-[32px] font-semibold">Connect Firebase to start</h1>
        <p className="mt-3 text-[15px] text-muted">
          Zwyp stores accounts, item data and chats in Firebase, and photos in Cloudinary. Copy{' '}
          <code className="rounded bg-iris-50 px-1.5 py-0.5 text-[13px]">.env.example</code> to{' '}
          <code className="rounded bg-iris-50 px-1.5 py-0.5 text-[13px]">.env.local</code>, add the Firebase web app config and Cloudinary cloud name and unsigned upload preset, then restart the dev server. Add the same values to Vercel Environment Variables for deployment.
        </p>
        <ul className="mt-6 flex flex-col gap-1.5 rounded-[20px] bg-surface p-4 font-mono text-[13px] ring-1 ring-line">
          {KEYS.map((key) => (
            <li key={key}>{key}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
