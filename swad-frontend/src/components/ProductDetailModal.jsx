import { useEffect, useState, useMemo } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import { useCart } from "../context/CartContext";
import { resolveMediaUrl } from "../utils/media";
import { useTheme } from "../context/ThemeContext";
import { generateComboAIText } from "../utils/comboAI";
import { ingredientWhyAI } from "../utils/ingredientAI";
import { ChevronDown, ChevronRight } from "lucide-react";
import api from "../api";

/* ================= ICONS ================= */
import {
  ChefHat,
  Wheat,
  Leaf,
  Droplets,
  Candy,
  Milk,
  TreePalm,
  Carrot,
  Coffee,
  Users,
  Star,
  Utensils,
  Cookie,
  Banana
} from "lucide-react";

/* ================= BUSINESS LOGIC HELPERS ================= */
const getFoodIcon = (itemName) => {
  const name = (itemName || '').toLowerCase();
  if (name.includes('idli')) return ChefHat;
  if (name.includes('dosa')) return ChefHat;
  if (name.includes('sambar') || name.includes('rasam')) return ChefHat;
  if (name.includes('chutney')) return ChefHat;
  if (name.includes('murukku') || name.includes('mixture')) return Cookie;
  if (name.includes('sweet')) return Candy;
  if (name.includes('coffee') || name.includes('tea')) return Coffee;
  return Utensils; // Default food icon
};

const getIngredientIcon = (ingredientName) => {
  const name = (ingredientName || '').toLowerCase();
  if (name.includes('rice')) return Wheat;
  if (name.includes('urad') || name.includes('dal')) return Wheat;
  if (name.includes('wheat') || name.includes('flour')) return Wheat;
  if (name.includes('oil')) return Droplets;
  if (name.includes('salt')) return Droplets;
  if (name.includes('sugar')) return Candy;
  if (name.includes('milk')) return Milk;
  if (name.includes('coconut')) return TreePalm;
  if (name.includes('chili') || name.includes('pepper')) return Leaf;
  if (name.includes('onion')) return Carrot;
  if (name.includes('tomato')) return Carrot;
  if (name.includes('garlic')) return Carrot;
  if (name.includes('ginger')) return Carrot;
  if (name.includes('cumin') || name.includes('jeera')) return Leaf;
  if (name.includes('turmeric')) return Leaf;
  if (name.includes('coriander')) return Leaf;
  return Carrot; // Default vegetable icon
};

const getIngredientWhy = (group) => {
  return ingredientWhyAI(group.name, product.ai_language) || 'Prepared fresh using traditional methods';
};

const getPortionExplanation = (item, quantity, unit, allItems) => {
  const itemName = (item.display_text || '').toLowerCase();
  const qtyNum = Math.round(parseFloat(quantity));
  
  // Count idlis and dosas in the combo
  const idliCount = allItems.filter(i => 
    (i.display_text || '').toLowerCase().includes('idli')
  ).reduce((sum, i) => sum + Math.round(parseFloat(i.quantity || i.display_quantity || 0)), 0);
  
  const dosaCount = allItems.filter(i => 
    (i.display_text || '').toLowerCase().includes('dosa')
  ).reduce((sum, i) => sum + Math.round(parseFloat(i.quantity || i.display_quantity || 0)), 0);
  
  const totalMainItems = idliCount + dosaCount;
  
  if (itemName.includes('sambar')) {
    if (totalMainItems > 0) {
      return `${qtyNum} ml sambar is ideal for ${totalMainItems} ${totalMainItems === 1 ? 'idli/dosa' : 'idlis/dosas'}.`;
    }
    return `${qtyNum} ml sambar provides the perfect balance of spice and comfort.`;
  }
  
  if (itemName.includes('chutney')) {
    if (totalMainItems > 0) {
      return `${qtyNum} g ${itemName} complements ${totalMainItems} ${totalMainItems === 1 ? 'idli/dosa' : 'idlis/dosas'} perfectly.`;
    }
    return `${qtyNum} g ${itemName} adds the perfect tangy contrast.`;
  }
  
  if (itemName.includes('idli')) {
    return `${qtyNum} ${qtyNum === 1 ? 'piece' : 'pieces'} of steamed idli is a satisfying, healthy start to your day.`;
  }
  
  if (itemName.includes('dosa')) {
    return `${qtyNum} ${qtyNum === 1 ? 'dosa' : 'dosas'} delivers that perfect crispy exterior with soft interior.`;
  }
  
  return `${qtyNum} ${unit} of ${item.display_text} is thoughtfully portioned for the best experience.`;
};

/* ======================================================
   Modern ProductDetailModal — Fresh & Vibrant Design
   Features:
   • Vibrant gradient backgrounds
   • Modern card-based layout
   • Enhanced visual hierarchy
   • Smooth micro-interactions
   • Improved image handling
====================================================== */

