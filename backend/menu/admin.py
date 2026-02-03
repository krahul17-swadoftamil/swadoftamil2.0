from decimal import Decimal

from django.contrib import admin, messages
from django.shortcuts import redirect
from django.urls import path, reverse
from django.utils.html import format_html
from django.http import HttpResponse

from .models import (
    PreparedItem,
    PreparedItemRecipe,
    Combo,
    ComboItem,
    MarketingOffer,
    KitchenBatch,
    SubscriptionPlan,
    Subscription,
    NavGroup,
    NavItem,
    Notification,
    BusinessStatus,
)

ZERO = Decimal("0.00")


# ======================================================
# COMMON HELPERS
# ======================================================

def rupees(value):
    try:
        return f"₹{Decimal(value):.2f}" if value is not None else "—"
    except Exception:
        return "—"


def image_tag(url, size=60, radius=10, shadow=False):
    if not url:
        return "—"

    shadow_css = "box-shadow:0 6px 16px rgba(0,0,0,.35);" if shadow else ""

    return format_html(
        "<img src='{}' style='width:{}px;height:{}px;"
        "object-fit:cover;border-radius:{}px;{}'/>",
        url,
        size,
        size,
        radius,
        shadow_css,
    )


# ======================================================
# PREPARED ITEM → INGREDIENT INLINE
# ======================================================

class PreparedItemRecipeInline(admin.TabularInline):
    """
    Ingredient truth for ONE PreparedItem unit.
    Ingredient stock is deducted elsewhere (service).
    """
    model = PreparedItemRecipe
    extra = 1
    min_num = 1
    validate_min = True

    autocomplete_fields = ("ingredient",)
    fields = ("ingredient", "quantity", "quantity_unit")


# ======================================================
# PREPARED ITEM ADMIN
# ======================================================

@admin.register(PreparedItem)
class PreparedItemAdmin(admin.ModelAdmin):
    """
    PreparedItem:
    - NOT sellable standalone
    - Cost derived from ingredients
    - Used only inside Combos
    """

    list_display = (
        "image_thumb",
        "code",
        "name",
        "recipe_status_view",
        "production_mode",
        "unit",
        "serving_size",
        "selling_price",
        "cost_price_cached",
        "available_quantity_view",
        "margin_view",
        "is_active",
    )

    list_filter = ("is_active", "unit")
    search_fields = ("name", "code")
    ordering = ("name",)

    readonly_fields = (
        "code",
        "cost_price_cached",
        "available_quantity_view",
        "margin_view",
        "image_preview",
    )

    inlines = (PreparedItemRecipeInline,)

    fieldsets = (
        (
            "Prepared Item",
            {
                "fields": (
                    "name",
                    "code",
                    "description",
                    "why_text",
                    "production_mode",
                    "batch_output_quantity",
                    "unit",
                    "serving_size",
                    "selling_price",
                    "main_image",
                    "image_preview",
                    "is_active",
                )
            },
        ),
        (
            "ERP (Read Only)",
            {
                "fields": (
                    "cost_price_cached",
                    "margin_view",
                )
            },
        ),
    )

    # ---------------- DISPLAY ----------------

    @admin.display(description="Image")
    def image_thumb(self, obj):
        return image_tag(
            obj.main_image.url if obj.main_image else None,
            size=44,
            radius=8,
        )

    @admin.display(description="Preview")
    def image_preview(self, obj):
        return image_tag(
            obj.main_image.url if obj.main_image else None,
            size=180,
            radius=16,
            shadow=True,
        )

    @admin.display(description="Recipe")
    def recipe_status_view(self, obj):
        if obj.recipe_items.exists():
            return format_html("<strong style='color:green'>✅ Complete</strong>")
        else:
            return format_html("<strong style='color:red'>⚠ Incomplete</strong>")

    @admin.display(description="Available Qty")
    def available_quantity_view(self, obj):
        if not obj.recipe_items.exists():
            return format_html("<strong style='color:red'>⚠ Incomplete</strong>")

        qty = obj.available_quantity
        mode = "servings" if obj.production_mode == obj.PER_SERVING else "servings (batch)"

        color = "red" if qty == 0 else "orange" if qty < 10 else "green"

        return format_html(
            "<strong style='color:{}'>{} {}</strong>",
            color,
            qty,
            mode,
        )

    @admin.display(description="Margin")
    def margin_view(self, obj):
        if obj.cost_price_cached <= ZERO:
            return "—"

        margin = obj.selling_price - obj.cost_price_cached
        color = "green" if margin >= ZERO else "red"

        return format_html(
            "<strong style='color:{}'>{}</strong>",
            color,
            rupees(margin),
        )

    def save_related(self, request, form, formsets, change):
        super().save_related(request, form, formsets, change)
        obj = form.instance
        obj.recompute_and_cache_cost()
        self.message_user(
            request,
            "Cost recalculated based on ingredient recipe.",
            level=messages.INFO,
        )

    def get_inline_instances(self, request, obj=None):
        if obj and obj.production_mode == PreparedItem.BATCH:
            if not obj.batch_output_quantity:
                self.message_user(
                    request,
                    "Batch output quantity must be set before adding recipe items.",
                    level=messages.ERROR,
                )
                return []
        return super().get_inline_instances(request, obj)


