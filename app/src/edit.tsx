import { createContext, useContext } from 'react'

// Режим редактирования: включается только в личном кабинете.
// Каждый текст на сайте помечен путём в content.json — по клику его можно править прямо на странице.
export type EditApi = {
  on: boolean
  set: (path: string, value: any) => void
  del: (path: string) => void
  add: (path: string, value: any) => void
  move: (path: string, index: number, dir: number) => void
}

export const EditCtx = createContext<EditApi | null>(null)
export const useEdit = () => useContext(EditCtx)

export function Ed({
  p,
  children,
  as = 'span',
  cls,
  multiline,
  ph,
}: {
  p: string
  children?: any
  as?: any
  cls?: string
  multiline?: boolean
  ph?: string
}) {
  const ctx = useEdit()
  const Tag: any = as
  const className = [cls, ctx?.on ? 'ed' : '', multiline && ctx?.on ? 'ed-multi' : ''].filter(Boolean).join(' ')

  if (!ctx?.on) {
    // вне режима правки не добавляем лишних обёрток — вёрстка остаётся прежней
    if (as === 'span') return <>{children}</>
    return <Tag className={className || undefined}>{children}</Tag>
  }

  return (
    <Tag
      className={className}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      data-path={p}
      data-ph={ph}
      onClick={(e: any) => {
        e.preventDefault()
        e.stopPropagation()
      }}
      onKeyDown={(e: any) => {
        if (e.key === 'Enter' && !multiline) {
          e.preventDefault()
          e.currentTarget.blur()
        }
        if (e.key === 'Escape') e.currentTarget.blur()
      }}
      onBlur={(e: any) => {
        const v = (e.currentTarget.innerText || '').replace(/\u00a0/g, ' ').replace(/\s+$/, '')
        if (v !== String(children ?? '')) ctx.set(p, v)
      }}
    >
      {children}
    </Tag>
  )
}

// Маленькая кнопка-действие, видимая только в режиме редактирования.
export function EdBtn({ children, onClick, kind }: { children: any; onClick: () => void; kind?: string }) {
  const ctx = useEdit()
  if (!ctx?.on) return null
  return (
    <button
      type="button"
      className={`ed-btn${kind ? ' ' + kind : ''}`}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        onClick()
      }}
    >
      {children}
    </button>
  )
}
