from django.urls import path
from .views import CustomerViewSet

# ViewSets → method routers
customer = CustomerViewSet.as_view

urlpatterns = [
    # ==================================================
    # CUSTOMER (SESSION REQUIRED)
    # ==================================================
    path(
        "me/",
        customer({"get": "me", "patch": "update_profile"}),
        name="customer-me",
    ),
    path(
        "user/",
        customer({"get": "user", "patch": "user"}),
        name="customer-user",
    ),
]