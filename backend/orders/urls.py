from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views
from .api import OrderViewSet
from .cart import CartView

# ======================================================
# API ROUTER
# ======================================================

router = DefaultRouter()
router.register(r"", OrderViewSet, basename="order")

urlpatterns = [
    # --------------------------------------------------
    # ORDER ROUTES (Legacy / Direct) - BEFORE router to avoid conflicts
    # --------------------------------------------------
    path("search/", views.search_orders, name="order-search"),
    path("latest/", views.latest_order, name="order-latest"),
    path("kitchen/", views.kitchen_screen, name="order-kitchen"),
    path("print/<int:order_id>/", views.print_slip, name="order-print"),
    path("<int:order_id>/", views.order_detail, name="order-detail"),  # ✅ Get order details

    # --------------------------------------------------
    # CART ROUTES - BEFORE router to avoid conflicts
    # --------------------------------------------------
    path("cart/", CartView.as_view(), name="cart"),

    # API routes (REST framework) - no extra api/ prefix needed
    path("", include(router.urls)),

    # --------------------------------------------------
    # ADDRESS ROUTES
    # --------------------------------------------------
    path("address/add/", views.add_address, name="address-add"),
]
