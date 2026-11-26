// ============================================
// CORE TYPES & INTERFACES
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: ResponseMeta;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
  stack?: string;
}

export interface ResponseMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FilterParams {
  [key: string]: string | number | boolean | string[] | undefined;
}

// ============================================
// AUTH TYPES
// ============================================

export interface JwtPayload {
  userId: string;
  email: string;
  roles: string[];
  permissions: string[];
  iat: number;
  exp: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
  deviceId?: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

// ============================================
// USER TYPES
// ============================================

export interface User {
  id: string;
  email: string;
  phone?: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  avatarUrl?: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isActive: boolean;
  preferredLanguage: string;
  preferredCurrency: string;
  roles: Role[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Role {
  id: string;
  name: string;
  displayName: string;
  permissions: Permission[];
}

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
}

export interface UserAddress {
  id: string;
  userId: string;
  type: 'home' | 'work' | 'other';
  label?: string;
  isDefault: boolean;
  recipientName?: string;
  phone?: string;
  city: string;
  subCity?: string;
  neighborhood?: string;
  streetAddress: string;
  buildingName?: string;
  apartmentNumber?: string;
  floorNumber?: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
  deliveryInstructions?: string;
}

// ============================================
// PRODUCT TYPES
// ============================================

export interface Product {
  id: string;
  sku: string;
  barcode?: string;
  name: string;
  nameAr?: string;
  slug: string;
  description?: string;
  descriptionAr?: string;
  shortDescription?: string;
  categoryId: string;
  brandId?: string;
  basePrice: number;
  salePrice?: number;
  costPrice?: number;
  taxRate: number;
  unit: string;
  stockQuantity: number;
  isInStock: boolean;
  isActive: boolean;
  isFeatured: boolean;
  isNew: boolean;
  averageRating: number;
  reviewCount: number;
  images: ProductImage[];
  variants: ProductVariant[];
  tags: string[];
  createdAt: Date;
}

export interface ProductImage {
  id: string;
  productId: string;
  imageUrl: string;
  thumbnailUrl?: string;
  mediumUrl?: string;
  largeUrl?: string;
  altText?: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  name?: string;
  options: Record<string, string>;
  basePrice: number;
  salePrice?: number;
  stockQuantity: number;
  isActive: boolean;
  isDefault: boolean;
  imageUrl?: string;
}

export interface Category {
  id: string;
  parentId?: string;
  name: string;
  nameAr?: string;
  slug: string;
  description?: string;
  icon?: string;
  imageUrl?: string;
  color?: string;
  sortOrder: number;
  isActive: boolean;
  isFeatured: boolean;
  productCount: number;
  children?: Category[];
}

export interface Brand {
  id: string;
  name: string;
  nameAr?: string;
  slug: string;
  logoUrl?: string;
  isActive: boolean;
  productCount: number;
}

// ============================================
// CART TYPES
// ============================================

export interface Cart {
  id: string;
  userId?: string;
  sessionId?: string;
  itemCount: number;
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  total: number;
  couponCode?: string;
  couponDiscount: number;
  items: CartItem[];
}

export interface CartItem {
  id: string;
  cartId: string;
  productId: string;
  variantId?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  discountAmount: number;
  product: Product;
}

// ============================================
// ORDER TYPES
// ============================================

export type OrderStatus = 
  | 'pending' 
  | 'confirmed' 
  | 'processing' 
  | 'picked' 
  | 'packed' 
  | 'shipped' 
  | 'out_for_delivery'
  | 'delivered' 
  | 'cancelled' 
  | 'refunded';

export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded' | 'partially_refunded';

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  itemCount: number;
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  deliveryFee: number;
  total: number;
  currency: string;
  deliveryAddress: UserAddress;
  deliveryMethod: string;
  estimatedDeliveryAt?: Date;
  deliveredAt?: Date;
  driverId?: string;
  items: OrderItem[];
  statusHistory: OrderStatusHistory[];
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  variantId?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  discountAmount: number;
  taxAmount: number;
  productName: string;
  productNameAr?: string;
  productSku: string;
  productImageUrl?: string;
  productSnapshot: Record<string, unknown>;
}

export interface OrderStatusHistory {
  id: string;
  orderId: string;
  status: OrderStatus;
  previousStatus?: OrderStatus;
  notes?: string;
  createdAt: Date;
  createdBy?: string;
}

// ============================================
// PAYMENT TYPES
// ============================================

export interface Payment {
  id: string;
  orderId: string;
  userId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: string;
  provider?: string;
  providerTransactionId?: string;
  cardLastFour?: string;
  cardBrand?: string;
  failureReason?: string;
  processedAt?: Date;
  createdAt: Date;
}

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  holdBalance: number;
  currency: string;
  isActive: boolean;
  lastTransactionAt?: Date;
}

