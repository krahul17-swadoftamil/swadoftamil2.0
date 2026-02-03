from django.urls import include, path
from rest_framework.routers import DefaultRouter

from menu.views import PreparedItemViewSet, ComboViewSet, MarketingOfferViewSet, SubscriptionPlanViewSet, SubscriptionViewSet, NavGroupViewSet, NavItemViewSet, NotificationViewSet, BusinessStatusViewSet, NavbarViewSet


# ======================================================
# ROUTER
# ======================================================

router = DefaultRouter()
router.register(
    r"prepared-items",
    PreparedItemViewSet,
    basename="prepared-item"
)
router.register(
    r"combos",
    ComboViewSet,
    basename="combo"
)
router.register(
    r"marketing-offers",
    MarketingOfferViewSet,
    basename="marketing-offer"
)
router.register(
    r"subscription-plans",
    SubscriptionPlanViewSet,
    basename="subscription-plan"
)
router.register(
    r"subscriptions",
    SubscriptionViewSet,
    basename="subscription"
)
router.register(
    r"nav-groups",
    NavGroupViewSet,
    basename="nav-group"
)
router.register(
    r"nav-items",
    NavItemViewSet,
    basename="nav-item"
)
router.register(
    r"notifications",
    NotificationViewSet,
    basename="notification"
)
router.register(
    r"business-status",
    BusinessStatusViewSet,
    basename="business-status"
)
router.register(
    r"navbar",
    NavbarViewSet,
    basename="navbar"
)


# ======================================================
# URL PATTERNS
# ======================================================

urlpatterns = [
    path("", include(router.urls)),
]