# ======================================================
# COMBO → PREPARED ITEM INLINE
# ======================================================

class ComboItemInline(admin.TabularInline):
    """
    Combo composition:
    PreparedItem × quantity
    """
    model = ComboItem
    extra = 1
    min_num = 1
    validate_min = True

    autocomplete_fields = ("prepared_item",)
    ordering = ("display_order",)

    fields = (
        "prepared_item",
        "display_order",
        "quantity",
        "cost_cached",
        "preview",
    )

    readonly_fields = ("cost_cached", "preview")

    @admin.display(description="Item")
    def preview(self, obj):
        pi = obj.prepared_item
        if pi and pi.main_image:
            return image_tag(
                pi.main_image.url,
                size=48,
                radius=8,
            )
        return "—"


# ======================================================
# COMBO ADMIN
# ======================================================

@admin.register(Combo)
class ComboAdmin(admin.ModelAdmin):
    """
    Combo:
    - ONLY sellable product
    - Cost derived from PreparedItems
    - Ingredient logic never runs here
    """

    list_display = (
        "image_thumb",
        "name",
        "code",
        "serve_persons",
        "selling_price",
        "total_cost_view",
        "profit_view",
        "available_quantity_view",
        "is_active",
        "is_featured",
    )

    list_filter = ("is_active", "is_featured")
    search_fields = ("name", "code")
    ordering = ("name",)

    readonly_fields = (
        "code",
        "combo_version",
        "image_preview",
        "total_cost_view",
        "profit_view",
        "available_quantity_view",
    )

    inlines = (ComboItemInline,)

    fieldsets = (
        (
            "Combo",
            {
                "fields": (
                    "name",
                    "description",
                    "serve_persons",
                    "combo_version",
                    "code",
                    "main_image",
                    "image_preview",
                    "is_active",
                    "is_featured",
                )
            },
        ),
        (
            "Pricing (Derived)",
            {
                "fields": (
                    "selling_price",
                    "total_cost_view",
                    "profit_view",
                )
            },
        ),
    )

    # ---------------- DISPLAY ----------------

    @admin.display(description="Image")
    def image_thumb(self, obj):
        return image_tag(
            obj.main_image.url if obj.main_image else None,
            size=44,
            radius=8,
        )

    @admin.display(description="Preview")
    def image_preview(self, obj):
        return image_tag(
            obj.main_image.url if obj.main_image else None,
            size=180,
            radius=16,
            shadow=True,
        )

    @admin.display(description="Total Cost")
    def total_cost_view(self, obj):
        return rupees(obj.total_cost)

    @admin.display(description="Profit")
    def profit_view(self, obj):
        profit = obj.profit
        color = "green" if profit >= ZERO else "red"

        return format_html(
            "<strong style='color:{}'>{}</strong>",
            color,
            rupees(profit),
        )

    @admin.display(description="Available Qty")
    def available_quantity_view(self, obj):
        qty = obj.available_quantity
        if qty == 0:
            color = "red"
        elif qty < 10:
            color = "orange"
        else:
            color = "green"
        return format_html(
            "<strong style='color:{}'>{}</strong>",
            color,
            qty,
        )


# ======================================================
# MARKETING OFFER ADMIN
# ======================================================

