from decimal import Decimal

from rest_framework.viewsets import ReadOnlyModelViewSet
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.pagination import PageNumberPagination
from django.db import models
from django.utils import timezone

from ingredients.models import Ingredient
from menu.models import PreparedItem, Combo, MarketingOffer, SubscriptionPlan, Subscription, NavGroup, NavItem, Notification, BusinessStatus
from orders.models import Order
from menu.serializers import (
    IngredientSerializer,
    PreparedItemSerializer,
    ComboSerializer,
    MarketingOfferSerializer,
    SubscriptionPlanSerializer,
    SubscriptionSerializer,
    NavGroupSerializer,
    NavItemSerializer,
    NotificationSerializer,
    BusinessStatusSerializer,
)

ZERO = Decimal("0.00")


# ======================================================
# PAGINATION
# ======================================================

class StandardResultsSetPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 100


# ======================================================
# INGREDIENTS (INTERNAL / AUTH)
# ======================================================

class IngredientViewSet(ReadOnlyModelViewSet):
    """
    Ingredient data is internal-facing (ERP).
    """

    queryset = Ingredient.objects.all()
    serializer_class = IngredientSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["name"]
    ordering_fields = ["name"]
    ordering = ["name"]

    pagination_class = StandardResultsSetPagination


# ======================================================
# PREPARED ITEMS (PUBLIC READ)
# ======================================================

class PreparedItemViewSet(ReadOnlyModelViewSet):
    """
    Prepared items are read-only building blocks.
    """

    serializer_class = PreparedItemSerializer
    permission_classes = [AllowAny]
    pagination_class = None

    def get_queryset(self):
        return (
            PreparedItem.objects
            .filter(is_active=True)
            .select_related()  # no FK hops, safe
        )


# ======================================================
# COMBOS (PRIMARY CUSTOMER PRODUCTS)
# ======================================================

class ComboViewSet(ReadOnlyModelViewSet):
    """
    Combos are the ONLY sellable customer products.
    """

    serializer_class = ComboSerializer
    permission_classes = [AllowAny]
    pagination_class = None

    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["name"]
    ordering_fields = ["name", "selling_price"]
    ordering = ["name"]

    def get_queryset(self):
        return (
            Combo.objects
            .filter(is_active=True)
            .prefetch_related(
                "items__prepared_item",
            )
        )

    @action(detail=False, methods=["get"])
    def featured(self, request):
        """
        Featured combos for homepage / highlights.
        """
        qs = self.get_queryset().filter(is_featured=True)
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)


# ======================================================
# MARKETING OFFERS (PUBLIC READ)
# ======================================================

class MarketingOfferViewSet(ReadOnlyModelViewSet):
    """
    Marketing offers for promotional banners and features.
    """

    serializer_class = MarketingOfferSerializer
    permission_classes = [AllowAny]
    pagination_class = None

    def get_queryset(self):
        from django.utils import timezone
        now = timezone.now()
        return MarketingOffer.objects.filter(
            is_active=True
        ).filter(
            models.Q(start_date__isnull=True) | models.Q(start_date__lte=now)
        ).filter(
            models.Q(end_date__isnull=True) | models.Q(end_date__gte=now)
        )


# ======================================================
# SUBSCRIPTION PLANS (PUBLIC READ)
# ======================================================

class SubscriptionPlanViewSet(ReadOnlyModelViewSet):
    """
    Subscription plans for recurring deliveries.
    """

    serializer_class = SubscriptionPlanSerializer
    permission_classes = [AllowAny]
    pagination_class = None

    def get_queryset(self):
        return SubscriptionPlan.objects.filter(is_active=True)


# ======================================================
# SUBSCRIPTIONS (CUSTOMER MANAGEMENT)
# ======================================================

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response