export interface WalletTransaction {
  id: string;
  walletId: string;
  userId: string;
  type: 'credit' | 'debit' | 'hold' | 'release' | 'refund';
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  referenceType?: string;
  referenceId?: string;
  description?: string;
  createdAt: Date;
}

// ============================================
// DELIVERY TYPES
// ============================================

export interface Driver {
  id: string;
  userId: string;
  employeeId?: string;
  licenseNumber?: string;
  vehicleType?: string;
  vehiclePlate?: string;
  currentLatitude?: number;
  currentLongitude?: number;
  isOnline: boolean;
  isAvailable: boolean;
  rating: number;
  totalDeliveries: number;
  totalEarnings: number;
  currentZoneId?: string;
}

export interface LiveTracking {
  id: string;
  orderId: string;
  driverId?: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  speed?: number;
  heading?: number;
  batteryLevel?: number;
  eventType: string;
  createdAt: Date;
}

export interface DeliveryZone {
  id: string;
  name: string;
  nameAr?: string;
  baseFee: number;
  perKmFee: number;
  minOrderForFreeDelivery?: number;
  estimatedDeliveryTimeMin: number;
  isActive: boolean;
  warehouseId?: string;
}

// ============================================
// NOTIFICATION TYPES
// ============================================

export interface Notification {
  id: string;
  userId: string;
  type: string;
  channel: 'in_app' | 'push' | 'email' | 'sms';
  title: string;
  titleAr?: string;
  body: string;
  bodyAr?: string;
  imageUrl?: string;
  actionUrl?: string;
  isRead: boolean;
  readAt?: Date;
  isSent: boolean;
  sentAt?: Date;
  createdAt: Date;
}

// ============================================
// COUPON TYPES
// ============================================

export interface Coupon {
  id: string;
  code: string;
  name?: string;
  description?: string;
  type: 'percentage' | 'fixed' | 'free_shipping' | 'buy_x_get_y';
  value: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  maxUses?: number;
  maxUsesPerUser: number;
  currentUses: number;
  startsAt?: Date;
  expiresAt?: Date;
  isActive: boolean;
  isPublic: boolean;
  appliesTo: 'all' | 'categories' | 'products' | 'brands';
  applicableCategories?: string[];
  applicableProducts?: string[];
  applicableBrands?: string[];
  firstOrderOnly: boolean;
  newUsersOnly: boolean;
}

// ============================================
// SEARCH TYPES
// ============================================

export interface SearchResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  facets?: SearchFacet[];
  suggestions?: string[];
}

export interface SearchFacet {
  field: string;
  values: { value: string; count: number }[];
}

// ============================================
// ANALYTICS TYPES
// ============================================

export interface AnalyticsEvent {
  id: string;
  eventType: string;
  eventName: string;
  userId?: string;
  sessionId?: string;
  properties: Record<string, unknown>;
  deviceType?: string;
  deviceOs?: string;
  deviceBrowser?: string;
  ipAddress?: string;
  country?: string;
  city?: string;
  url?: string;
  createdAt: Date;
}

// ============================================
// CMS TYPES
// ============================================

export interface Banner {
  id: string;
  name: string;
  type: string;
  position: string;
  title?: string;
  titleAr?: string;
  subtitle?: string;
  subtitleAr?: string;
  imageUrl: string;
  mobileImageUrl?: string;
  actionUrl?: string;
  actionText?: string;
  actionTextAr?: string;
  backgroundColor?: string;
  textColor?: string;
  startDate?: Date;
  endDate?: Date;
  isActive: boolean;
  priority: number;
}

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  titleAr?: string;
  content?: string;
  contentAr?: string;
  isActive: boolean;
  isVisibleInFooter: boolean;
  sortOrder: number;
}

// ============================================
// REQUEST/RESPONSE TYPES
// ============================================

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
  token?: string;
}

export interface FileUploadResult {
  url: string;
  thumbnailUrl?: string;
  mediumUrl?: string;
  largeUrl?: string;
  fileName: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
}
