// src/utils/media.js

export const resolveMediaUrl = (path) => {
  if (!path) {
    return null;
  }

  // If already a full URL, return as-is
  if (typeof path === "string" && (path.startsWith("http://") || path.startsWith("https://"))) {
    console.debug("✅ [resolveMediaUrl] Full URL detected:", path);
    return path;
  }

  // Handle non-string paths
  if (typeof path !== "string") {
    console.warn("⚠️ [resolveMediaUrl] path is not a string:", typeof path, path);
    return null;
  }

  // Get Django API base URL (should be http://127.0.0.1:8000)
  const apiBaseUrl = "http://127.0.0.1:8000";
  
  // Ensure path starts with /
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  
  const fullUrl = `${apiBaseUrl}${normalizedPath}`;
  
  console.debug("🔗 [resolveMediaUrl] Resolved:", { 
    input: path, 
    normalized: normalizedPath, 
    apiBase: apiBaseUrl, 
    output: fullUrl 
  });
  
  return fullUrl;
};

