import type { ReactNode } from 'react'

interface StateMessageProps {
  title: string
  children: ReactNode
  action?: ReactNode
  role?: 'status' | 'alert'
}

/** Mensaje de vista vacía o con error: dice qué pasó y qué hacer. */
export function StateMessage({ title, children, action, role }: StateMessageProps) {
  return (
    <div role={role} className="sticker-flat mx-auto my-8 max-w-xl rounded-3xl bg-white p-6 text-center sm:p-8">
      <h2 className="text-2xl font-extrabold">{title}</h2>
      <p className="mt-2 text-lg text-ink-soft">{children}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  )
}
