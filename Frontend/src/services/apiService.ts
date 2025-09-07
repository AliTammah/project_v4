import { API_CONFIG, getApiUrl, getHttpApiUrl } from '../config/api';

// Types for API responses
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  user: {
    id: number;
    username: string;
    email: string;
    fullName: string;
    roleName: string;
    permissions: string[];
  };
  token: string;
  refreshToken: string;
  expiresAt: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
  image?: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  roleName: string;
  permissions: string[];
  isActive: boolean;
  lastLoginAt?: string;
}

// API Service Class
class ApiService {
  private baseUrl: string;
  private httpBaseUrl: string;

  constructor() {
    this.baseUrl = API_CONFIG.BASE_URL;
    this.httpBaseUrl = API_CONFIG.BASE_URL_HTTP;
  }

  // Get stored token
  private getToken(): string | null {
    return localStorage.getItem(API_CONFIG.TOKEN_KEY);
  }

  // Get stored user
  private getUser(): User | null {
    const userStr = localStorage.getItem(API_CONFIG.USER_KEY);
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (error) {
        console.error('Error parsing user from localStorage:', error);
        return null;
      }
    }
    return null;
  }

  // Store token and user
  private storeAuth(token: string, user: User): void {
    localStorage.setItem(API_CONFIG.TOKEN_KEY, token);
    localStorage.setItem(API_CONFIG.USER_KEY, JSON.stringify(user));
  }

  // Clear stored auth data
  private clearAuth(): void {
    localStorage.removeItem(API_CONFIG.TOKEN_KEY);
    localStorage.removeItem(API_CONFIG.USER_KEY);
  }

  // Create headers for authenticated requests
  private getAuthHeaders(): HeadersInit {
    const token = this.getToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  // Generic fetch method with error handling
  private async fetchWithErrorHandling<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...this.getAuthHeaders(),
          ...options.headers,
        },
      });

      // Handle 401 Unauthorized
      if (response.status === 401) {
        this.clearAuth();
        window.location.href = '/login';
        return {
          success: false,
          message: 'انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى',
        };
      }

      // Handle 403 Forbidden
      if (response.status === 403) {
        return {
          success: false,
          message: 'ليس لديك صلاحية للوصول إلى هذا المورد',
        };
      }

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.message || `خطأ في الطلب: ${response.status}`,
          error: data.error,
        };
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      console.error('API Request Error:', error);
      return {
        success: false,
        message: 'خطأ في الاتصال بالخادم',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Improved fallback logic - try HTTP first since it's more reliable
  private async fetchWithFallback<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    // Try HTTP first (more reliable in development)
    const httpUrl = getHttpApiUrl(endpoint);
    const httpResult = await this.fetchWithErrorHandling<T>(httpUrl, options);
    
    // If HTTP succeeds, return it
    if (httpResult.success) {
      return httpResult;
    }
    
    // If HTTP fails and it's a connection error, try HTTPS as fallback
    if (!httpResult.success && (httpResult.error?.includes('network') || httpResult.error?.includes('ERR_CONNECTION_REFUSED'))) {
      console.warn('HTTP failed, trying HTTPS fallback');
      const httpsUrl = getApiUrl(endpoint);
      return this.fetchWithErrorHandling<T>(httpsUrl, options);
    }
    
    return httpResult;
  }

  // Authentication Methods
  async login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    const result = await this.fetchWithFallback<LoginResponse>(
      API_CONFIG.ENDPOINTS.AUTH.LOGIN,
      {
        method: 'POST',
        body: JSON.stringify(credentials),
      }
    );

    if (result.success && result.data) {
      // Store authentication data
      this.storeAuth(result.data.token, result.data.user);
    }

    return result;
  }

  async register(userData: RegisterRequest): Promise<ApiResponse> {
    return this.fetchWithFallback(
      API_CONFIG.ENDPOINTS.AUTH.REGISTER,
      {
        method: 'POST',
        body: JSON.stringify(userData),
      }
    );
  }

  async logout(): Promise<ApiResponse> {
    const result = await this.fetchWithFallback(
      API_CONFIG.ENDPOINTS.AUTH.LOGOUT,
      {
        method: 'POST',
      }
    );

    // Clear auth data regardless of API response
    this.clearAuth();
    return result;
  }

  async getCurrentUser(): Promise<ApiResponse<{ user: User }>> {
    return this.fetchWithFallback<{ user: User }>(
      API_CONFIG.ENDPOINTS.AUTH.ME
    );
  }

  async refreshToken(): Promise<ApiResponse<{ token: string; expiresAt: string }>> {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      return {
        success: false,
        message: 'لا يوجد refresh token',
      };
    }

    const result = await this.fetchWithFallback<{ token: string; expiresAt: string }>(
      API_CONFIG.ENDPOINTS.AUTH.REFRESH_TOKEN,
      {
        method: 'POST',
        body: JSON.stringify(refreshToken),
      }
    );

    if (result.success && result.data) {
      // Update stored token
      localStorage.setItem(API_CONFIG.TOKEN_KEY, result.data.token);
    }

    return result;
  }

  async validateToken(): Promise<ApiResponse<{
    isValid: boolean;
    isExpired: boolean;
    expirationDate: string;
    message: string;
  }>> {
    const token = this.getToken();
    if (!token) {
      return {
        success: false,
        message: 'لا يوجد token',
      };
    }

    return this.fetchWithFallback(
      API_CONFIG.ENDPOINTS.AUTH.VALIDATE_TOKEN,
      {
        method: 'POST',
        body: JSON.stringify(token),
      }
    );
  }

  // Generic API methods for protected endpoints
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.fetchWithFallback<T>(endpoint);
  }

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.fetchWithFallback<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.fetchWithFallback<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.fetchWithFallback<T>(endpoint, {
      method: 'DELETE',
    });
  }

  // Utility methods
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getCurrentUserFromStorage(): User | null {
    return this.getUser();
  }

  // Check if user has specific permission
  hasPermission(permission: string): boolean {
    const user = this.getUser();
    return user?.permissions?.includes(permission) || false;
  }

  // Check if user has specific role
  hasRole(role: string): boolean {
    const user = this.getUser();
    return user?.roleName === role;
  }
}

// Create and export singleton instance
export const apiService = new ApiService();

// Export types
export type { LoginRequest, LoginResponse, RegisterRequest, User };