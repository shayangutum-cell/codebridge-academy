from django.contrib import admin

from .models import AccountActivationToken, AdmissionApplication


@admin.register(AdmissionApplication)
class AdmissionApplicationAdmin(admin.ModelAdmin):
    list_display = (
        'reference_number',
        'full_name',
        'email',
        'course',
        'status',
        'is_registration_eligible',
        'student',
        'reviewed_by',
        'created_at',
    )
    list_filter = ('status', 'is_registration_eligible', 'course', 'education_level', 'city')
    search_fields = ('reference_number', 'full_name', 'email', 'phone')
    readonly_fields = ('reference_number', 'created_at', 'updated_at', 'approved_at', 'approval_email_sent_at', 'reviewed_at')


@admin.register(AccountActivationToken)
class AccountActivationTokenAdmin(admin.ModelAdmin):
    list_display = ('application', 'expires_at', 'used_at', 'created_at')
    list_filter = ('used_at',)
    search_fields = ('application__reference_number', 'application__email', 'application__full_name')
    readonly_fields = ('token_hash', 'created_at', 'used_at')
