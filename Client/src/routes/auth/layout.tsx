import { Outlet } from 'react-router'

export default function AuthLayout() {
  return (
    <div className="flex h-screen w-full overflow-hidden">
      <div className="hidden h-full w-1/2 shrink-0 p-3 lg:block">
        <img
          src="/auth.png"
          alt="Crowd at a live concert"
          className="h-full w-full rounded-2xl object-cover"
        />
      </div>

      <div className="no-scrollbar flex h-full w-full justify-center overflow-y-auto px-6 py-6 sm:px-12 lg:w-1/2 lg:justify-start lg:px-16">
        <div className="m-auto w-full max-w-md py-4">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
