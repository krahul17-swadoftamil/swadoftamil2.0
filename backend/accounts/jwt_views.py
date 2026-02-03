"""
Custom JWT views for Firebase authentication
"""

from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.response import Response
from rest_framework import status
from .jwt_serializers import FirebaseTokenObtainPairSerializer, CustomTokenObtainPairSerializer


class FirebaseTokenObtainPairView(TokenObtainPairView):
    """
    JWT token view that accepts Firebase ID tokens
    """
    serializer_class = FirebaseTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        """
        Handle Firebase token authentication and return JWT tokens
        """
        import logging
        logger = logging.getLogger(__name__)
        
        logger.info(f"Firebase login request received: {request.data}")
        
        serializer = self.get_serializer(data=request.POST or request.data)

        try:
            serializer.is_valid(raise_exception=True)
        except Exception as e:
            logger.error(f"Firebase serializer validation failed: {e}")
            return Response({
                "error": str(e),
                "success": False
            }, status=status.HTTP_400_BAD_REQUEST)

        # Get the validated data from serializer
        data = serializer.validated_data
        
        logger.info(f"Firebase login successful for user: {data.get('customer', {}).get('id')}")

        # Return the JWT tokens and customer data in the expected format
        return Response({
            "success": True,
            "customer": data.get('customer'),
            "is_new_customer": data.get('is_new_customer', False),
            "access": data.get('access'),
            "refresh": data.get('refresh'),
            "user": data.get('customer'),  # Also include user for consistency
        }, status=status.HTTP_200_OK)


class CustomTokenObtainPairView(TokenObtainPairView):
    """
    Custom JWT token view that includes user data
    """
    serializer_class = CustomTokenObtainPairSerializer