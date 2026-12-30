from rest_framework.permissions import BasePermission


class IsAuthenticatedStudent(BasePermission):
    """Allows access strictly to active, email-verified STUDENT accounts."""

    message = 'Student authentication with a verified email is required.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.is_email_verified
            and user.is_student
        )


class IsAuthenticatedAdmin(BasePermission):
    """Allows access strictly to active ADMIN accounts with staff privileges."""

    message = 'Administrator authorization is required.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.is_admin_user
        )