@admin.register(MarketingOffer)
class MarketingOfferAdmin(admin.ModelAdmin):
    """
    MarketingOffer:
    - Manage promotional offers
    - Control active status and dates
    - Set priority for display order
    """

    list_display = (
        "title",
        "short_text",
        "discount_percentage",
        "discount_amount",
        "is_active",
        "toggle_active_button",
        "is_currently_active",
        "priority",
        "start_date",
        "end_date",
    )

    list_filter = ("is_active", "priority", "start_date", "end_date")
    search_fields = ("title", "description", "short_text")
    ordering = ("-priority", "-created_at")

    readonly_fields = ("created_at", "updated_at")

    fieldsets = (
        ("Basic Information", {
            "fields": ("title", "description", "short_text"),
        }),
        ("Discount Details", {
            "fields": ("discount_percentage", "discount_amount"),
            "description": "Choose either percentage or fixed amount discount",
        }),
        ("Scheduling", {
            "fields": ("is_active", "start_date", "end_date", "priority"),
            "description": "Control when and how prominently this offer appears",
        }),
        ("Metadata", {
            "fields": ("created_at", "updated_at"),
            "classes": ("collapse",),
        }),
    )

    @admin.display(description="Currently Active", boolean=True)
    def is_currently_active(self, obj):
        return obj.is_currently_active

    @admin.display(description="Toggle", ordering="is_active")
    def toggle_active_button(self, obj):
        url = reverse("admin:marketingoffer_toggle_active", args=[obj.pk])
        if obj.is_active:
            return format_html(
                '<a href="{}" '
                'style="background:#dc3545;color:white;padding:3px 8px;border-radius:3px;text-decoration:none;font-size:11px;display:inline-block;">'
                'TURN OFF</a>',
                url
            )
        else:
            return format_html(
                '<a href="{}" '
                'style="background:#28a745;color:white;padding:3px 8px;border-radius:3px;text-decoration:none;font-size:11px;display:inline-block;">'
                'TURN ON</a>',
                url
            )

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path(
                '<int:pk>/toggle/',
                self.admin_site.admin_view(self.toggle_active_view),
                name='marketingoffer_toggle_active',
            ),
        ]
        return custom_urls + urls

    def toggle_active_view(self, request, pk):
        """Toggle the active status of a marketing offer"""
        try:
            offer = self.get_queryset(request).get(pk=pk)
            offer.is_active = not offer.is_active
            offer.save()
            
            status_text = "activated" if offer.is_active else "deactivated"
            self.message_user(
                request,
                f"Offer '{offer.title}' has been {status_text}.",
                messages.SUCCESS if offer.is_active else messages.WARNING,
            )
        except MarketingOffer.DoesNotExist:
            self.message_user(request, "Offer not found.", messages.ERROR)
        
        return redirect('admin:menu_marketingoffer_changelist')

    # ---------------- ACTIONS ----------------

    actions = ["activate_offers", "deactivate_offers"]

    @admin.action(description="Activate selected offers")
    def activate_offers(self, request, queryset):
        updated = queryset.update(is_active=True)
        self.message_user(
            request,
            f"Successfully activated {updated} offer(s).",
            messages.SUCCESS,
        )

    @admin.action(description="Deactivate selected offers")
    def deactivate_offers(self, request, queryset):
        updated = queryset.update(is_active=False)
        self.message_user(
            request,
            f"Successfully deactivated {updated} offer(s).",
            messages.WARNING,
        )


# ======================================================
# KITCHEN BATCH ADMIN
# ======================================================

@admin.register(KitchenBatch)
class KitchenBatchAdmin(admin.ModelAdmin):
    """
    Log batch preparations for items made before orders.
    
    Sambar, chutney, and other pre-prep items are made in batches.
    This tracks when batches are prepared and auto-creates ledger entries.
    """
    
    list_display = (
        "timestamp_display",
        "prepared_item",
        "batch_size_display",
        "notes_short",
        "ledger_created",
    )
    
    list_filter = ("prepared_item", "timestamp")
    search_fields = ("prepared_item__name", "notes")
    ordering = ["-timestamp"]
    
    readonly_fields = ("created_at", "ledger_status")
    
    fieldsets = (
        ("Batch Details", {
            "fields": ("prepared_item", "batch_size", "timestamp", "notes"),
        }),
        ("Status", {
            "fields": ("ledger_status", "created_at"),
        }),
    )
    
    @admin.display(description="When", ordering="timestamp")
    def timestamp_display(self, obj):
        return obj.timestamp.strftime("%Y-%m-%d %H:%M")
    
    @admin.display(description="Size")
    def batch_size_display(self, obj):
        return f"{obj.batch_size} {obj.prepared_item.unit}"
    
    @admin.display(description="Notes")
    def notes_short(self, obj):
        if obj.notes:
            return obj.notes[:40] + "..." if len(obj.notes) > 40 else obj.notes
        return "—"
    
    @admin.display(description="Ledger Entries Created")
    def ledger_created(self, obj):
        from ingredients.models import IngredientStockLedger
        count = IngredientStockLedger.objects.filter(
            related_prepared_item=obj.prepared_item,
            change_type=IngredientStockLedger.ADJUSTMENT,
            note__contains="Kitchen batch"
        ).count()
        return format_html(
            f"<strong style='color:green'>{count} entries</strong>"
        )
    
    @admin.display(description="Ledger Status")
    def ledger_status(self, obj):
        from ingredients.models import IngredientStockLedger
        entries = IngredientStockLedger.objects.filter(
            related_prepared_item=obj.prepared_item,
            change_type=IngredientStockLedger.ADJUSTMENT,
            note__contains="Kitchen batch"
        )
        if entries.exists():
            return format_html(
                f"<strong style='color:green'>✓ {entries.count()} ledger entries created</strong><br/>"
                f"<small>Stock automatically deducted via ADJUSTMENT entries</small>"
            )
        return format_html(
            f"<strong style='color:orange'>No ledger entries yet</strong><br/>"
            f"<small>Create entries using the action button</small>"
        )
    
    actions = ["create_ledger_entries"]
    
    @admin.action(description="Create ledger entries for selected batches")
    def create_ledger_entries(self, request, queryset):
        created_count = 0
        error_count = 0
        
        for batch in queryset:
            try:
                entries = batch.create_ledger_entries()
                created_count += len(entries)
            except Exception as e:
                error_count += 1
                self.message_user(
                    request,
                    f"Error creating ledger for {batch}: {str(e)}",
                    messages.ERROR,
                )
        
        if created_count > 0:
            self.message_user(
                request,
                f"Created {created_count} ledger entries for {len(queryset)} batch(es).",
                messages.SUCCESS,
            )
        
        if error_count > 0:
            self.message_user(
                request,
                f"{error_count} batch(es) had errors.",
                messages.WARNING,
            )