export default function ProductDetailModal({
  product,
  onClose,
  isAuthenticated = false,
  onRequireAuth = () => {},
}) {
  const { addCombo, addSnack, addItem, openCheckout, total } = useCart();
  const { theme } = useTheme();
  const reduceMotion = useReducedMotion();

  // Theme-aware colors
  const colors = {
    background: theme === 'dark' ? '#0f0d0a' : '#f8f3ea',
    card: theme === 'dark' ? '#15120d' : '#fffdf8',
    text: theme === 'dark' ? '#f5f2ed' : '#1f1a14',
    textSecondary: theme === 'dark' ? '#b8a999' : '#6b5f52',
    border: theme === 'dark' ? 'rgba(255, 235, 205, 0.12)' : 'rgba(158, 120, 84, 0.2)',
    accent: '#d97706'
  };

  const FALLBACK_IMAGE = "/assets/placeholder-combo.jpg";

  const [qty, setQty] = useState(1);
  const [showSnackPicker, setShowSnackPicker] = useState(false);
  const [addingRecommendations, setAddingRecommendations] = useState(new Set());
  const [lowStockIngredients, setLowStockIngredients] = useState(new Set());
  const [snacks, setSnacks] = useState([]);

  // Grouped UI state
  const [uiState, setUiState] = useState({
    showDetails: false,
    showAllRecommendations: false,
    showAllIngredients: false,
    showingPortionInfo: null,
    showingWhy: null
  });

  useEffect(() => {
    console.log("MODAL PRODUCT:", product);
  }, [product]);

  useEffect(() => {
    console.log("COMBO FROM API:", product);
  }, [product]);

  /* ================= ESC CLOSE ================= */
  useEffect(() => {
    const esc = (e) => {
      if (e.key === "Escape") {
        if (showSnackPicker) {
          setShowSnackPicker(false);
        } else {
          onClose?.();
        }
      }
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose, showSnackPicker]);

  /* ================= RESET STATE ON PRODUCT CHANGE ================= */
  useEffect(() => {
    setUiState(prev => ({
      ...prev,
      showDetails: false,
      showingWhy: null,
      showingPortionInfo: null
    }));
    setUiState(prev => ({
      ...prev,
      showAllRecommendations: false,
      showAllIngredients: false
    }));
  }, [product?.id]);

  /* ================= FETCH LOW STOCK INGREDIENTS ================= */
  useEffect(() => {
    const fetchLowStockIngredients = async () => {
      try {
        const response = await api.get("/ingredients/low_stock/");
        const lowStockNames = new Set(response.data.results.map(ing => ing.name.toLowerCase()));
        setLowStockIngredients(lowStockNames);
      } catch (error) {
        console.warn("Failed to fetch low stock ingredients:", error);
      }
    };

    fetchLowStockIngredients();
  }, []);

  /* ================= FETCH SNACKS ================= */
  useEffect(() => {
    const fetchSnacks = async () => {
      try {
        const response = await api.get("/snacks/snacks/");
        setSnacks(response.data.results || []);
      } catch (error) {
        console.warn("Failed to fetch snacks:", error);
        setSnacks([]);
      }
    };

    if (showSnackPicker && snacks.length === 0) {
      fetchSnacks();
    }
  }, [showSnackPicker, snacks.length]);

  if (!product || typeof product !== 'object') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'linear-gradient(to bottom right, #1b150f, #0f0d0a)' }}>
        <div className="w-full max-w-md glass rounded-3xl p-6 text-center shadow-2xl"
             style={{ 
               backgroundColor: theme === 'dark' ? 'rgba(18, 24, 33, 0.95)' : 'rgba(255, 255, 255, 0.95)',
               backdropFilter: 'blur(20px)',
               border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`
             }}>
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-title-sm font-bold mb-2"
              style={{ color: colors.text }}>Product Not Available</h2>
          <p className="mb-4"
             style={{ color: colors.textSecondary }}>This product information could not be loaded.</p>
          <button
            onClick={onClose}
            className="px-6 py-3 rounded-xl font-semibold transition-all duration-200"
            style={{ backgroundColor: theme === 'dark' ? 'rgba(22, 30, 43, 0.2)' : 'rgba(0,0,0,0.1)', color: colors.text, borderColor: colors.border }}
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const isCombo = Array.isArray(product.items);

  /* ================= IMAGE ================= */
  const image = useMemo(() => {
    if (!product) return null;

    const raw =
      product.image_url ||
      product.primary_image ||
      product.image ||
      (product.images?.[0]?.image ?? null);

    return resolveMediaUrl(raw);
  }, [product]);

  /* ================= DATA ================= */
  const title = product.name || "Combo";
  const serves = product.serve_persons || product.serves || null;

  /* ================= PRICING CALCULATIONS ================= */
  const getPricing = (product, qty) => {
    const unitPrice = Math.round(Number(product.unit_price || product.selling_price || 0));
    const totalPrice = Math.round(Number(product.total_price || (product.selling_price || 0) * qty));
    return { unitPrice, totalPrice };
  };

  const { unitPrice, totalPrice } = getPricing(product, qty);

  const getTimeContext = () => {
  const now = new Date();
  const hour = now.getHours();
  return {
    isMorning: hour >= 6 && hour < 12,
    isAfternoon: hour >= 12 && hour < 17,
    isEvening: hour >= 17,
    hour
  };
};

const getComboContext = (combo) => {
  const comboName = (combo?.name || '').toLowerCase();
  const hasIdli = comboName.includes('idli') || (combo?.items && Array.isArray(combo.items) && combo.items.some(item =>
    (item.prepared_item_name || '').toLowerCase().includes('idli')
  ));
  const hasDosa = comboName.includes('dosa') || (combo?.items && Array.isArray(combo.items) && combo.items.some(item =>
    (item.prepared_item_name || '').toLowerCase().includes('dosa')
  ));
  const isFamilySize = combo?.serve_persons >= 3;

  return { hasIdli, hasDosa, isFamilySize, comboName };
};

const getStockContext = (lowStockIngredients) => {
  return (ingredientName) => {
    const name = ingredientName.toLowerCase();
    return lowStockIngredients.has(name);
  };
};

/* ================= RECOMMENDATION RULES ================= */
const recommendationRules = [
  // Morning rules
  {
    condition: ({ timeContext }) => timeContext.isMorning,
    recommendations: [
      {
        id: 'extra-sambar',
        name: 'Extra Sambar',
        description: '100ml • Perfect for sharing',
        price: 25,
        icon: ChefHat,
        category: 'sauce',
        ingredients: ['vegetables', 'spices']
      },
      {
        id: 'extra-idli',
        name: 'Extra Idli',
        description: '2 pieces • Steamed rice cakes',
        price: 30,
        icon: ChefHat,
        category: 'item',
        ingredients: ['rice', 'urad dal']
      }
    ]
  },
  // Evening rules for family size
  {
    condition: ({ timeContext, comboContext }) => timeContext.isEvening && comboContext.isFamilySize,
    recommendations: [
      {
        id: 'banana-chips',
        name: 'Banana Chips',
        description: 'Handmade • Evening snack',
        price: 45,
        icon: Banana,
        category: 'snack',
        ingredients: ['banana', 'oil']
      }
    ]
  },
  // Evening snacks
  {
    condition: ({ timeContext }) => timeContext.isEvening,
    recommendations: [
      {
        id: 'murukku',
        name: 'Murukku',
        description: 'Crispy snack • Traditional',
        price: 35,
        icon: Cookie,
        category: 'snack',
        ingredients: ['rice flour', 'oil']
      }
    ]
  },
  // Idli combos - stock aware
  {
    condition: ({ comboContext }) => comboContext.hasIdli,
    recommendations: ({ stockContext }) => [
      {
        id: 'extra-sambar',
        name: 'Extra Sambar',
        description: '100ml • Perfect for sharing',
        price: 25,
        icon: ChefHat,
        category: 'sauce',
        ingredients: ['vegetables', 'spices']
      },
      // Prefer alternatives if coconut is low stock
      ...(stockContext('coconut') ? (
        !stockContext('tomato') ? [{
          id: 'extra-chutney',
          name: 'Extra Tomato Chutney',
          description: '50g • Spicy & tangy',
          price: 15,
          icon: ChefHat,
          category: 'sauce',
          ingredients: ['tomato', 'spices']
        }] : !stockContext('peanut') ? [{
          id: 'peanut-chutney',
          name: 'Extra Peanut Chutney',
          description: '50g • Rich & nutty',
          price: 18,
          icon: ChefHat,
          category: 'sauce',
          ingredients: ['peanut', 'spices']
        }] : []
      ) : [{
        id: 'extra-chutney',
        name: 'Extra Coconut Chutney',
        description: '50g • Traditional recipe',
        price: 15,
        icon: TreePalm,
        category: 'sauce',
        ingredients: ['coconut', 'spices']
      }])
    ]
  },
  // Dosa combos - similar logic
  {
    condition: ({ comboContext }) => comboContext.hasDosa,
    recommendations: ({ stockContext }) => [
      {
        id: 'extra-sambar',
        name: 'Extra Sambar',
        description: '100ml • Perfect for sharing',
        price: 25,
        icon: ChefHat,
        category: 'sauce',
        ingredients: ['vegetables', 'spices']
      },
      // Same logic for dosa combos
      ...(stockContext('coconut') ? (
        !stockContext('tomato') ? [{
          id: 'extra-chutney',
          name: 'Extra Tomato Chutney',
          description: '50g • Spicy & tangy',
          price: 15,
          icon: ChefHat,
          category: 'sauce',
          ingredients: ['tomato', 'spices']
        }] : []
      ) : [{
        id: 'extra-chutney',
        name: 'Extra Tomato Chutney',
        description: '50g • Spicy & tangy',
        price: 15,
        icon: ChefHat,
        category: 'sauce',
        ingredients: ['tomato', 'spices']
      }])
    ]
  }
];

const buildRecommendations = (timeContext, comboContext, stockContext, showAll = false) => {
  // Afternoon = nothing, keep clean
  if (timeContext.isAfternoon) return [];

  const recommendations = [];
  const addedIds = new Set();

  const addRecommendation = (rec) => {
    if (!addedIds.has(rec.id)) {
      recommendations.push(rec);
      addedIds.add(rec.id);
    }
  };

  // Apply rules
  recommendationRules.forEach(rule => {
    const context = { timeContext, comboContext, stockContext };
    if (rule.condition(context)) {
      const recs = typeof rule.recommendations === 'function' 
        ? rule.recommendations(context) 
        : rule.recommendations;
      recs.forEach(addRecommendation);
    }
  });

  // Always include one snack option if not evening and not already added
  if (!recommendations.some(r => r.category === 'snack')) {
    addRecommendation({
      id: 'murukku',
      name: 'Murukku',
      description: 'Crispy snack • Traditional',
      price: 35,
      icon: Cookie,
      category: 'snack',
      ingredients: ['rice flour', 'oil']
    });
  }

  // Add more recommendations when expanded
  if (showAll) {
    // Additional sauces
    if (!addedIds.has('extra-coconut-chutney')) {
      addRecommendation({
        id: 'extra-coconut-chutney',
        name: 'Extra Coconut Chutney',
        description: '50g • Creamy & fresh',
        price: 15,
        icon: TreePalm,
        category: 'sauce',
        ingredients: ['coconut', 'spices']
      });
    }

    if (!addedIds.has('peanut-chutney')) {
      addRecommendation({
        id: 'peanut-chutney',
        name: 'Extra Peanut Chutney',
        description: '50g • Rich & nutty',
        price: 18,
        icon: ChefHat,
        category: 'sauce',
        ingredients: ['peanut', 'spices']
      });
    }

    // Additional snacks
    addRecommendation({
      id: 'mixture',
      name: 'Mixture',
      description: 'Savory snack mix • Traditional',
      price: 40,
      icon: Cookie,
      category: 'snack',
      ingredients: ['lentils', 'spices']
    });

    addRecommendation({
      id: 'sweet-mixture',
      name: 'Sweet Mixture',
      description: 'Festive snack • Perfect finish',
      price: 45,
      icon: Candy,
      category: 'snack',
      ingredients: ['sugar', 'nuts']
    });

    // Beverages
    addRecommendation({
      id: 'filter-coffee',
      name: 'South Indian Filter Coffee',
      description: '200ml • Traditional brew',
      price: 35,
      icon: Coffee,
      category: 'beverage',
      ingredients: ['coffee', 'milk']
    });

    addRecommendation({
      id: 'masala-tea',
      name: 'Masala Tea',
      description: '200ml • Spiced & aromatic',
      price: 25,
      icon: Coffee,
      category: 'beverage',
      ingredients: ['tea', 'spices']
    });
  }

  return showAll ? recommendations : recommendations.slice(0, 3);
};

  const getComplementaryRecommendations = (combo, showAll = false) => {
    try {
      const timeContext = getTimeContext();
      const comboContext = getComboContext(combo);
      const stockContext = getStockContext(lowStockIngredients);

      return buildRecommendations(timeContext, comboContext, stockContext, showAll);
    } catch (error) {
      console.warn('Error generating recommendations:', error);
      return [];
    }
  };

/* ================= GROUPED INGREDIENT DISPLAY ================= */
const getPreparationStyle = (item) => {
  // Use Django's prepared_item_name if available
  if (item.prepared_item_name) {
    return item.prepared_item_name;
  }
  
  // Fallback to existing logic
  const name = (item.display_text || item.snack_name || '').toLowerCase();
  if (name.includes('sambar')) return 'Traditional Style';
  if (name.includes('coconut') && name.includes('chutney')) return 'Fresh Ground';
  if (name.includes('tomato') && name.includes('chutney')) return 'Slow Cooked';
  if (name.includes('peanut') && name.includes('chutney')) return 'Roasted & Ground';
  if (name.includes('idli')) return 'Steamed Rice Cakes';
  if (name.includes('dosa')) return 'Crispy Fermented';
  return 'House Special';
};

const getGroupedIngredients = (combo) => {
  try {
    if (!combo?.items || !Array.isArray(combo.items)) return [];

    const groups = [];

    // Process each item in the combo
    combo.items.forEach((item) => {
      if (!item || !item.recipe || !Array.isArray(item.recipe) || item.recipe.length === 0) return;

      const itemName = item.display_text || item.snack_name || '';
      if (!itemName) return;

      const preparationStyle = getPreparationStyle(item);

      // Collect unique ingredients for this preparation
      const ingredients = [];
      item.recipe.forEach((recipeItem) => {
        if (!recipeItem || !recipeItem.ingredient_name) return;
        
        const ingredientName = recipeItem.ingredient_name;
        // Skip common repetitive ingredients like oil, water, salt
        if (!['oil', 'water', 'salt', 'water ', 'oil ', 'salt '].some(skip =>
          ingredientName.toLowerCase().includes(skip)
        )) {
          ingredients.push({
            name: ingredientName,
            icon: getIngredientIcon(ingredientName)
          });
        }
      });

      if (ingredients.length > 0) {
        groups.push({
          title: itemName,
          subtitle: preparationStyle,
          why_text: item.why_text,
          ingredients: ingredients.slice(0, 6) // Limit to 6 ingredients per group
        });
      }
    });

    return groups;
  } catch (error) {
    console.warn('Error processing grouped ingredients:', error);
    return [];
  }
};

  const groupedIngredients = useMemo(() => getGroupedIngredients(product), [product]);
  const recommendations = useMemo(() => getComplementaryRecommendations(product, uiState.showAllRecommendations), [product, uiState.showAllRecommendations, lowStockIngredients]);
  const handleAddRecommendation = async (recommendation) => {
    // Show adding effect
    setAddingRecommendations(prev => new Set(prev).add(recommendation.id));
    
    // Create a mock item object for the recommendation
    const mockItem = {
      id: recommendation.id,
      name: recommendation.name,
      selling_price: recommendation.price,
      image: null, // No image for now
    };
    
    // Add based on category
    if (recommendation.category === 'snack') {
      addSnack(mockItem, 1);
    } else {
      addItem(mockItem, 1);
    }
    
    // Remove adding effect after a short delay
    setTimeout(() => {
      setAddingRecommendations(prev => {
        const newSet = new Set(prev);
        newSet.delete(recommendation.id);
        return newSet;
      });
    }, 1000);
  };

  /* ================= ADD ACTION ================= */
  const handleAdd = () => {
    addCombo(product, qty);
    openCheckout();
    onClose?.();
  };

  /* ================= ENHANCED MOTION ================= */
  const animations = {
    modal: reduceMotion
      ? {}
      : {
          hidden: { opacity: 0, scale: 0.95, y: 20 },
          visible: {
            opacity: 1,
            scale: 1,
            y: 0,
            transition: {
              type: "spring",
              damping: 25,
              stiffness: 300,
              staggerChildren: 0.1
            }
          },
          exit: { opacity: 0, scale: 0.95, y: 10 }
        },
    content: reduceMotion
      ? {}
      : {
          hidden: { opacity: 0, y: 20 },
          visible: { opacity: 1, y: 0 }
        }
  };

  return (
    <>
      <motion.div
        className="fixed inset-x-0 top-16 bottom-0 z-50 glass flex items-center justify-center p-4 md:p-6 lg:p-8"
        style={{ backgroundColor: theme === 'dark' ? 'rgba(11, 15, 20, 0.6)' : 'rgba(246, 247, 251, 0.8)' }}
        onClick={onClose}
        variants={animations.modal}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        <motion.div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg md:max-w-2xl lg:max-w-4xl xl:max-w-5xl rounded-2xl md:rounded-3xl overflow-hidden max-h-[90vh] md:max-h-[85vh] lg:max-h-[80vh] min-h-[600px] md:min-h-[700px] flex flex-col"
          style={{ 
            backgroundColor: colors.card, 
            borderColor: colors.border,
            boxShadow: theme === 'dark' 
              ? '0 12px 24px rgba(0,0,0,0.4)' 
              : '0 10px 30px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)'
          }}
          variants={animations.content}
        >
          {(() => {
            // Handle potential errors in data processing
            const safeGroupedIngredients = groupedIngredients || [];
            const safeProduct = product || {};
            const safeUnitPrice = unitPrice || 0;
            const safeTotalPrice = totalPrice || 0;

            return (
              <>
                {/* ================= PREMIUM HERO SECTION ================= */}
                <div className="relative">
                  {/* HERO IMAGE WITH LOADING STATE */}
                  <div className="relative aspect-[4/3] md:aspect-[16/9] lg:aspect-[16/8] overflow-hidden"
                       style={{ background: theme === 'dark' ? 'linear-gradient(to bottom right, #0B0F14, #121821)' : 'linear-gradient(to bottom right, #F6F7FB, #FFFFFF)' }}>
                    {(image || FALLBACK_IMAGE) && (
                      <motion.img
                        src={image || FALLBACK_IMAGE}
                        alt={title}
                        className="w-full h-full object-cover"
                        initial={{ scale: 1.05, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.5 }}
                      />
                    )}

                    {/* MODERN GRADIENT OVERLAYS */}
                      <div className="absolute inset-0"
                           style={{ background: theme === 'dark' ? 'linear-gradient(to top, rgba(0, 0, 0, 0.3), transparent, transparent)' : 'linear-gradient(to top, rgba(255, 255, 255, 0.3), transparent, transparent)' }} />
                      <div className="absolute inset-0"
                           style={{ background: theme === 'dark' ? 'linear-gradient(to right, rgba(0, 0, 0, 0.2), transparent, rgba(0, 0, 0, 0.2))' : 'linear-gradient(to right, rgba(255, 255, 255, 0.2), transparent, rgba(255, 255, 255, 0.2))' }} />

                      {/* MODERN CLOSE BUTTON */}
                      <motion.button
                        onClick={onClose}
                        className="absolute top-6 right-6 backdrop-blur-md hover:bg-opacity-30 text-foreground rounded-full w-12 h-12 flex items-center justify-center transition-all duration-300"
                        style={{ 
                          backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)', 
                          borderColor: colors.border,
                          boxShadow: theme === 'dark' 
                            ? '0 12px 24px rgba(0,0,0,0.4)' 
                            : '0 10px 30px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)'
                        }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </motion.button>

                      {/* MODERN BADGE */}
                      <div className="absolute top-6 left-6">
                        <motion.div
                          className="absolute top-6 left-6 px-4 py-2 rounded-full text-meta-sm font-semibold"
                          style={{ 
                            backgroundColor: 'rgba(217, 119, 6, 0.1)', 
                            borderColor: 'rgba(217, 119, 6, 0.3)', 
                            color: '#d97706',
                            boxShadow: theme === 'dark' 
                              ? '0 12px 24px rgba(0,0,0,0.4)' 
                              : '0 10px 30px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)'
                          }}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.3 }}
                        >
                          ✨ Fresh Today
                        </motion.div>
                      </div>
                    </div>

                    {/* TITLE SECTION - FLOATING DESIGN */}
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <motion.div
                        className="glass rounded-2xl p-4 shadow-xl mx-2 border"
                        style={{
                          background:
                            theme === 'dark'
                              ? 'linear-gradient(to bottom right, rgba(18,24,33,0.9), rgba(11,15,20,0.9))'
                              : 'linear-gradient(to bottom right, rgba(255,255,255,0.9), rgba(246,247,251,0.9))',
                          backdropFilter: 'blur(16px)',
                          borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
                        }}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                      >
                        <h1 className="text-title-sm font-inter font-semibold mb-2"
                            style={{ color: colors.text }}>{title}</h1>
                        <div className="flex items-center gap-3 text-body-sm font-inter font-normal mb-2"
                             style={{ color: theme === 'dark' ? '#9AA4B2' : '#6B7280' }}>
                          {serves && (
                            <div className="flex items-center gap-1">
                              <Users className="w-4 h-4" style={{ color: theme === 'dark' ? '#9AA4B2' : '#6B7280' }} />
                              <span className="font-medium">Serves {serves}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4" style={{ color: '#d97706' }} />
                            <span className="font-medium" style={{ color: '#d97706' }}>Prepared fresh today</span>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  </div>

                  {/* ================= PREMIUM CONTENT SECTION ================= */}
                  <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 md:px-6 lg:px-8 pb-6 pt-20 relative"
                       style={{
                         scrollbarWidth: 'thin',
                         scrollbarColor: theme === 'dark' ? 'rgba(154, 162, 178, 0.3) rgba(255, 255, 255, 0.05)' : 'rgba(156, 163, 175, 0.3) transparent'
                       }}>
                    {/* SCROLL INDICATOR */}
                    <div className="absolute bottom-0 left-0 right-0 h-6 pointer-events-none z-10"
                         style={{ background: 'linear-gradient(to top, rgba(255, 255, 255, 0.2), transparent)' }}></div>

                    {/* ================= HEADER SECTION (Price + Serve) ================= */}
                    <header className="space-y-2 mb-8">
                      <h1 className="text-title-sm font-inter font-semibold"
                          style={{ color: colors.text }}>
                        {product.name}
                      </h1>

                      <div className="mt-3 text-body-sm font-inter font-normal leading-relaxed"
                           style={{ color: colors.textSecondary }}>
                        {generateComboAIText(product)}
                      </div>

                      <p className="text-body-sm font-inter font-normal"
                         style={{ color: colors.textSecondary }}>
                        Serves {product.serve_persons} • Authentic Tamil Breakfast
                      </p>

                      <div className="flex items-center gap-3">
                        <span className="text-title font-inter font-bold"
                              style={{ color: '#d97706' }}>
                          ₹{product.selling_price}
                        </span>
                        <span className="text-body-sm font-inter font-normal"
                              style={{ color: '#9AA4B2' }}>per combo</span>
                      </div>
                    </header>

                    {/* ================= OFFER / BADGE SECTION ================= */}
                    {product.offer && (
                      <div className="badge-glow inline-flex items-center gap-2 px-3 py-1 rounded-full text-meta-sm font-medium">
                        🎉 {product.offer}
                      </div>
                    )}

                    {/* PRICE DISPLAY - PROMINENT */}
                    <motion.div
                      className="text-center mb-8"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.5 }}
                    >
                      <div className="text-title font-inter font-bold mb-1"
                           style={{ color: '#d97706' }}>₹{unitPrice}</div>
                      <div className="text-body-sm font-inter font-normal"
                           style={{ color: theme === 'dark' ? '#9AA4B2' : '#6B7280' }}>per serving</div>
                    </motion.div>

                    {/* WHAT'S INCLUDED - ELEGANT CARDS */}
                    {isCombo && (
                      <motion.div
                        className="mb-8"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                      >
                        <h3 className="text-section-sm font-inter font-semibold mb-4 flex items-center gap-2"
                            style={{ color: colors.text }}>
                          <span className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: theme === 'dark' ? '#9AA4B2' : '#6B7280' }}></span>
                          What's in your box
                        </h3>
                        <div className="space-y-3">
                          {product.items
                            .filter((item) => item.display_text)
                            .map((item, index) => {
                              const quantity = item.display_quantity || item.quantity;
                              const unit = item.unit;
                              let quantityDisplay = '';

                              if (quantity && unit) {
                                if (unit === 'pcs') {
                                  const qtyNum = Math.round(parseFloat(quantity));
                                  quantityDisplay = `${qtyNum} pcs`;
                                } else {
                                  const qtyNum = Math.round(parseFloat(quantity));
                                  quantityDisplay = `${qtyNum} ${unit}`;
                                }
                              }

                              return (
                                <motion.div
                                  key={index}
                                  className="glass rounded-xl md:rounded-2xl p-5 md:p-6 lg:p-7 min-h-[120px] md:min-h-[140px] hover:translate-y-[-2px] hover:transition-all hover:duration-250 hover:ease-out active:scale-[0.98] transition-all duration-200 border"
                                  style={{ 
                                    background:
                                      theme === 'dark'
                                        ? 'linear-gradient(to bottom right, rgba(18,24,33,0.9), rgba(11,15,20,0.9))'
                                        : 'linear-gradient(to bottom right, rgba(255,255,255,0.9), rgba(246,247,251,0.9))',
                                    backdropFilter: 'blur(12px)',
                                    borderColor: colors.border,
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                                  }}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.7 + index * 0.1 }}
                                  whileHover={{ scale: 1.02 }}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                      <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                                            style={{ backgroundColor: 'rgba(217, 119, 6, 0.1)' }}>
                                        {(() => {
                                          const IconComponent = getFoodIcon(item.snack_name || item.display_text);
                                          return <IconComponent className="w-6 h-6" style={{ color: '#d97706' }} />;
                                        })()}
                                      </div>
                                      <div>
                                        <div className="font-inter font-semibold"
                                             style={{ color: colors.text }}>{item.display_text}</div>
                                        <div className="text-body-sm font-inter font-normal"
                                             style={{ color: colors.textSecondary }}>Fresh & authentic</div>
                                      </div>
                                    </div>
                                    {quantityDisplay && (
                                      <div className="flex items-center gap-2">
                                        <motion.div
                                          className="px-3 py-1 border rounded-full text-meta-sm font-semibold"
                                          style={{ backgroundColor: 'rgba(217, 119, 6, 0.1)', borderColor: 'rgba(217, 119, 6, 0.2)', color: '#d97706' }}
                                          whileHover={{ scale: 1.05 }}
                                        >
                                          {quantityDisplay}
                                        </motion.div>
                                        <motion.button
                                          onClick={() =>
                                            setUiState(prev => ({
                                              ...prev,
                                              showingPortionInfo: prev.showingPortionInfo === index ? null : index
                                            }))
                                          }
                                          className="
                                            w-8 h-8
                                            rounded-full
                                            flex items-center justify-center
                                            border
                                            transition-all
                                          "
                                          style={{
                                            backgroundColor:
                                              theme === 'dark'
                                                ? 'rgba(217,119,6,0.12)'
                                                : 'rgba(217,119,6,0.08)',
                                            borderColor:
                                              theme === 'dark'
                                                ? 'rgba(217,119,6,0.35)'
                                                : 'rgba(217,119,6,0.25)',
                                            color: '#d97706'
                                          }}
                                          animate={{
                                            scale: uiState.showingPortionInfo === index ? [1, 1.1, 1] : 1
                                          }}
                                          whileHover={{ scale: 1.15 }}
                                          whileTap={{ scale: 0.9 }}
                                          aria-label="Why this portion"
                                        >
                                          <span className="text-xs font-bold">i</span>
                                        </motion.button>
                                      </div>
                                    )}
                                  </div>

                                  {/* PORTION EXPLANATION TOOLTIP */}
                                  <AnimatePresence>
                                    {uiState.showingPortionInfo === index && (
                                      <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="mt-3 p-3 rounded-lg"
                                        style={{ backgroundColor: 'rgba(217, 119, 6, 0.05)', borderColor: 'rgba(217, 119, 6, 0.1)' }}
                                      >
                                        <p className="text-body-sm font-inter font-medium"
                                           style={{ color: '#d97706' }}>
                                          {getPortionExplanation(item, quantity, unit, product.items)}
                                        </p>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </motion.div>
                              );
                            })}
                        </div>
                      </motion.div>
                    )}

                    {/* SMART RECOMMENDATIONS */}
                    {recommendations.length > 0 && (
                      <motion.div
                        className="mb-8"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 }}
                      >
                        <h3 className="text-section-sm font-inter font-semibold mb-4 flex items-center gap-2"
                            style={{ color: colors.text }}>
                          <Star className="w-5 h-5" style={{ color: colors.accent }} />
                          Recommended with this combo
                        </h3>
                        <div className="grid grid-cols-1 gap-3">
                          {recommendations.slice(0, 3).map((rec, index) => {
                            const isAdding = addingRecommendations.has(rec.id);
                            return (
                              <motion.div
                                key={rec.id}
                                className="glass rounded-xl md:rounded-2xl p-4 md:p-5 lg:p-6 min-h-[100px] md:min-h-[120px] hover:translate-y-[-2px] hover:transition-all hover:duration-250 hover:ease-out active:scale-[0.98] transition-all duration-200 border"
                                style={{ 
                                  background:
                                    theme === 'dark'
                                      ? 'linear-gradient(to bottom right, rgba(18,24,33,0.9), rgba(11,15,20,0.9))'
                                      : 'linear-gradient(to bottom right, rgba(255,255,255,0.9), rgba(246,247,251,0.9))',
                                  backdropFilter: 'blur(12px)',
                                  borderColor: colors.border,
                                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                                }}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.9 + index * 0.1 }}
                                whileHover={{ scale: 1.02 }}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    {(() => {
                                      const IconComponent = rec.icon;
                                      return <IconComponent className="w-5 h-5" style={{ color: theme === 'dark' ? '#9AA4B2' : '#6B7280' }} />;
                                    })()}
                                    <div>
                                      <div className="font-inter font-semibold"
                                           style={{ color: colors.text }}>{rec.name}</div>
                                      <div className="text-body-sm font-inter font-normal"
                                           style={{ color: colors.textSecondary }}>{rec.description}</div>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <div className="text-section font-inter font-bold"
                                         style={{ color: colors.accent }}>₹{rec.price}</div>
                                    <motion.button
                                      onClick={() => handleAddRecommendation(rec)}
                                      disabled={isAdding}
                                      className="px-4 py-2 text-foreground text-meta-sm font-semibold rounded-lg transition-all duration-200 disabled:opacity-50"
                                      style={{ backgroundColor: 'rgba(107, 114, 128, 0.1)', borderColor: 'rgba(107, 114, 128, 0.2)' }}
                                      whileHover={{ scale: 1.05, backgroundColor: 'rgba(107, 114, 128, 0.2)' }}
                                      whileTap={{ scale: 0.95 }}
                                    >
                                      {isAdding ? (
                                        <div className="flex items-center gap-2">
                                          <div className="w-3 h-3 border border-gray-400/30 border-t-gray-600 rounded-full animate-spin"></div>
                                          Adding...
                                        </div>
                                      ) : (
                                        '+ Add'
                                      )}
                                    </motion.button>
                                  </div>
                                </div>
                              </motion.div>
                            );
                          })}

                          {/* Expandable additional recommendations */}
                          <AnimatePresence>
                            {uiState.showAllRecommendations && recommendations.length > 3 && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3, ease: "easeInOut" }}
                                className="overflow-hidden"
                              >
                                {recommendations.slice(3).map((rec, index) => {
                                  const isAdding = addingRecommendations.has(rec.id);
                                  return (
                                    <motion.div
                                      key={rec.id}
                                      className="glass rounded-xl md:rounded-2xl p-4 md:p-5 lg:p-6 mb-3 min-h-[100px] md:min-h-[120px] hover:translate-y-[-2px] hover:transition-all hover:duration-250 hover:ease-out active:scale-[0.98] transition-all duration-200 border"
                                      style={{ 
                                        background:
                                          theme === 'dark'
                                            ? 'linear-gradient(to bottom right, rgba(18,24,33,0.9), rgba(11,15,20,0.9))'
                                            : 'linear-gradient(to bottom right, rgba(255,255,255,0.9), rgba(246,247,251,0.9))',
                                        backdropFilter: 'blur(12px)',
                                        borderColor: colors.border,
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                                      }}
                                      initial={{ opacity: 0, y: 20 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: index * 0.1 }}
                                      whileHover={{ scale: 1.02 }}
                                    >
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                          {(() => {
                                            const IconComponent = rec.icon;
                                            return <IconComponent className="w-5 h-5" style={{ color: theme === 'dark' ? '#9AA4B2' : '#6B7280' }} />;
                                          })()}
                                          <div>
                                            <div className="font-inter font-semibold text-foreground">{rec.name}</div>
                                            <div className="text-body-sm font-inter font-normal text-muted">{rec.description}</div>
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                          <div className="text-section font-inter font-bold text-accent">₹{rec.price}</div>
                                          <motion.button
                                            onClick={() => handleAddRecommendation(rec)}
                                            disabled={isAdding}
                                            className="px-4 py-2 text-foreground text-meta-sm font-semibold rounded-lg transition-all duration-200 disabled:opacity-50"
                                            style={{ backgroundColor: 'rgba(107, 114, 128, 0.1)', borderColor: 'rgba(107, 114, 128, 0.2)' }}
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                          >
                                            {isAdding ? (
                                              <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 border border-gray-400/30 border-t-gray-600 rounded-full animate-spin"></div>
                                                Adding...
                                              </div>
                                            ) : (
                                              '+ Add'
                                            )}
                                          </motion.button>
                                        </div>
                                      </div>
                                    </motion.div>
                                  );
                                })}
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* Expand/Collapse Button */}
                          {recommendations.length > 3 && (
                            <motion.button
                              onClick={() => setUiState(prev => ({ ...prev, showAllRecommendations: !prev.showAllRecommendations }))}
                              className="w-full mt-2 py-3 px-4 font-semibold rounded-xl transition-all duration-300 flex items-center justify-center gap-2"
                              style={{ background: 'linear-gradient(to right, rgba(217, 119, 6, 0.1), rgba(217, 119, 6, 0.1))', borderColor: 'rgba(217, 119, 6, 0.2)', color: '#d97706' }}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 1.2 }}
                            >
                              <motion.span
                                animate={{ rotate: uiState.showAllRecommendations ? 180 : 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                ▼
                              </motion.span>
                              {uiState.showAllRecommendations ? 'Show fewer options' : `View ${recommendations.length - 3} more add-ons`}
                            </motion.button>
                          )}
                        </div>
                      </motion.div>
                    )}

                    {/* INGREDIENT TRANSPARENCY SECTION */}
                    <motion.div
                      className="mb-8"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.0 }}
                    >
                      <motion.button
                        onClick={() => setUiState(prev => ({ ...prev, showDetails: !prev.showDetails }))}
                          className="w-full rounded-xl md:rounded-2xl p-4 md:p-5 lg:p-6 transition-all duration-300 min-h-[100px] md:min-h-[120px]"
                          style={{ 
                            background: theme === 'dark' ? 'linear-gradient(to right, #161E2B, #121821)' : 'linear-gradient(to right, #F6F7FB, #FFFFFF)', 
                            borderColor: colors.border,
                            boxShadow: theme === 'dark' 
                              ? '0 12px 24px rgba(0,0,0,0.4)' 
                              : '0 10px 30px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)'
                          }}
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full flex items-center justify-center"
                                   style={{ backgroundColor: theme === 'dark' ? 'rgba(217, 119, 6, 0.2)' : 'rgba(217, 119, 6, 0.1)' }}>
                                <Leaf className="w-5 h-5" style={{ color: theme === 'dark' ? '#9AA4B2' : '#6B7280' }} />
                              </div>
                              <div>
                                <div className="font-inter font-semibold"
                                     style={{ color: colors.text }}>See what's inside</div>
                                <div className="text-body-sm font-inter font-normal"
                                     style={{ color: colors.textSecondary }}>Fresh ingredients & traditional recipes</div>
                              </div>
                            </div>
                          <motion.div
                            animate={{ rotate: uiState.showDetails ? 180 : 0 }}
                            transition={{ duration: 0.3 }}
                          >
                            <svg className="w-5 h-5 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </motion.div>
                        </div>
                      </motion.button>

                      {/* COLLAPSIBLE INGREDIENT DETAILS */}
                      <AnimatePresence>
                        {uiState.showDetails && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.4, ease: "easeInOut" }}
                            className="mt-4 overflow-hidden"
                          >
                            <div className="glass rounded-xl md:rounded-2xl p-4 md:p-6 lg:p-8 border"
                                 style={{ 
                                   background:
                                     theme === 'dark'
                                       ? 'linear-gradient(to bottom right, rgba(18,24,33,0.9), rgba(11,15,20,0.9))'
                                       : 'linear-gradient(to bottom right, rgba(255,255,255,0.9), rgba(246,247,251,0.9))',
                                   backdropFilter: 'blur(16px)',
                                   borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)'
                                 }}>
                              {/* DESCRIPTION */}
                              {product.description && (
                                <div className="mb-6">
                                  <h4 className="font-inter font-semibold mb-2"
                                      style={{ color: colors.text }}>About this combo</h4>
                                  <p className="text-body-sm font-inter font-normal leading-relaxed"
                                     style={{ color: colors.textSecondary }}>{product.description}</p>
                                </div>
                              )}

                              {/* INGREDIENT BREAKDOWN */}
                              {groupedIngredients.length > 0 ? (
                                <div>
                                  <h4 className="font-inter font-semibold mb-4"
                                      style={{ color: colors.text }}>Made with fresh ingredients</h4>

                                  {isAuthenticated ? (
                                    // FULL INGREDIENT TRANSPARENCY - AUTHENTICATED USERS
                                    <div className="space-y-4">
                                      {groupedIngredients.map((group, index) => (
                                        <motion.div
                                          key={index}
                                            className="rounded-lg md:rounded-xl lg:rounded-2xl p-4 md:p-5 lg:p-6 min-h-[100px] md:min-h-[120px]"
                                            style={{
                                              background:
                                                theme === 'dark'
                                                  ? 'linear-gradient(to bottom right, rgba(18,24,33,0.95), rgba(11,15,20,0.95))'
                                                  : 'linear-gradient(to bottom right, rgba(255,255,255,0.9), rgba(246,247,251,0.9))',
                                              borderColor: colors.border
                                            }}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                          >
                                            <div className="flex items-center justify-between mb-3">
                                              <div>
                                                <div className="font-inter font-semibold"
                                                     style={{ color: '#d97706' }}>{group.title}</div>
                                                <div className="text-body-sm font-inter font-normal"
                                                     style={{ color: theme === 'dark' ? '#9AA4B2' : '#6B7280' }}>{group.subtitle}</div>
                                              </div>
                                              <motion.button
                                                onClick={() => setUiState(prev => ({ ...prev, showingWhy: prev.showingWhy === index ? null : index }))}
                                                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                                                style={{ backgroundColor: 'rgba(217, 119, 6, 0.1)', color: '#d97706' }}
                                            >
                                              ⓘ
                                            </motion.button>
                                          </div>

                                          {/* WHY EXPLANATION */}
                                          <AnimatePresence>
                                            {uiState.showingWhy === index && (
                                              <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="mb-3 p-3 rounded-md"
                                                style={{ backgroundColor: 'rgba(217, 119, 6, 0.05)', borderColor: 'rgba(217, 119, 6, 0.1)' }}
                                              >
                                                <p className="text-sm font-inter font-medium"
                                                   style={{ color: '#d97706' }}>
                                                  {getIngredientWhy(group)}
                                                </p>
                                              </motion.div>
                                            )}
                                          </AnimatePresence>

                                          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                            {(uiState.showAllIngredients ? group.ingredients : group.ingredients.slice(0, 3)).map((ingredient, ingIndex) => (
                                              <motion.div
                                                key={ingIndex}
                                                className="flex items-center gap-2 text-sm rounded-lg p-1.5"
                                                style={{
                                                  backgroundColor:
                                                    theme === 'dark'
                                                      ? 'rgba(255,255,255,0.08)'
                                                      : 'rgba(0,0,0,0.04)'
                                                }}
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: (index * 0.1) + (ingIndex * 0.05) }}
                                              >
                                                {(() => {
                                                  const IconComponent = ingredient.icon;
                                                  return <IconComponent className="w-4 h-4" style={{ color: theme === 'dark' ? '#FDBA74' : '#d97706' }} />;
                                                })()}
                                                <span className="font-inter font-normal"
                                                      style={{
                                                        color: theme === 'dark' ? '#E5E7EB' : '#374151'
                                                      }}>{ingredient.name}</span>
                                              </motion.div>
                                            ))}
                                          </div>

                                          {/* SHOW MORE INGREDIENTS BUTTON */}
                                          {group.ingredients.length > 3 && (
                                            <motion.button
                                              onClick={() => setUiState(prev => ({ ...prev, showAllIngredients: !prev.showAllIngredients }))}
                                              className="w-full mt-3 py-2 px-3 text-foreground text-body-sm font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
                                              style={{ backgroundColor: 'rgba(107, 114, 128, 0.1)', borderColor: 'rgba(107, 114, 128, 0.2)' }}
                                              whileHover={{ scale: 1.02 }}
                                              whileTap={{ scale: 0.98 }}
                                            >
                                              <motion.span
                                                animate={{ rotate: uiState.showAllIngredients ? 180 : 0 }}
                                                transition={{ duration: 0.2 }}
                                              >
                                                ▼
                                              </motion.span>
                                              {uiState.showAllIngredients ? 'Show fewer ingredients' : `+${group.ingredients.length - 3} more ingredients`}
                                            </motion.button>
                                          )}
                                        </motion.div>
                                      ))}
                                    </div>
                                  ) : (
                                    // INGREDIENT TRANSPARENCY GATE - UNAUTHENTICATED USERS
                                    <div className="text-center space-y-4 py-6">
                                      <div className="text-4xl mb-4">🔍</div>
                                      <div className="space-y-2">
                                        <h4 className="font-inter font-semibold"
                                            style={{ color: colors.text }}>
                                          Unlock ingredient transparency
                                        </h4>
                                        <p className="text-sm font-inter font-normal"
                                           style={{ color: colors.textSecondary }}>
                                          See exactly what's in your breakfast - from farm to plate
                                        </p>
                                      </div>
                                      <motion.button
                                        onClick={onRequireAuth}
                                        className="w-full py-3 px-6 rounded-xl text-sm font-semibold text-accent-foreground hover:bg-opacity-90 transition-all duration-200"
                                        style={{ 
                                          backgroundColor: '#d97706',
                                          boxShadow: theme === 'dark' 
                                            ? '0 12px 24px rgba(0,0,0,0.4)' 
                                            : '0 10px 30px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)'
                                        }}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                      >
                                        Continue with Google
                                      </motion.button>
                                    </div>
                                  )}
                                </div>
                              ) : (
                                // FALLBACK WHEN NO RECIPE DATA AVAILABLE
                                <div className="text-center space-y-4 py-6">
                                  <div className="text-4xl mb-4">👨‍🍳</div>
                                  <div className="space-y-2">
                                    <h4 className="font-inter font-semibold"
                                        style={{ color: colors.text }}>
                                      Traditional South Indian Recipe
                                    </h4>
                                    <p className="text-sm font-inter font-normal"
                                       style={{ color: colors.textSecondary }}>
                                      Each item is carefully prepared using time-honored techniques and the finest fresh ingredients from local markets.
                                    </p>
                                  </div>
                                </div>
                              )}

                              {/* ASSURANCES */}
                              <div className="flex flex-wrap gap-3 mt-6 pt-4"
                                   style={{ borderTopColor: 'rgba(255,255,255,0.08)' }}>
                                <div className="flex items-center gap-2 text-xs rounded-full px-3 py-1"
                                     style={{ color: '#d97706', backgroundColor: 'rgba(217, 119, 6, 0.1)' }}>
                                  <span style={{ color: '#d97706' }}>✓</span>
                                  <span>Fresh today</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs rounded-full px-3 py-1"
                                     style={{ color: '#d97706', backgroundColor: 'rgba(217, 119, 6, 0.1)' }}>
                                  <span style={{ color: '#d97706' }}>✓</span>
                                  <span>Exact quantity</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs rounded-full px-3 py-1"
                                     style={{ color: '#d97706', backgroundColor: 'rgba(217, 119, 6, 0.1)' }}>
                                  <span style={{ color: '#d97706' }}>✓</span>
                                  <span>No substitutions</span>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>

                    {/* QUANTITY CONTROLS & CART TOTAL */}
                    <motion.div
                      className="space-y-4"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.1 }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 rounded-xl md:rounded-2xl p-2 md:p-3 min-h-[60px] md:min-h-[70px] hover:translate-y-[-2px] hover:transition-all hover:duration-250 hover:ease-out active:scale-[0.98] transition-all duration-200"
                             style={{ 
                               background: theme === 'dark' ? 'linear-gradient(to right, #161E2B, #121821)' : 'linear-gradient(to right, #F6F7FB, #FFFFFF)', 
                               borderColor: colors.border,
                               boxShadow: theme === 'dark' 
                                 ? '0 12px 24px rgba(0,0,0,0.4)' 
                                 : '0 10px 30px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)'
                             }}>
                          <motion.button
                            onClick={() => setQty((q) => Math.max(1, q - 1))}
                            className="w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl flex items-center justify-center text-lg font-semibold transition-colors"
                            style={{ color: theme === 'dark' ? '#F1F5F9' : '#0F172A' }}
                            whileHover={{ scale: 1.05, backgroundColor: theme === 'dark' ? 'rgba(217, 119, 6, 0.2)' : 'rgba(217, 119, 6, 0.1)' }}
                            whileTap={{ scale: 0.95 }}
                          >
                            −
                          </motion.button>
                          <span className="w-12 md:w-16 text-center font-inter font-bold text-lg md:text-xl"
                                style={{ color: theme === 'dark' ? '#F1F5F9' : '#0F172A' }}>{qty}</span>
                          <motion.button
                            onClick={() => setQty((q) => q + 1)}
                            className="w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl flex items-center justify-center text-lg font-semibold transition-colors"
                            style={{ color: theme === 'dark' ? '#F1F5F9' : '#0F172A' }}
                            whileHover={{ scale: 1.05, backgroundColor: theme === 'dark' ? 'rgba(217, 119, 6, 0.2)' : 'rgba(217, 119, 6, 0.1)' }}
                            whileTap={{ scale: 0.95 }}
                          >
                            +
                          </motion.button>
                        </div>

                        {total > 0 && (
                          <div className="rounded-xl md:rounded-2xl px-4 md:px-6 py-3 md:py-4 min-h-[60px] md:min-h-[70px] flex flex-col justify-center hover:translate-y-[-2px] hover:transition-all hover:duration-250 hover:ease-out active:scale-[0.98] transition-all duration-200"
                               style={{ 
                                 backgroundColor: theme === 'dark' ? 'rgba(217, 119, 6, 0.2)' : 'rgba(217, 119, 6, 0.1)', 
                                 borderColor: theme === 'dark' ? 'rgba(217, 119, 6, 0.3)' : 'rgba(217, 119, 6, 0.2)',
                                 boxShadow: theme === 'dark' 
                                   ? '0 12px 24px rgba(0,0,0,0.4)' 
                                   : '0 10px 30px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)'
                               }}>
                            <div className="text-sm font-inter font-normal"
                                 style={{ color: colors.textSecondary }}>Cart total</div>
                            <div className="font-inter font-bold text-lg md:text-xl"
                                 style={{ color: colors.accent }}>₹{total}</div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </div>

                  {/* ================= STICKY BOTTOM CTA ================= */}
                  <motion.div
                    className="flex-shrink-0 sticky bottom-0 p-4 md:p-6 lg:p-8"
                    style={{ 
                      backgroundColor: theme === 'dark' ? 'rgba(11, 15, 20, 0.98)' : 'rgba(251, 250, 247, 0.98)',
                      boxShadow: '0 -8px 30px rgba(0,0,0,0.15)',
                      borderTop: `1px solid ${colors.border}`
                    }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.2 }}
                  >
                    <motion.button
                      onClick={handleAdd}
                      className="btn btn-primary w-full font-bold text-section-sm md:text-section"
                      whileHover={{ scale: 1.02, y: -1 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center justify-center gap-2">
                        <span className="font-inter font-semibold">Add to Cart</span>
                        <span className="text-xl">•</span>
                        <span className="font-inter font-bold">₹{totalPrice}</span>
                      </div>
                    </motion.button>
                  </motion.div>
                </>
              );
          })()}
        </motion.div>
      </motion.div>

      {/* ================= SNACK PICKER MODAL ================= */}
      <AnimatePresence>
        {showSnackPicker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-16 bottom-0 z-50 glass flex items-end sm:items-center justify-center"
            style={{ backgroundColor: theme === 'dark' ? 'rgba(11, 15, 20, 0.6)' : 'rgba(246, 247, 251, 0.8)' }}
            onClick={() => setShowSnackPicker(false)}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              className="
                w-full sm:max-w-3xl
                rounded-t-2xl md:rounded-t-3xl sm:rounded-2xl
                overflow-hidden flex flex-col
              "
              style={{ backgroundColor: colors.card }}
            >
            {/* ================= HEADER ================= */}
            <div className="flex items-center justify-between p-4"
                 style={{ borderBottomColor: 'rgba(0,0,0,0.06)' }}>
              <h3 className="text-lg font-inter font-semibold"
                  style={{ color: '#111827' }}>
                Add snacks
              </h3>
              <button
                onClick={() => setShowSnackPicker(false)}
                className="hover:text-text"
                style={{ color: colors.textSecondary }}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* ================= CONTENT ================= */}
            <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-4 overflow-y-auto">
              {snacks.length === 0 ? (
                <div className="col-span-full text-center text-muted text-sm">
                  Loading snacks...
                </div>
              ) : (
                snacks.map((snack) => {
                  const image = resolveMediaUrl(snack.image);
                  const price = Number(snack.selling_price || 0);

                  return (
                    <div
                      key={snack.id}
                      className="
                        relative rounded-xl
                        overflow-hidden flex flex-col
                      "
                      style={{ 
                        backgroundColor: colors.card, 
                        borderColor: colors.border,
                        boxShadow: theme === 'dark' 
                          ? '0 12px 24px rgba(0,0,0,0.4)' 
                          : '0 10px 30px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)'
                      }}
                    >
                      {/* IMAGE */}
                      <div className="h-28 flex items-center justify-center bg-card/5">
                        {image && (
                          <img
                            src={image}
                            alt={snack.name}
                            className="max-h-full p-2 object-contain"
                          />
                        )}
                      </div>

                      {/* INFO */}
                      <div className="p-3 flex flex-col justify-between">
                        <div>
                          <div className="text-sm font-inter font-semibold"
                               style={{ color: '#111827' }}>
                            {snack.name}
                          </div>
                          <div className="text-xs font-inter font-normal"
                               style={{ color: theme === 'dark' ? '#9AA4B2' : '#6B7280' }}>
                            ₹{price}
                          </div>
                        </div>

                        <button
                          onClick={() => addSnack(snack)}
                          disabled={!snack.in_stock}
                          className="mt-2 w-full text-sm"
                          style={{ backgroundColor: snack.in_stock ? '#d97706' : 'rgba(0,0,0,0.1)', color: snack.in_stock ? '#FFFFFF' : (theme === 'dark' ? '#9AA4B2' : '#6B7280') }}
                        >
                          {snack.in_stock ? "Add" : "Out of stock"}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* ================= FOOTER ================= */}
            <div className="p-3 text-xs font-inter font-normal text-center"
                 style={{ borderTopColor: 'rgba(0,0,0,0.06)', color: theme === 'dark' ? '#9AA4B2' : '#6B7280' }}>
              Snacks are optional add-ons · Do not affect combo contents
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
