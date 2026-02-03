from rest_framework import serializers
from .models import Cart, CartItem

class CartItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = CartItem
        fields = ['item_type', 'item_id', 'name', 'price', 'quantity', 'image_url']

class CartSerializer(serializers.ModelSerializer):
    items = serializers.SerializerMethodField()
    combos = serializers.SerializerMethodField()
    snacks = serializers.SerializerMethodField()
    total = serializers.SerializerMethodField()
    itemCount = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ['items', 'combos', 'snacks', 'total', 'itemCount']

    def get_items(self, obj):
        return CartItemSerializer(obj.items.filter(item_type='item'), many=True).data

    def get_combos(self, obj):
        return CartItemSerializer(obj.items.filter(item_type='combo'), many=True).data

    def get_snacks(self, obj):
        return CartItemSerializer(obj.items.filter(item_type='snack'), many=True).data

    def get_total(self, obj):
        return obj.total

    def get_itemCount(self, obj):
        return obj.item_count