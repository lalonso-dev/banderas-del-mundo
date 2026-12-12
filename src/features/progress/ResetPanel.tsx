import { useId, useRef, useState, type FormEvent } from 'react'
import { buttonClasses } from '../../components/buttons.ts'
import { progress } from '../../state/progress.ts'
import { isResetAnswerCorrect, makeResetProblem, type ResetProblem } from './logic.ts'

type Phase = 'closed' | 'asking' | 'done'

/** Borrar el progreso es irreversible: pide una cuenta que un niño pequeño no resuelve a la primera. */
export function ResetPanel() {
  const [phase, setPhase] = useState<Phase>('closed')
  const [problem, setProblem] = useState<ResetProblem | null>(null)
  const [answer, setAnswer] = useState('')
  const [wrong, setWrong] = useState(false)
  const openButton = useRef<HTMLButtonElement>(null)
  const inputId = useId()

  function open() {
    setProblem(makeResetProblem())
    setAnswer('')
    setWrong(false)
    setPhase('asking')
  }

  // El formulario desaparece: el foco vuelve al botón de abrir, que reaparece en el siguiente cuadro.
  function restoreFocus() {
    requestAnimationFrame(() => openButton.current?.focus())
  }

  function close() {
    setPhase('closed')
    restoreFocus()
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!problem) return
    if (isResetAnswerCorrect(problem, answer)) {
      progress.reset()
      setPhase('done')
      restoreFocus()
    } else {
      setWrong(true)
    }
  }

  return (
    <section aria-labelledby="reiniciar" className="sticker-flat rounded-3xl bg-white p-5 sm:p-6">
      <h2 id="reiniciar" className="text-2xl font-black">
        Para adultos
      </h2>
      <div aria-live="polite">
        {phase === 'done' && <p className="mt-3 text-lg font-bold">Listo, el progreso se borró. Se puede empezar de nuevo.</p>}
      </div>

      {phase !== 'asking' && (
        <>
          <p className="mt-2 text-lg text-ink-soft">
            Borra las estrellas y los sellos guardados en este dispositivo. No se puede deshacer.
          </p>
          <button ref={openButton} type="button" onClick={open} className={buttonClasses('secondary', 'mt-4')}>
            Borrar mi progreso
          </button>
        </>
      )}

      {phase === 'asking' && problem && (
        <form onSubmit={submit} className="mt-3 grid gap-4">
          <p className="text-lg">
            Esto borra todas las estrellas y todos los sellos. Un adulto debe resolver esta cuenta para confirmar.
          </p>
          <div>
            <label htmlFor={inputId} className="text-2xl font-black">
              ¿Cuánto es {problem.a} {problem.op === '+' ? '+' : '−'} {problem.b}?
            </label>
            <input
              id={inputId}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value)
                setWrong(false)
              }}
              aria-invalid={wrong}
              aria-describedby={wrong ? `${inputId}-error` : undefined}
              className="sticker-flat mt-2 block min-h-14 w-full max-w-48 rounded-2xl bg-paper px-4 text-2xl font-black"
            />
            {wrong && (
              <p id={`${inputId}-error`} role="alert" className="mt-2 text-lg font-bold">
                Esa cuenta no da. Revísala y vuelve a intentar.
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={buttonClasses('primary')}>
              Borrar todo
            </button>
            <button type="button" onClick={close} className={buttonClasses('secondary')}>
              Cancelar
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
