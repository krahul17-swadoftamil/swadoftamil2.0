from django.contrib import admin
from django.utils.html import format_html

from .models import Customer, OTP, SMSSetting, Employee


# ======================================================
# CUSTOMER ADMIN
# ======================================================
@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    """
    Customer identity + lifecycle + analytics view.
    ONE customer = ONE identity.
    """

    list_display = (
        "code",
        "primary_identifier",
        "name",
        "auth_methods_display",
        "status_badge",
        "total_orders",
        "total_spend",
        "created_at",
    )

    list_filter = (
        "is_active",
        "auth_methods",
        "created_at",
    )

    search_fields = (
        "phone",
        "email",
        "name",
        "code",
    )

    ordering = ("-created_at",)

    readonly_fields = (
        "uuid",
        "code",
        "first_seen_at",
        "first_order_at",
        "last_order_at",
        "total_orders",
        "total_spend",
        "created_at",
        "updated_at",
    )

    fieldsets = (
        (
            "Identity",
            {
                "fields": (
                    "phone",
                    "email",
                    "name",
                    "is_active",
                )
            },
        ),
        (
            "Authentication",
            {
                "fields": (
                    "google_id",
                    "auth_methods",
                    "user",
                )
            },
        ),
        (
            "Analytics",
            {
                "fields": (
                    "total_orders",
                    "total_spend",
                    "first_seen_at",
                    "first_order_at",
                    "last_order_at",
                )
            },
        ),
        (
            "System",
            {
                "fields": (
                    "uuid",
                    "code",
                    "created_at",
                    "updated_at",
                )
            },
        ),
    )

    # ---------------- DISPLAY HELPERS ----------------
    @admin.display(description="Phone / Email")
    def primary_identifier(self, obj):
        return obj.phone or obj.email or "-"

    @admin.display(description="Auth")
    def auth_methods_display(self, obj):
        if not obj.auth_methods:
            return "-"
        return ", ".join(obj.auth_methods)

    @admin.display(description="Status")
    def status_badge(self, obj):
        if obj.is_active:
            return format_html(
                '<span style="color:#2e7d32;font-weight:600;">ACTIVE</span>'
            )
        return format_html(
            '<span style="color:#c62828;font-weight:600;">INACTIVE</span>'
        )

    # Temporarily disable admin logging to avoid foreign key issues
    def log_addition(self, request, object, message):
        pass

    def log_change(self, request, object, message):
        pass

    def log_deletion(self, request, object, message):
        pass


# ======================================================
# OTP ADMIN (AUDIT ONLY)
# ======================================================
@admin.register(OTP)
class OTPAdmin(admin.ModelAdmin):
    """
    OTPs are SECURITY-SENSITIVE.
    Strictly audit-only.
    """

    list_display = (
        "phone",
        "code",
        "is_used",
        "expires_at",
        "created_at",
    )

    list_filter = ("is_used",)
    search_fields = ("phone", "code")
    ordering = ("-created_at",)

    readonly_fields = (
        "phone",
        "code",
        "is_used",
        "expires_at",
        "created_at",
    )

    def has_add_permission(self, request):
        # OTPs must be system-generated only
        return False

    def has_change_permission(self, request, obj=None):
        # No editing allowed (even for superusers)
        return False

    def has_delete_permission(self, request, obj=None):
        # Allow cleanup ONLY for superusers
        return bool(request.user and request.user.is_superuser)

    # Temporarily disable admin logging to avoid foreign key issues
    def log_addition(self, request, object, message):
        pass

    def log_change(self, request, object, message):
        pass

    def log_deletion(self, request, object, message):
        pass


# ======================================================
# SMS SETTING ADMIN (SINGLETON)
# ======================================================
@admin.register(SMSSetting)
class SMSSettingAdmin(admin.ModelAdmin):
    """
    Global OTP debug / testing switch.
    Singleton model.
    """

    list_display = ("id", "allow_plaintext_otp")
    list_display_links = ("id",)
    list_editable = ("allow_plaintext_otp",)

    def has_add_permission(self, request):
        return not SMSSetting.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False

    # Temporarily disable admin logging to avoid foreign key issues
    def log_addition(self, request, object, message):
        pass

    def log_change(self, request, object, message):
        pass

    def log_deletion(self, request, object, message):
        pass


# ======================================================
# EMPLOYEE ADMIN
# ======================================================
@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    """
    Internal staff management.
    NOT customers.
    """

    list_display = (
        "code",
        "name",
        "role",
        "phone",
        "is_active",
        "joined_at",
    )

    list_filter = (
        "role",
        "is_active",
    )

    search_fields = (
        "name",
        "phone",
        "code",
        "user__username",
    )

    ordering = ("-joined_at",)

    readonly_fields = (
        "uuid",
        "code",
        "joined_at",
        "user",
    )

    fieldsets = (
        (
            "Employee",
            {
                "fields": (
                    "name",
                    "role",
                    "phone",
                    "email",
                    "is_active",
                    "user",
                )
            },
        ),
        (
            "System",
            {
                "fields": (
                    "uuid",
                    "code",
                    "joined_at",
                )
            },
        ),
    )

    # Temporarily disable admin logging to avoid foreign key issues
    def log_addition(self, request, object, message):
        pass

    def log_change(self, request, object, message):
        pass

    def log_deletion(self, request, object, message):
        pass
