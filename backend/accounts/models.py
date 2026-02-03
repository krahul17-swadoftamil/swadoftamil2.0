import uuid
from django.conf import settings
from django.db import models
from django.db.models import F
from django.utils import timezone
from django.core.exceptions import ValidationError
from django.contrib.auth.models import AbstractUser


# ======================================================
# CUSTOM USER MODEL
# ======================================================
class User(AbstractUser):
    theme = models.CharField(
        max_length=10,
        choices=[("light", "Light"), ("dark", "Dark")],
        default="light"
    )


# ======================================================
# CUSTOMER (SINGLE IDENTITY + ANALYTICS ROOT)
# ======================================================
class Customer(models.Model):
    """
    ONE customer = ONE identity.
    Phone / Google are login methods, not identities.
    All analytics anchor here.
    """

    id = models.BigAutoField(primary_key=True)
    uuid = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)

    # Public readable code (CUST0001)
    code = models.CharField(
        max_length=16,
        unique=True,
        editable=False,
        null=True,
        blank=True,
        db_index=True,
    )

    # ---------------- PRIMARY IDENTIFIERS ----------------
    phone = models.CharField(
        max_length=15,
        unique=True,
        null=True,
        blank=True,
        db_index=True,
        help_text="Primary identifier for OTP login",
    )

    email = models.EmailField(
        unique=True,
        null=True,
        blank=True,
        db_index=True,
        help_text="Used for Google login & communication",
    )

    name = models.CharField(max_length=120, blank=True)

    # ---------------- AUTH METHODS ----------------
    google_id = models.CharField(
        max_length=64,
        unique=True,
        null=True,
        blank=True,
        help_text="Google OAuth `sub` identifier",
    )

    auth_methods = models.JSONField(
        default=list,
        blank=True,
        help_text="Enabled login methods: ['phone', 'google']",
    )

    # Optional Django user (sessions / admin / JWT)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="customer_profile",
    )

    # ---------------- ANALYTICS CORE ----------------
    first_seen_at = models.DateTimeField(auto_now_add=True)
    first_order_at = models.DateTimeField(null=True, blank=True)
    last_order_at = models.DateTimeField(null=True, blank=True)

    total_orders = models.PositiveIntegerField(default=0)
    total_spend = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
    )

    preferences = models.JSONField(
        default=dict,
        blank=True,
        help_text="Food preferences, dietary flags, notes",
    )

    # ---------------- STATUS ----------------
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["phone"]),
            models.Index(fields=["email"]),
            models.Index(fields=["created_at"]),
        ]

    def __str__(self):
        return self.name or self.phone or self.email or str(self.uuid)

    # ---------------- BUSINESS EVENTS ----------------
    def record_order(self, amount):
        """
        Atomic update when an order is placed.
        Safe under concurrency.
        """
        now = timezone.now()

        updates = {
            "last_order_at": now,
            "total_orders": F("total_orders") + 1,
            "total_spend": F("total_spend") + amount,
        }

        if not self.first_order_at:
            updates["first_order_at"] = now

        Customer.objects.filter(pk=self.pk).update(**updates)

    def add_auth_method(self, method: str):
        """
        Safely attach a new auth method.
        """
        if method not in self.auth_methods:
            self.auth_methods.append(method)
            self.save(update_fields=["auth_methods"])

    def save(self, *args, **kwargs):
        from core.utils import generate_and_set_code

        if not self.code:
            generate_and_set_code(
                self,
                prefix="CUST",
                field="code",
                width=4,
            )

        super().save(*args, **kwargs)


# ======================================================
# OTP (TEMPORARY AUTH RECORD)
# ======================================================
class OTP(models.Model):
    """
    Short-lived OTP.
    Operational / security only.
    Never used for analytics.
    """

    phone = models.CharField(max_length=15, db_index=True)
    code = models.CharField(max_length=6)

    is_used = models.BooleanField(default=False)
    expires_at = models.DateTimeField()

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["phone", "is_used"]),
            models.Index(fields=["expires_at"]),
        ]

    def __str__(self):
        return f"OTP({self.phone})"

    def is_valid(self) -> bool:
        return not self.is_used and timezone.now() < self.expires_at

    def mark_used(self):
        self.is_used = True
        self.save(update_fields=["is_used"])


# ======================================================
# SMS SETTING (SINGLETON)
# ======================================================
class SMSSetting(models.Model):
    """
    Global OTP debug / testing switch.
    Exactly ONE row allowed.
    """

    allow_plaintext_otp = models.BooleanField(default=False)

    def save(self, *args, **kwargs):
        if not self.pk and SMSSetting.objects.exists():
            raise ValidationError("Only one SMSSetting instance allowed.")
        super().save(*args, **kwargs)

    def __str__(self):
        return f"SMSSetting(plaintext={self.allow_plaintext_otp})"


# ======================================================
# EMPLOYEE (INTERNAL STAFF ONLY)
# ======================================================
class Employee(models.Model):
    """
    Internal operations staff.
    NOT a customer.
    """

    id = models.BigAutoField(primary_key=True)
    uuid = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)

    code = models.CharField(
        max_length=16,
        unique=True,
        editable=False,
        null=True,
        blank=True,
        db_index=True,
    )

    name = models.CharField(max_length=120)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)

    role = models.CharField(
        max_length=20,
        choices=[
            ("admin", "Admin"),
            ("kitchen", "Kitchen"),
            ("delivery", "Delivery"),
        ],
    )

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="employee_profile",
    )

    is_active = models.BooleanField(default=True)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-joined_at"]

    def __str__(self):
        return f"{self.name} ({self.role})"

    def save(self, *args, **kwargs):
        from core.utils import generate_and_set_code

        if not self.code:
            generate_and_set_code(
                self,
                prefix="EMP",
                field="code",
                width=4,
            )

        super().save(*args, **kwargs)
