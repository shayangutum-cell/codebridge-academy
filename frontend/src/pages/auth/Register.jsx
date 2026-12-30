import AuthLayout from '../../components/auth/AuthLayout'
import RegistrationForm from '../../components/auth/RegistrationForm'

export default function Register() {
  return (
    <AuthLayout
      variant="register"
      mobileTitle="Join Our Academy"
      mobileSubtitle="Build skills, achieve your goals and shape your future."
    >
      <RegistrationForm />
    </AuthLayout>
  )
}