# ======================================================
# SUBSCRIPTION PLAN ADMIN
# ======================================================
@admin.register(SubscriptionPlan)
class SubscriptionPlanAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "plan_type",
        "base_combo",
        "base_price_display",
        "monthly_discount_percent",
        "delivery_time",
        "is_active",
        "is_coming_soon",
        "display_order",
    )

    list_filter = ("plan_type", "is_active", "is_coming_soon")
    search_fields = ("name", "description")
    ordering = ("display_order", "name")

    readonly_fields = ("id", "created_at", "updated_at")

    fieldsets = (
        (
            "Plan Details",
            {
                "fields": (
                    "name",
                    "description",
                    "plan_type",
                    "base_combo",
                    "base_price",
                    "monthly_discount_percent",
                    "delivery_time",
                )
            },
        ),
        (
            "Status & Display",
            {
                "fields": (
                    "is_active",
                    "is_coming_soon",
                    "display_order",
                )
            },
        ),
        (
            "Metadata",
            {
                "fields": ("id", "created_at", "updated_at"),
                "classes": ("collapse",),
            },
        ),
    )

    def base_price_display(self, obj):
        return rupees(obj.base_price)
    base_price_display.short_description = "Base Price"


# @admin.register(Subscription)  # Temporarily disabled
# class SubscriptionAdmin(admin.ModelAdmin):
#     list_display = (
#         "customer_name",
#         "customer_phone",
#         "plan",
#         "status_badge",
#         "price_per_cycle_display",
#         "billing_cycle_days",
#         "next_delivery_date",
#         "start_date",
#     )

#     list_filter = ("status", "plan__plan_type", "billing_cycle_days")
#     search_fields = ("customer_name", "customer_email", "customer_phone")
#     ordering = ("-created_at",)

#     readonly_fields = (
#         "id",
#         "created_at",
#         "updated_at",
#         "price_per_cycle",
#     )

#     fieldsets = (
#         (
#             "Customer",
#             {
#                 "fields": (
#                     "customer_email",
#                     "customer_name",
#                     "customer_phone",
#                 )
#             },
#         ),
#         (
#             "Plan & Billing",
#             {
#                 "fields": (
#                     "plan",
#                     "custom_days",
#                     "billing_cycle_days",
#                     "price_per_cycle",
#                 )
#             },
#         ),
#         (
#             "Status",
#             {
#                 "fields": ("status", "paused_until")
#             },
#         ),
#         (
#             "Delivery",
#             {
#                 "fields": (
#                     "delivery_address",
#                     "delivery_instructions",
#                     "start_date",
#                     "next_delivery_date",
#                 )
#             },
#         ),
#         (
#             "Metadata",
#             {
#                 "fields": ("id", "created_at", "updated_at"),
#                 "classes": ("collapse",),
#             },
#         ),
#     )

#     def price_per_cycle_display(self, obj):
#         return rupees(obj.price_per_cycle)
#     price_per_cycle_display.short_description = "Price per Cycle"

#     def status_badge(self, obj):
#         colors = {
#             Subscription.STATUS_ACTIVE: "#4caf50",
#             Subscription.STATUS_PAUSED: "#fb8c00",
#             Subscription.STATUS_CANCELLED: "#e53935",
#         }
#         color = colors.get(obj.status, "#999")
#         return format_html(
#             '<span style="color:{};font-weight:bold;">● {}</span>',
#             color,
#             obj.get_status_display()
#         )
#     status_badge.short_description = "Status"


# @admin.register(NavigationItem)  # Removed - using NavItem now
# class NavigationItemAdmin(admin.ModelAdmin):
#     list_display = (
#         "name",
#         "group",
#         "url",
#         "icon",
#         "display_order",
#         "is_active",
#         "requires_auth",
#         "show_on_desktop",
#         "show_on_mobile",
#     )

