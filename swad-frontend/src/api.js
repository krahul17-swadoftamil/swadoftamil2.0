import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  withCredentials: true, // IMPORTANT for session cart
});

// Get CSRF token from cookie or meta tag
function getCsrfToken() {
  // Try to get from cookie
  const name = 'csrftoken';
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.substring(0, name.length + 1) === (name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

// Add request interceptor to include CSRF token
api.interceptors.request.use(
  config => {
    const csrfToken = getCsrfToken();
    if (csrfToken) {
      config.headers['X-CSRFToken'] = csrfToken;
      console.log("CSRF token added to request");
    }
    const accessToken = localStorage.getItem('access_token');
    if (accessToken) {
      config.headers['Authorization'] = `Bearer ${accessToken}`;
    }

    // Ensure JSON content-type for API requests to avoid accidental form-encoding
    if (!config.headers['Content-Type'] && !config.headers['content-type']) {
      config.headers['Content-Type'] = 'application/json';
    }

    return config;
  },
  error => Promise.reject(error)
);

// Add response interceptor to handle errors better
api.interceptors.response.use(
  response => response,
  error => {
    // Log detailed error information for debugging
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error('API Error Response:', {
        status: error.response.status,
        data: error.response.data,
        headers: error.response.headers,
        config: {
          url: error.config.url,
          method: error.config.method,
        }
      });
    } else if (error.request) {
      // The request was made but no response was received
      console.error('No Response from Server:', {
        request: error.request,
        message: error.message
      });
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('Request Setup Error:', {
        message: error.message
      });
    }
    
    return Promise.reject(error);
  }
);

export default api;

// Domain helpers
export function fetchCombos() {
  return api.get("/menu/combos/").then(res => {
    console.log("🔍 [fetchCombos] Raw API response:", res.data);
    
    // Handle pagination - return results if paginated, otherwise return data
    let data;
    if (Array.isArray(res.data?.results)) {
      data = res.data.results;
      console.log("🔍 [fetchCombos] Detected paginated response, using results array");
    } else if (Array.isArray(res.data)) {
      data = res.data;
      console.log("🔍 [fetchCombos] Detected array response");
    } else {
      data = res.data?.data || [];
      console.log("🔍 [fetchCombos] Using fallback data structure");
    }
    
    // Normalize combos to ensure they have id field
    const normalized = data.map(combo => {
      if (!combo.id && combo.pk) {
        console.warn("🔄 [fetchCombos] Combo missing id, using pk:", combo.pk);
        return { ...combo, id: combo.pk };
      }
      return combo;
    });
    
    console.log(`🔍 [fetchCombos] Returning ${normalized.length} combos`);
    if (normalized.length > 0) {
      console.log("🔍 [fetchCombos] First combo keys:", Object.keys(normalized[0]));
      console.log("🔍 [fetchCombos] First combo:", normalized[0]);
    }
    
    return normalized;
  }).catch(err => {
    console.error("❌ [fetchCombos] Failed to fetch combos:", err);
    return [];
  });
}

export async function fetchPreparedItems() {
  try {
    const res = await api.get("/menu/prepared-items/");
    console.log("🔍 [fetchPreparedItems] Raw API response:", res.data);
    
    // Handle pagination
    let data;
    if (Array.isArray(res.data?.results)) {
      data = res.data.results;
      console.log("🔍 [fetchPreparedItems] Detected paginated response, using results array");
    } else if (Array.isArray(res.data)) {
      data = res.data;
      console.log("🔍 [fetchPreparedItems] Detected array response, count:", data.length);
    } else {
      data = res.data?.data || [];
      console.log("🔍 [fetchPreparedItems] Using fallback data structure");
    }
    
    // Normalize prepared items to ensure they have id field and image
    const normalized = data.map(item => {
      const normalized = !item.id && item.pk ? { ...item, id: item.pk } : item;
      
      // Log EVERY item's image field
      console.log(`[DEBUG-API] Item: ${normalized.name}`, {
        main_image: normalized.main_image,
        has_image: !!normalized.main_image,
        all_fields: Object.keys(normalized)
      });
      
      // Log image field information for debugging
      if (!normalized.main_image && !normalized.image && !normalized.image_url && !normalized.primary_image) {
        console.warn("🖼️ [fetchPreparedItems] Item has no image field:", {
          name: normalized.name,
          id: normalized.id,
          available_fields: Object.keys(normalized),
        });
      }
      
      return normalized;
    });
    
    console.log(`🔍 [fetchPreparedItems] Returning ${normalized.length} items`);
    if (normalized.length > 0) {
      console.log("🔍 [fetchPreparedItems] First item keys:", Object.keys(normalized[0]));
      console.log("🔍 [fetchPreparedItems] First item:", normalized[0]);
    }
    
    return normalized;
  } catch (err) {
    console.error("❌ [fetchPreparedItems] Failed to fetch prepared items:", err);
    return [];
  }
}

export async function fetchSnacks(params = {}) {
  try {
    const res = await api.get("/snacks/snacks/", { params });
    console.log("🔍 [fetchSnacks] Raw API response:", res.data);
    
    // Handle pagination
    let data;
    if (Array.isArray(res.data?.results)) {
      data = res.data.results;
    } else if (Array.isArray(res.data)) {
      data = res.data;
    } else {
      data = res.data?.data || [];
    }
    
    // Normalize snacks to ensure they have id field
    const normalized = data.map(snack => {
      if (!snack.id && snack.pk) {
        console.warn("🔄 [fetchSnacks] Snack missing id, using pk:", snack.pk);
        return { ...snack, id: snack.pk };
      }
      return snack;
    });
    
    console.log(`🔍 [fetchSnacks] Returning ${normalized.length} snacks`);
    if (normalized.length > 0) {
      console.log("🔍 [fetchSnacks] First snack keys:", Object.keys(normalized[0]));
      console.log("🔍 [fetchSnacks] First snack:", normalized[0]);
    }
    
    return normalized;
  } catch (err) {
    console.error("❌ [fetchSnacks] Failed to fetch snacks:", err);
    return [];
  }
}

export async function fetchSnackRegions() {
  try {
    const res = await api.get("/snacks/snacks/regions/");
    return res.data;
  } catch {
    return [];
  }
}

export async function fetchMarketingOffers() {
  try {
    const res = await api.get("/menu/marketing-offers/");
    return res.data;
  } catch {
    return [];
  }
}

export async function fetchStoreStatus() {
  try {
    const res = await api.get("/orders/store_status/");
    return res.data;
  } catch {
    // Fallback to closed state
    return {
      is_open: false,
      accept_orders: false,
      kitchen_active: false,
      message: "Unable to check store status"
    };
  }
}

export function placeOrder(payload) {
  return api.post("/orders/", payload).then(res => res.data);
}
