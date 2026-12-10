import { Link } from 'react-router-dom'
import { StateMessage } from '../../components/StateMessage.tsx'
import { buttonClasses } from '../../components/buttons.ts'
import { useDocumentTitle } from '../../lib/useDocumentTitle.ts'

export default function NotFoundPage() {
  useDocumentTitle('Página no encontrada')
  return (
    <StateMessage
      role="alert"
      title="No encontré esta página"
      action={
        <Link to="/" className={buttonClasses('primary')}>
          Ver todas las banderas
        </Link>
      }
    >
      Puede que el enlace esté mal escrito.
    </StateMessage>
  )
}
