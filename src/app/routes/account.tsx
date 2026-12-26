import { Page } from '../../components/ui/Page'
import { Account } from '../../features/account/components/Account'
import { ImportNotes } from '../../features/notes/components/ImportNotes'
import { useSignOut } from '../session'

export default function AccountRoute() {
  const signOut = useSignOut()
  return (
    <Page title="Conta e dados" narrow>
      <div className="cols">
        <Account onSignedOut={signOut} />
        <ImportNotes />
      </div>
    </Page>
  )
}