#     list_filter = ("group", "is_active", "requires_auth", "show_on_desktop", "show_on_mobile")
#     search_fields = ("name", "url")
#     ordering = ("group", "display_order", "name")

#     fieldsets = (
#         (
#             "Navigation Details",
#             {
#                 "fields": (
#                     "name",
#                     "url",
#                     "icon",
#                     "group",
#                     "display_order",
#                 )
#             },
#         ),
#         (
#             "Visibility & Access",
#             {
#                 "fields": (
#                     "is_active",
#                     "requires_auth",
#                     "show_on_desktop",
#                     "show_on_mobile",
#                 )
#             },
#         ),
#         (
#             "Metadata",
#             {
#                 "fields": ("created_at", "updated_at"),
#                 "classes": ("collapse",),
#             },
#         ),
#     )

#     readonly_fields = ("created_at", "updated_at")


# ======================================================
# NAVIGATION ADMIN CLASSES
# ======================================================

class NavItemInline(admin.TabularInline):
    """Inline admin for navigation items within groups."""
    model = NavItem
    extra = 0
    fields = ('name', 'url', 'icon', 'display_order', 'is_active', 'requires_auth', 'show_on_desktop', 'show_on_mobile')
    ordering = ('display_order', 'name')
    show_change_link = True


@admin.register(NavGroup)
class NavGroupAdmin(admin.ModelAdmin):
    """Admin for navigation groups."""
    list_display = ('name', 'display_order', 'is_active', 'item_count', 'requires_auth_display', 'visibility_rules')
    list_filter = ('is_active', 'requires_auth')
    search_fields = ('name', 'description')
    ordering = ('display_order', 'name')

    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'display_name', 'description', 'css_class', 'display_order')
        }),
        ('Visibility Settings', {
            'fields': ('is_active', 'requires_auth', 'required_role')
        }),
        ('Time-based Visibility', {
            'fields': ('show_start_time', 'show_end_time', 'show_days'),
            'classes': ('collapse',)
        }),
        ('Metadata', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    readonly_fields = ('created_at', 'updated_at')

    actions = ['preview_navigation']

    def preview_navigation(self, request, queryset):
        """Show navigation preview."""
        from django.template import Template, Context
        from django.utils import timezone
        from menu.models import NavGroup, NavItem

        # Get current time for visibility checks
        current_time = timezone.now()

        # Simulate different user contexts
        contexts = [
            {'name': 'Anonymous User (Desktop)', 'user': None, 'device': 'desktop'},
            {'name': 'Authenticated User (Desktop)', 'user': type('MockUser', (), {'is_authenticated': True, 'role': None})(), 'device': 'desktop'},
            {'name': 'Anonymous User (Mobile)', 'user': None, 'device': 'mobile'},
            {'name': 'Authenticated User (Mobile)', 'user': type('MockUser', (), {'is_authenticated': True, 'role': None})(), 'device': 'mobile'},
        ]

        preview_data = []

        for context in contexts:
            visible_groups = []
            for group in NavGroup.objects.filter(is_active=True).order_by('display_order'):
                visible_items = []
                for item in group.items.filter(is_active=True).order_by('display_order'):
                    if item.is_visible(
                        user=context['user'],
                        current_time=current_time.time(),
                        device=context['device']
                    ):
                        visible_items.append({
                            'name': item.name,
                            'url': item.url,
                            'icon': item.icon,
                        })

                if visible_items:
                    visible_groups.append({
                        'name': group.name,
                        'items': visible_items
                    })

            preview_data.append({
                'context': context['name'],
                'groups': visible_groups
            })

        # Render preview template
        template = Template("""
        <!DOCTYPE html>
        <html>
        <head>
            <title>Navigation Preview - Django Admin</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; background: #f8f9fa; }
                .header { background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
                .context { margin-bottom: 30px; border: 1px solid #ddd; padding: 20px; background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
                .group { margin-bottom: 20px; padding: 15px; background: #f8f9fa; border-radius: 6px; }
                .group h3 { margin: 0 0 15px 0; color: #333; font-size: 18px; }
                .items { display: flex; flex-wrap: wrap; gap: 10px; }
                .item { padding: 10px 15px; background: white; border: 1px solid #e9ecef; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
                .item a { text-decoration: none; color: #007bff; font-weight: 500; }
                .icon { margin-right: 8px; font-size: 16px; }
                .back-link { color: #6c757d; text-decoration: none; }
                .back-link:hover { color: #495057; }
                .no-items { color: #6c757d; font-style: italic; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🧭 Navigation Preview</h1>
                <p><a href="javascript:history.back()" class="back-link">← Back to Navigation Groups</a></p>
                <p>This preview shows how navigation will appear to different types of users based on current visibility rules.</p>
            </div>

            {% for preview in preview_data %}
            <div class="context">
                <h2>{{ preview.context }}</h2>
                {% if preview.groups %}
                    {% for group in preview.groups %}
                    <div class="group">
                        <h3>{{ group.name }}</h3>
                        <div class="items">
                            {% for item in group.items %}
                            <div class="item">
                                <a href="{{ item.url }}" target="_blank">
                                    <span class="icon">{{ item.icon }}</span>
                                    {{ item.name }}
                                </a>
                            </div>
                            {% endfor %}
                        </div>
                    </div>
                    {% endfor %}
                {% else %}
                    <p class="no-items">No navigation items visible for this context.</p>
                {% endif %}
            </div>
            {% endfor %}
        </body>
        </html>
        """)

        context = Context({
            'preview_data': preview_data,
        })

        from django.http import HttpResponse
        return HttpResponse(template.render(context))
    preview_navigation.short_description = "Preview Navigation"

    def changelist_view(self, request, extra_context=None):
        extra_context = extra_context or {}
        extra_context['preview_url'] = reverse('admin:navgroup_preview')
        return super().changelist_view(request, extra_context)

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path('navigation-preview/', self.admin_site.admin_view(self.navigation_preview_view), name='navgroup_preview'),
        ]
        return custom_urls + urls

    def navigation_preview_view(self, request):
        """Preview navigation as it would appear to users."""
        from django.template import Template, Context
        from django.utils import timezone
        from menu.models import NavGroup, NavItem

        # Get current time for visibility checks
        current_time = timezone.now()
        current_date = current_time.date()

        # Simulate different user contexts
        contexts = [
            {'name': 'Anonymous User (Desktop)', 'user': None, 'device': 'desktop'},
            {'name': 'Authenticated User (Desktop)', 'user': type('MockUser', (), {'is_authenticated': True, 'role': None})(), 'device': 'desktop'},
            {'name': 'Anonymous User (Mobile)', 'user': None, 'device': 'mobile'},
            {'name': 'Authenticated User (Mobile)', 'user': type('MockUser', (), {'is_authenticated': True, 'role': None})(), 'device': 'mobile'},
        ]

        preview_data = []

        for context in contexts:
            visible_groups = []
            for group in NavGroup.objects.filter(is_active=True).order_by('display_order'):
                visible_items = []
                for item in group.items.filter(is_active=True).order_by('display_order'):
                    if item.is_visible(
                        user=context['user'],
                        current_time=current_time.time(),
                        device=context['device']
                    ):
                        visible_items.append({
                            'name': item.name,
                            'url': item.url,
                            'icon': item.icon,
                        })

                if visible_items:  # Only show groups with visible items
                    visible_groups.append({
                        'name': group.name,
                        'items': visible_items
                    })

            preview_data.append({
                'context': context['name'],
                'groups': visible_groups
            })

        # Render preview template
        template = Template("""
        <!DOCTYPE html>
        <html>
        <head>
            <title>Navigation Preview - Django Admin</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; background: #f8f9fa; }
                .header { background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
                .context { margin-bottom: 30px; border: 1px solid #ddd; padding: 20px; background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
                .group { margin-bottom: 20px; padding: 15px; background: #f8f9fa; border-radius: 6px; }
                .group h3 { margin: 0 0 15px 0; color: #333; font-size: 18px; }
                .items { display: flex; flex-wrap: wrap; gap: 10px; }
                .item { padding: 10px 15px; background: white; border: 1px solid #e9ecef; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
                .item a { text-decoration: none; color: #007bff; font-weight: 500; }
                .icon { margin-right: 8px; font-size: 16px; }
                .back-link { color: #6c757d; text-decoration: none; }
                .back-link:hover { color: #495057; }
                .no-items { color: #6c757d; font-style: italic; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🧭 Navigation Preview</h1>
                <p><a href="{% url 'admin:menu_navgroup_changelist' %}" class="back-link">← Back to Navigation Groups</a></p>
                <p>This preview shows how navigation will appear to different types of users based on current visibility rules.</p>
            </div>

            {% for preview in preview_data %}
            <div class="context">
                <h2>{{ preview.context }}</h2>
                {% if preview.groups %}
                    {% for group in preview.groups %}
                    <div class="group">
                        <h3>{{ group.name }}</h3>
                        <div class="items">
                            {% for item in group.items %}
                            <div class="item">
                                <a href="{{ item.url }}">
                                    <span class="icon">{{ item.icon }}</span>
                                    {{ item.name }}
                                </a>
                            </div>
                            {% endfor %}
                        </div>
                    </div>
                    {% endfor %}
                {% else %}
                    <p class="no-items">No navigation items visible for this context.</p>
                {% endif %}
            </div>
            {% endfor %}
        </body>
        </html>
        """)

        context = Context({
            'preview_data': preview_data,
        })

        from django.http import HttpResponse
        return HttpResponse(template.render(context))

    def item_count(self, obj):
        return obj.items.filter(is_active=True).count()
    item_count.short_description = "Active Items"

    def requires_auth_display(self, obj):
        return "Yes" if obj.requires_auth else "No"
    requires_auth_display.short_description = "Requires Auth"

    def visibility_rules(self, obj):
        rules = []
        if obj.required_role:
            rules.append(f"Role: {obj.required_role}")
        if obj.show_start_time and obj.show_end_time:
            rules.append(f"Time: {obj.show_start_time}-{obj.show_end_time}")
        if obj.show_days:
            day_names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
            days = [day_names[d] for d in obj.show_days if d < len(day_names)]
            rules.append(f"Days: {', '.join(days)}")
        return " | ".join(rules) if rules else "Always visible"
    visibility_rules.short_description = "Visibility Rules"


