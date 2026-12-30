import { useParams } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import AccountActivationForm from '../../components/auth/AccountActivationForm'

export default function ActivateAccount() {
  const { token = '' } = useParams()

  return (
    <AuthLayout
      variant="register"
      mobileTitle="Complete Registration"
      mobileSubtitle="Set your password to activate your CodeBridge Academy student account."
    >
      <AccountActivationForm token={token} />
    </AuthLayout>
  )
}
