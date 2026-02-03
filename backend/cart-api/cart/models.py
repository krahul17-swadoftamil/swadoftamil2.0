from django.db import models
from django.contrib.sessions.models import Session

class Cart(models.Model):
    session_key = models.CharField(max_length=255, unique=True, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Cart for {self.session_key}"

    @property
    def total(self):
        return sum(item.total_price for item in self.items.all())

    @property
    def item_count(self):
        return sum(item.quantity for item in self.items.all())

class CartItem(models.Model):
    ITEM_TYPES = [
        ('item', 'Item'),
        ('combo', 'Combo'),
        ('snack', 'Snack'),
    ]

    cart = models.ForeignKey(Cart, related_name='items', on_delete=models.CASCADE)
    item_type = models.CharField(max_length=10, choices=ITEM_TYPES)
    item_id = models.PositiveIntegerField()
    name = models.CharField(max_length=255)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField(default=1)
    image_url = models.URLField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('cart', 'item_type', 'item_id')

    def __str__(self):
        return f"{self.name} (x{self.quantity})"

    @property
    def total_price(self):
        return self.price * self.quantity