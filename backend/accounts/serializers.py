from rest_framework import serializers
from django.conf import settings
from django.apps import apps
import os

from .models import Customer, User


# ======================================================
# ENV HELPERS
# ======================================================

DEV_TEST_OTP = "1234"


def is_dev_mode():
    return bool(settings.DEBUG or os.environ.get("ENV") == "development")


# ======================================================
# PHONE FIELD (REUSABLE, STRICT)
# ======================================================

class PhoneField(serializers.CharField):
    """
    Normalized phone field:
    - digits only
    - length 10–15
    """

    def to_internal_value(self, data):
        value = super().to_internal_value(data).strip()

        if not value.isdigit():
            raise serializers.ValidationError(
                "Phone number must contain digits only."
            )

        if not (10 <= len(value) <= 15):
            raise serializers.ValidationError(
                "Enter a valid phone number."
            )

        return value


# ======================================================
# SEND OTP
# ======================================================

class SendOTPSerializer(serializers.Serializer):
    """
    Request OTP.

    ✔ Phone-only
    ✔ No user enumeration
    ✔ Same response for new & existing users
    """

    phone = PhoneField()

    def validate(self, attrs):
        # Future hooks:
        # - rate limiting
        # - blocklist
        # - country validation
        return attrs


# ======================================================
# VERIFY OTP
# ======================================================

class VerifyOTPSerializer(serializers.Serializer):
    """
    Verify OTP and authenticate customer.
    """

    phone = PhoneField()
    code = serializers.CharField(max_length=6, trim_whitespace=True)

    def validate_code(self, value):
        value = value.strip()

        if not value.isdigit():
            raise serializers.ValidationError("OTP must be numeric.")

        # DEV shortcut
        if is_dev_mode() and value == DEV_TEST_OTP:
            return value

        if len(value) != 6:
            raise serializers.ValidationError(
                "OTP must be exactly 6 digits."
            )

        return value

    def validate(self, attrs):
        # Future hooks:
        # - OTP retry limits
        # - IP/device fingerprint
        # - replay protection
        return attrs


# ======================================================
# CUSTOMER SERIALIZER (READ-ONLY)
# ======================================================

class CustomerSerializer(serializers.ModelSerializer):
    """
    Customer identity payload.

    Used by:
    - /auth/verify-otp/
    - /auth/me/
    - order responses
    """

    is_first_time_customer = serializers.SerializerMethodField()
    has_address = serializers.SerializerMethodField()
    default_address = serializers.SerializerMethodField()

    class Meta:
        model = Customer
        fields = (
            "id",
            "uuid",
            "code",
            "phone",
            "name",
            "email",
            "has_address",
            "default_address",
            "is_active",
            "total_orders",
            "first_order_at",
            "last_order_at",
            "preferences",
            "is_first_time_customer",
            "created_at",
        )
        read_only_fields = fields

    def get_is_first_time_customer(self, obj):
        return obj.total_orders == 0

    def _address_queryset(self, obj):
        Address = apps.get_model("orders", "Address")
        return Address.objects.filter(customer=obj)

    def get_has_address(self, obj):
        return self._address_queryset(obj).exists()

    def get_default_address(self, obj):
        qs = self._address_queryset(obj)
        address = qs.filter(is_default=True).first() or qs.order_by("-created_at").first()
        if not address:
            return None
        return {
            "id": address.id,
            "line1": address.line1,
            "city": address.city,
            "pincode": address.pincode,
            "is_default": address.is_default,
        }


# ======================================================
# CUSTOMER UPDATE
# ======================================================

class CustomerUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating customer profile.
    Allows updating name, email, and preferences.
    """

    class Meta:
        model = Customer
        fields = ("name", "email", "preferences")


# ======================================================
# USER SERIALIZER
# ======================================================

class UserSerializer(serializers.ModelSerializer):
    """
    User serializer with theme field.
    """
    name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ("id", "name", "email", "theme")

    def get_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip()
