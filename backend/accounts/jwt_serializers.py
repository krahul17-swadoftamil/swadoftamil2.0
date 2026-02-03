"""
Custom JWT serializers for Firebase authentication
"""

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from django.conf import settings
from rest_framework import serializers
import logging

logger = logging.getLogger(__name__)

User = get_user_model()


class FirebaseTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Custom JWT serializer that accepts Firebase ID tokens
    """

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Remove default username/password fields
        self.fields.pop('username', None)
        self.fields.pop('password', None)
        # Add Firebase token field
        self.fields['id_token'] = serializers.CharField()

    def validate(self, attrs):
        """
        Validate Firebase ID token and return JWT tokens
        """
        from .firebase_utils import verify_firebase_token, get_or_create_user_from_firebase, initialize_firebase
        from .models import Customer
        from .serializers import CustomerSerializer
        
        id_token = attrs.get('id_token')
        remember_me = attrs.get('remember_me', False)

        if not id_token:
            logger.error("No ID token provided in Firebase login request")
            raise self.fail('no_token', 'Firebase ID token is required')

        logger.info(f"Processing Firebase login with token: {id_token[:20]}...")

        # Initialize Firebase if not already done
        firebase_initialized = initialize_firebase()
        
        # For development, use mock authentication if Firebase fails or for testing
        if not firebase_initialized or settings.DEBUG:
            logger.warning("Using mock Firebase authentication for development")
            firebase_user = {
                'uid': f'mock-user-{id_token[:10]}',
                'email': f'mock_{id_token[:10]}@example.com',
                'name': f'Mock User {id_token[:10]}',
                'email_verified': True,
            }
            # Get or create Django user for mock authentication
            try:
                user = get_or_create_user_from_firebase(firebase_user)
                logger.info(f"Created/fetched user for mock authentication: {user.username}")
            except Exception as e:
                logger.error(f"Failed to create user from mock Firebase data: {e}")
                raise self.fail('user_creation_failed', f'Failed to create user: {str(e)}')
        else:
            # Verify Firebase token
            logger.info("Verifying Firebase token...")
            firebase_user = verify_firebase_token(id_token)

            if not firebase_user:
                logger.error("Firebase token verification failed")
                raise self.fail('invalid_token', 'Invalid Firebase token')

            # Get or create Django user
            try:
                user = get_or_create_user_from_firebase(firebase_user)
                logger.info(f"Created/fetched user from Firebase: {user.username}")
            except Exception as e:
                logger.error(f"Failed to create user from Firebase data: {e}")
                raise self.fail('user_creation_failed', f'Failed to create user: {str(e)}')

        if not user or not user.is_active:
            logger.error(f"User validation failed - user: {user}, is_active: {user.is_active if user else 'N/A'}")
            raise self.fail('inactive_user', 'User account is disabled')

        # Get or create customer profile
        try:
            customer, created = Customer.objects.get_or_create(
                user=user,
                defaults={
                    'name': firebase_user.get('name', ''),
                    'email': firebase_user.get('email', ''),
                    'auth_methods': ['google'],
                }
            )
            logger.info(f"Customer {'created' if created else 'retrieved'}: {customer.id}")

            # Update customer info if needed
            if not customer.name and firebase_user.get('name'):
                customer.name = firebase_user['name']
                customer.save()

            if not customer.email and firebase_user.get('email'):
                customer.email = firebase_user['email']
                customer.save()
        except Exception as e:
            logger.error(f"Failed to create/update customer profile: {e}")
            raise self.fail('customer_creation_failed', f'Failed to create customer profile: {str(e)}')

        # Generate JWT tokens
        try:
            refresh = RefreshToken.for_user(user)
            
            # Set custom expiry for remember_me
            if remember_me:
                refresh.set_exp(60 * 60 * 24 * 30)  # 30 days
                access_token = refresh.access_token
                access_token.set_exp(60 * 60)  # 1 hour access token
            else:
                # Use default expiry from settings
                access_token = refresh.access_token
            
            logger.info(f"Generated JWT tokens for user: {user.username}")
        except Exception as e:
            logger.error(f"Failed to generate JWT tokens: {e}")
            raise self.fail('token_generation_failed', f'Failed to generate tokens: {str(e)}')

        try:
            customer_data = CustomerSerializer(customer).data
        except Exception as e:
            logger.error(f"Failed to serialize customer data: {e}")
            customer_data = {
                'id': customer.id,
                'name': customer.name,
                'email': customer.email,
            }

        data = {
            'refresh': str(refresh),
            'access': str(access_token),
            'customer': customer_data,
            'is_new_customer': created or not bool(customer.name),
        }
        
        logger.info(f"Firebase login completed successfully")
        return data

    @classmethod
    def get_token(cls, user):
        """
        Override to return custom token
        """
        return RefreshToken.for_user(user)

    def fail(self, key, message):
        """
        Helper method to raise validation errors
        """
        from rest_framework.exceptions import ValidationError
        raise ValidationError({key: [message]})


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Custom JWT serializer that includes user data in response
    """

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        # Add custom claims
        token['username'] = user.username
        token['email'] = user.email
        return token

    def validate(self, attrs):
        data = super().validate(attrs)

        # Add user data to response
        user = self.user
        data['user'] = {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
        }

        return data