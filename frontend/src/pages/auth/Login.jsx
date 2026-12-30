import AuthLayout from '../../components/auth/AuthLayout'
import LoginForm from '../../components/auth/LoginForm'

export default function Login() {
  return (
    <AuthLayout
      variant="login"
      mobileTitle="Welcome Back!"
      mobileSubtitle="Sign in to continue your learning journey with us."
    >
      <LoginForm />
    </AuthLayout>
  )
}