class SubscriptionViewSet(viewsets.ModelViewSet):
    """
    Customer subscription management.
    """

    serializer_class = SubscriptionSerializer
    permission_classes = [AllowAny]  # TODO: Add proper authentication
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        return Subscription.objects.all()

    @action(detail=True, methods=["post"])
    def pause(self, request, pk=None):
        """Pause subscription until specified date."""
        subscription = self.get_object()
        pause_until = request.data.get('pause_until')

        if not pause_until:
            return Response(
                {"error": "pause_until date required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        from django.utils.dateparse import parse_date
        pause_date = parse_date(pause_until)
        if not pause_date:
            return Response(
                {"error": "Invalid date format"},
                status=status.HTTP_400_BAD_REQUEST
            )

        subscription.pause_until(pause_date)
        serializer = self.get_serializer(subscription)
        return Response(serializer.data)

    @action(detail=True, methods=["post"])
    def resume(self, request, pk=None):
        """Resume paused subscription."""
        subscription = self.get_object()
        subscription.resume()
        serializer = self.get_serializer(subscription)
        return Response(serializer.data)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        """Cancel subscription."""
        subscription = self.get_object()
        subscription.cancel()
        serializer = self.get_serializer(subscription)
        return Response(serializer.data)


# ======================================================
# NAV GROUPS (PUBLIC READ)
# ======================================================
class NavGroupViewSet(ReadOnlyModelViewSet):
    """
    Navigation groups for organizing menu items.
    Public read access for frontend navbar.
    """

    queryset = NavGroup.objects.filter(is_active=True)
    serializer_class = NavGroupSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        # Filter by user auth status
        user = self.request.user
        current_time = timezone.now()

        return [group for group in queryset if group.is_visible(user, current_time)]


# ======================================================
# NAV ITEMS (PUBLIC READ)
# ======================================================
class NavItemViewSet(ReadOnlyModelViewSet):
    """
    Navigation items within groups.
    Public read access for frontend navbar.
    """

    queryset = NavItem.objects.filter(is_active=True).select_related('group')
    serializer_class = NavItemSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user
        current_time = timezone.now()
        device = self.request.query_params.get('device', 'desktop')

        return [item for item in queryset if item.is_visible(user, current_time, device)]


# ======================================================
# NOTIFICATIONS (USER-SPECIFIC)
# ======================================================
class NotificationViewSet(ReadOnlyModelViewSet):
    """
    User notifications.
    Returns notifications visible to current user.
    """

    serializer_class = NotificationSerializer
    permission_classes = [AllowAny]  # Allow anonymous for public notifications

    def get_queryset(self):
        user = self.request.user
        current_time = timezone.now()

        queryset = Notification.objects.filter(is_active=True)

        # Filter by visibility rules
        visible_notifications = []
        for notification in queryset:
            if notification.is_visible(user, current_time):
                visible_notifications.append(notification)

        return visible_notifications


# ======================================================
# BUSINESS STATUS (PUBLIC READ)
# ======================================================
class BusinessStatusViewSet(ReadOnlyModelViewSet):
    """
    Business operational status (open/closed, etc.)
    Public read access for status indicators.
    """

    queryset = BusinessStatus.objects.filter(is_active=True)
    serializer_class = BusinessStatusSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset().order_by('-priority')
        current_time = timezone.now()
        current_date = current_time.date()

        # Return applicable statuses
        return [status for status in queryset if status.is_applicable(current_time, current_date)]


# ======================================================
# NAVBAR AGGREGATE ENDPOINT
# ======================================================

class NavbarViewSet(viewsets.ViewSet):
    """
    Single navbar endpoint providing all navigation data.
    Frontend gets everything it needs in one request.
    """

    permission_classes = [AllowAny]

    def list(self, request):
        """
        GET /api/navbar/

        Returns aggregated navigation data:
        - groups: Navigation groups with their items
        - business_status: Current business operational status
        - notifications: User-visible notifications
        - orders: Recent order history (for authenticated users)
        """
        user = request.user
        current_time = timezone.now()
        current_date = current_time.date()
        device = request.query_params.get('device', 'desktop')

        # Get navigation groups and items
        groups_data = []
        nav_groups = NavGroup.objects.filter(is_active=True).order_by('display_order')

        for group in nav_groups:
            # Check if group is visible
            if not group.is_visible(user, current_time):
                continue

            # Get visible items for this group
            items_data = []
            nav_items = group.items.filter(is_active=True).order_by('display_order')

            for item in nav_items:
                if item.is_visible(user, current_time, device):
                    items_data.append({
                        'id': item.id,
                        'name': item.name,
                        'label': item.name,  # Frontend-friendly field name
                        'url': item.url,
                        'route': item.url,  # Frontend-friendly field name
                        'icon': item.icon,
                        'display_order': item.display_order,
                        'requires_auth': item.requires_auth if item.requires_auth is not None else group.requires_auth,
                        'required_role': item.required_role or group.required_role,
                        'show_on_desktop': item.show_on_desktop,
                        'show_on_mobile': item.show_on_mobile,
                        'visibility_metadata': {
                            'group_id': group.id,
                            'group_name': group.display_name,
                            'start_time': (item.show_start_time or group.show_start_time).isoformat() if (item.show_start_time or group.show_start_time) else None,
                            'end_time': (item.show_end_time or group.show_end_time).isoformat() if (item.show_end_time or group.show_end_time) else None,
                            'days': item.show_days or group.show_days,
                        }
                    })

            # Only include groups that have visible items
            if items_data:
                groups_data.append({
                    'id': group.id,
                    'name': group.name,
                    'display_name': group.display_name,
                    'description': group.description,
                    'css_class': group.css_class,
                    'display_order': group.display_order,
                    'items': items_data
                })

        # Get business status
        business_status_data = []
        business_statuses = BusinessStatus.objects.filter(is_active=True).order_by('-priority')

        for status in business_statuses:
            if status.is_applicable(current_time, current_date):
                business_status_data.append({
                    'id': status.id,
                    'name': status.name,
                    'status': status.status,
                    'description': status.description,
                    'icon': status.icon,
                    'start_time': status.start_time.isoformat() if status.start_time else None,
                    'end_time': status.end_time.isoformat() if status.end_time else None,
                    'days_of_week': status.days_of_week,
                    'special_date': status.special_date.isoformat() if status.special_date else None,
                    'is_recurring': status.is_recurring,
                    'priority': status.priority,
                })

        # Get notifications
        notifications_data = []
        notifications = Notification.objects.filter(is_active=True).order_by('-priority', 'display_order')

        for notification in notifications:
            if notification.is_visible(user, current_time):
                # Check if user has already read this notification
                # TODO: Implement per-user notification read tracking
                is_read = False

                notifications_data.append({
                    'id': notification.id,
                    'title': notification.title,
                    'message': notification.message,
                    'icon': notification.icon,
                    'is_public': notification.is_public,
                    'requires_auth': notification.requires_auth,
                    'required_role': notification.required_role,
                    'priority': notification.priority,
                    'display_order': notification.display_order,
                    'is_read': is_read,
                    'read_at': notification.read_at.isoformat() if notification.read_at else None,
                    'created_at': notification.created_at.isoformat(),
                    'visibility_metadata': {
                        'start_date': notification.show_start_date.isoformat() if notification.show_start_date else None,
                        'end_date': notification.show_end_date.isoformat() if notification.show_end_date else None,
                        'days': notification.show_days,
                    }
                })

        # Get recent orders for authenticated users
        orders_data = []
        if user.is_authenticated:
            user_customer = getattr(user, 'customer_profile', None)
            if user_customer:
                recent_orders = Order.objects.filter(
                    customer=user_customer
                ).select_related('customer').order_by('-created_at')[:5]  # Last 5 orders

                for order in recent_orders:
                    orders_data.append({
                        'id': str(order.id),
                        'order_number': order.order_number,
                        'status': order.status,
                        'total_amount': str(order.total_amount),
                        'created_at': order.created_at.isoformat(),
                        'customer_phone': order.customer_phone,
                        'customer_name': order.customer_name or '',
                    })

        # Return aggregated response
        return Response({
            'groups': groups_data,
            'business_status': business_status_data,
            'notifications': notifications_data,
            'orders': orders_data,
            'metadata': {
                'user_authenticated': user.is_authenticated,
                'device': device,
                'current_time': current_time.isoformat(),
                'timezone': str(timezone.get_current_timezone()),
            }
        })