@admin.register(NavItem)
class NavItemAdmin(admin.ModelAdmin):
    """Admin for individual navigation items."""
    list_display = ('name', 'group', 'url', 'icon', 'display_order', 'is_active', 'requires_auth_display', 'visibility_display', 'preview_link')
    list_filter = ('is_active', 'requires_auth', 'show_on_desktop', 'show_on_mobile', 'group')
    search_fields = ('name', 'url', 'group__name')
    ordering = ('group', 'display_order', 'name')
    list_editable = ('display_order', 'is_active')

    fieldsets = (
        ('Basic Information', {
            'fields': ('group', 'name', 'url', 'icon', 'display_order')
        }),
        ('Visibility Settings', {
            'fields': ('is_active', 'requires_auth', 'required_role', 'show_on_desktop', 'show_on_mobile')
        }),
        ('Time-based Visibility', {
            'fields': ('show_start_time', 'show_end_time', 'show_days'),
            'classes': ('collapse',)
        }),
        ('Metadata', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    readonly_fields = ('created_at', 'updated_at')

    class Media:
        js = ('admin/js/jquery.init.js', 'admin/js/admin/ordering.js')
        css = {
            'all': ('admin/css/ordering.css',)
        }

    def requires_auth_display(self, obj):
        if obj.requires_auth is not None:
            return "Yes" if obj.requires_auth else "No"
        return "Inherit" if obj.group.requires_auth else "No"
    requires_auth_display.short_description = "Requires Auth"

    def visibility_display(self, obj):
        rules = []
        if obj.required_role or obj.group.required_role:
            role = obj.required_role or obj.group.required_role
            rules.append(f"Role: {role}")

        start_time = obj.show_start_time or obj.group.show_start_time
        end_time = obj.show_end_time or obj.group.show_end_time
        if start_time and end_time:
            rules.append(f"Time: {start_time}-{end_time}")

        show_days = obj.show_days or obj.group.show_days
        if show_days:
            day_names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
            days = [day_names[d] for d in show_days if d < len(day_names)]
            rules.append(f"Days: {', '.join(days)}")

        return " | ".join(rules) if rules else "Always visible"
    visibility_display.short_description = "Visibility Rules"

    def preview_link(self, obj):
        return format_html('<a href="{}" target="_blank">🔗</a>', obj.url)
    preview_link.short_description = "Link"


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    """Admin for user notifications."""
    list_display = ('title', 'is_active', 'priority', 'is_public', 'requires_auth_display', 'target_users_count', 'created_at')
    list_filter = ('is_active', 'is_public', 'requires_auth', 'priority', 'created_at')
    search_fields = ('title', 'message')
    ordering = ('-priority', 'display_order', '-created_at')

    fieldsets = (
        ('Content', {
            'fields': ('title', 'message', 'icon')
        }),
        ('Targeting', {
            'fields': ('is_public', 'target_users', 'requires_auth', 'required_role')
        }),
        ('Visibility Settings', {
            'fields': ('is_active', 'priority', 'display_order')
        }),
        ('Time-based Visibility', {
            'fields': ('show_start_date', 'show_end_date', 'show_days'),
            'classes': ('collapse',)
        }),
        ('Metadata', {
            'fields': ('is_read', 'read_at', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    readonly_fields = ('created_at', 'updated_at')
    filter_horizontal = ('target_users',)

    def target_users_count(self, obj):
        if obj.is_public:
            return "All Users"
        return obj.target_users.count()
    target_users_count.short_description = "Target Users"

    def requires_auth_display(self, obj):
        return "Yes" if obj.requires_auth else "No"
    requires_auth_display.short_description = "Requires Auth"


@admin.register(BusinessStatus)
class BusinessStatusAdmin(admin.ModelAdmin):
    """Admin for business status management."""
    list_display = ('name', 'status', 'is_active', 'priority', 'time_range', 'days_display', 'special_date_display')
    list_filter = ('status', 'is_active', 'is_recurring', 'days_of_week')
    search_fields = ('name', 'description')
    ordering = ('-priority', '-created_at')

    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'description', 'status')
        }),
        ('Schedule', {
            'fields': ('start_time', 'end_time', 'days_of_week')
        }),
        ('Special Dates', {
            'fields': ('special_date', 'is_recurring')
        }),
        ('Settings', {
            'fields': ('is_active', 'priority')
        }),
        ('Metadata', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    readonly_fields = ('created_at', 'updated_at')

    def time_range(self, obj):
        if obj.start_time and obj.end_time:
            return f"{obj.start_time} - {obj.end_time}"
        return "All day"
    time_range.short_description = "Time Range"

    def days_display(self, obj):
        if not obj.days_of_week:
            return "All days"
        day_names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        days = [day_names[d] for d in obj.days_of_week if d < len(day_names)]
        return ", ".join(days)
    days_display.short_description = "Days"

    def special_date_display(self, obj):
        if not obj.special_date:
            return "-"
        recurring = " (recurring)" if obj.is_recurring else ""
        return f"{obj.special_date}{recurring}"
    special_date_display.short_description = "Special Date"


# ======================================================
# NAVIGATION PREVIEW VIEW
# ======================================================

class NavigationPreviewAdmin(admin.ModelAdmin):
    """Custom admin view for previewing navigation output."""

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path('navigation-preview/', self.admin_site.admin_view(self.navigation_preview_view), name='navigation_preview'),
        ]
        return custom_urls + urls

    def navigation_preview_view(self, request):
        """Preview navigation as it would appear to users."""
        from django.template import Template, Context
        from django.utils import timezone
        from menu.models import NavGroup, NavItem

        # Get current time for visibility checks
        current_time = timezone.now()
        current_date = current_time.date()

        # Simulate different user contexts
        contexts = [
            {'name': 'Anonymous User', 'user': None, 'device': 'desktop'},
            {'name': 'Authenticated User', 'user': type('MockUser', (), {'is_authenticated': True, 'role': None})(), 'device': 'desktop'},
            {'name': 'Mobile User', 'user': None, 'device': 'mobile'},
        ]

        preview_data = []

        for context in contexts:
            visible_groups = []
            for group in NavGroup.objects.filter(is_active=True).order_by('display_order'):
                visible_items = []
                for item in group.items.filter(is_active=True).order_by('display_order'):
                    if item.is_visible(
                        user=context['user'],
                        current_time=current_time.time(),
                        device=context['device']
                    ):
                        visible_items.append({
                            'name': item.name,
                            'url': item.url,
                            'icon': item.icon,
                        })

                if visible_items:  # Only show groups with visible items
                    visible_groups.append({
                        'name': group.name,
                        'items': visible_items
                    })

            preview_data.append({
                'context': context['name'],
                'groups': visible_groups
            })

        # Render preview template
        template = Template("""
        <!DOCTYPE html>
        <html>
        <head>
            <title>Navigation Preview - Django Admin</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .context { margin-bottom: 30px; border: 1px solid #ddd; padding: 15px; }
                .group { margin-bottom: 15px; }
                .group h3 { margin: 0 0 10px 0; color: #333; }
                .item { display: inline-block; margin: 5px; padding: 8px 12px; background: #f8f9fa; border-radius: 4px; }
                .item a { text-decoration: none; color: #007bff; }
                .icon { margin-right: 5px; }
            </style>
        </head>
        <body>
            <h1>Navigation Preview</h1>
            <p><a href="{% url 'admin:index' %}">← Back to Admin</a></p>

            {% for preview in preview_data %}
            <div class="context">
                <h2>{{ preview.context }}</h2>
                {% for group in preview.groups %}
                <div class="group">
                    <h3>{{ group.name }}</h3>
                    {% for item in group.items %}
                    <div class="item">
                        <a href="{{ item.url }}">
                            <span class="icon">{{ item.icon }}</span>
                            {{ item.name }}
                        </a>
                    </div>
                    {% endfor %}
                </div>
                {% endfor %}
                {% if not preview.groups %}
                <p><em>No navigation items visible for this context.</em></p>
                {% endfor %}
            </div>
            {% endfor %}
        </body>
        </html>
        """)

        context = Context({
            'preview_data': preview_data,
        })

        return self.admin_site.admin_view(lambda r: None)(request) or type('Response', (), {
            'content': template.render(context).encode(),
            'status_code': 200,
            'content_type': 'text/html',
        })()

    def changelist_view(self, request, extra_context=None):
        extra_context = extra_context or {}
        return super().changelist_view(request, extra_context)

