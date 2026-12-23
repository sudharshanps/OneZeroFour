import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import {
  AvailabilityStatus,
  BakeryProduct,
  DEFAULT_PRODUCTS,
  OrderStatus,
  PaymentStatus,
  ProductCategory,
} from '../data/bakery';
import { handleFirestoreError, OperationType } from './firestoreErrors';

export type { OrderStatus, PaymentStatus };

export interface OrderItemPayload {
  productId: string;
  name: string;
  quantity: number;
  size?: string;
  price: number | null;
  notes?: string;
}

export type EnquiryStatus = 'pending' | 'contacted' | 'closed';
export type CakeEnquiryStatus = 'pending' | 'reviewing' | 'quoted' | 'confirmed' | 'closed';
export type ReviewApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerUid: string | null;
  customerName: string;
  customerPhone: string;
  pickupDate: string;
  itemsSummary: string;
  orderItems: OrderItemPayload[];
  specialNotes: string;
  internalNotes: string;
  totalAmount: number | null;
  hasEnquiryItems: boolean;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryRecord {
  id: string;
  customerName: string;
  customerPhone: string;
  enquiryType: 'custom_cake' | 'general' | 'wholesale';
  cakeType: string;
  preferredSize: string;
  pickupDate: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CakeEnquiryRecord {
  id: string;
  customerUid: string | null;
  customerName: string;
  customerPhone: string;
  cakeType: string;
  flavour: string;
  size: string;
  layers: string;
  frosting: string;
  chocolatePreference: string;
  decorationStyle: string;
  customMessage: string;
  referenceImageNote: string;
  pickupDate: string;
  specialInstructions: string;
  status: CakeEnquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewRecord {
  id: string;
  customerUid: string | null;
  customerName: string;
  productId: string;
  productName: string;
  rating: number;
  reviewText: string;
  approvalStatus: ReviewApprovalStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PromotionRecord {
  id: string;
  title: string;
  description: string;
  discountType: 'percentage' | 'flat_paise' | 'bundle';
  discountValue: number;
  active: boolean;
}

export interface InventoryLogRecord {
  id: string;
  productId: string;
  productName: string;
  quantityChange: number;
  reason: string;
  createdAt: string;
}

export interface CustomerProfile {
  fullName: string;
  phone: string;
  email: string;
}

export interface LoyaltyAccountRecord {
  pointsBalance: number;
  lifetimePoints: number;
  updatedAt: string;
}

export interface StorefrontSettings {
  loyaltyEnabled: boolean;
  pointsPerHundredInr: number;
  freshDropsTitle: string;
  freshDropsNote: string;
}

export const DEFAULT_STOREFRONT_SETTINGS: StorefrontSettings = {
  loyaltyEnabled: false,
  pointsPerHundredInr: 5,
  freshDropsTitle: 'Fresh From Our Oven',
  freshDropsNote:
    'Small-batch releases, weekend bakes, and limited items published directly by OneZeroFour. Availability is confirmed via WhatsApp.',
};

function toIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function safeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : `${Date.now()}${Math.floor(Math.random() * 10000)}`;
  return `${prefix}_${rand}`;
}

function generateOrderNumber(): string {
  const stamp = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `OZF-${stamp}-${rand}`;
}

export function slugifyProductId(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return base || safeId('prod');
}

export async function fetchProductsFromFirestore(): Promise<BakeryProduct[]> {
  try {
    const q = query(collection(db, 'products'), orderBy('sortOrder', 'asc'), limit(80));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_PRODUCTS;
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name ?? ''),
        description: String(data.description ?? ''),
        editorialNote: String(data.editorialNote ?? data.description ?? ''),
        category: data.category as Exclude<ProductCategory, 'All'>,
        price: typeof data.price === 'number' ? data.price : null,
        imageUrl: String(data.imageUrl ?? '/src/assets/images/product_sourdough.jpg'),
        imageAlt: String(data.name ?? 'OneZeroFour bakery item'),
        availability: (data.availability ?? 'enquiry') as AvailabilityStatus,
        featured: Boolean(data.featured),
        isFreshDrop: Boolean(data.isFreshDrop),
        dropLabel: data.dropLabel ? String(data.dropLabel) : undefined,
        stockQuantity: typeof data.stockQuantity === 'number' ? data.stockQuantity : null,
        lowStockThreshold: typeof data.lowStockThreshold === 'number' ? data.lowStockThreshold : 5,
        ingredients: data.ingredients ? String(data.ingredients) : undefined,
        allergens: data.allergens ? String(data.allergens) : undefined,
        demoContent: Boolean(data.demoContent),
        craftDetail: String(data.craftDetail ?? ''),
        pairing: String(data.pairing ?? ''),
        sizes: Array.isArray(data.sizes) ? data.sizes.map(String) : [],
        sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
      };
    });
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

export async function saveProductToFirestore(
  product: Omit<BakeryProduct, 'id' | 'imageAlt'> & { id?: string },
  isNew: boolean,
): Promise<string> {
  const id =
    product.id && /^[a-zA-Z0-9_-]+$/.test(product.id)
      ? product.id
      : slugifyProductId(product.name);
  const ref = doc(db, 'products', id);
  const payload = {
    name: product.name.trim().slice(0, 120),
    description: product.description.trim().slice(0, 400),
    editorialNote: (product.editorialNote || product.description).trim().slice(0, 800),
    category: product.category,
    price: typeof product.price === 'number' && !Number.isNaN(product.price) ? product.price : null,
    imageUrl: product.imageUrl.trim().slice(0, 500),
    availability: product.availability,
    featured: Boolean(product.featured),
    isFreshDrop: Boolean(product.isFreshDrop),
    dropLabel: (product.dropLabel || '').trim().slice(0, 60),
    stockQuantity:
      typeof product.stockQuantity === 'number' && Number.isFinite(product.stockQuantity)
        ? Math.max(0, Math.round(product.stockQuantity))
        : null,
    lowStockThreshold:
      typeof product.lowStockThreshold === 'number' && Number.isFinite(product.lowStockThreshold)
        ? Math.max(0, Math.round(product.lowStockThreshold))
        : 5,
    ingredients: (product.ingredients || '').trim().slice(0, 500),
    allergens: (product.allergens || '').trim().slice(0, 300),
    demoContent: Boolean(product.demoContent),
    craftDetail: (product.craftDetail || '').trim().slice(0, 240),
    pairing: (product.pairing || '').trim().slice(0, 240),
    sizes: product.sizes.filter(Boolean).slice(0, 6),
    sortOrder: Number.isFinite(product.sortOrder) ? product.sortOrder : 0,
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    } else {
      await updateDoc(ref, payload);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `products/${id}`);
  }
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function seedDefaultProductsToFirestore(): Promise<number> {
  const existingSnap = await getDocs(query(collection(db, 'products'), limit(100)));
  const existingIds = new Set(existingSnap.docs.map((d) => d.id));
  let count = 0;
  for (const product of DEFAULT_PRODUCTS) {
    if (existingIds.has(product.id)) continue;
    await saveProductToFirestore(
      {
        id: product.id,
        name: product.name,
        description: product.description,
        editorialNote: product.editorialNote,
        category: product.category,
        price: product.price,
        imageUrl: product.imageUrl,
        availability: product.availability,
        featured: product.featured,
        isFreshDrop: product.isFreshDrop,
        dropLabel: product.dropLabel,
        stockQuantity: product.stockQuantity,
        lowStockThreshold: product.lowStockThreshold,
        ingredients: product.ingredients,
        allergens: product.allergens,
        demoContent: product.demoContent,
        craftDetail: product.craftDetail,
        pairing: product.pairing,
        sizes: product.sizes,
        sortOrder: product.sortOrder,
      },
      true,
    );
    count += 1;
  }
  return count;
}

export async function createOrderInFirestore(input: {
  customerUid?: string | null;
  customerName: string;
  customerPhone: string;
  pickupDate: string;
  orderItems: OrderItemPayload[];
  specialNotes?: string;
  totalAmount: number | null;
  hasEnquiryItems: boolean;
}): Promise<{ id: string; orderNumber: string }> {
  const id = safeId('ord');
  const orderNumber = generateOrderNumber();
  const itemsSummary = input.orderItems
    .map((item) => `${item.name}${item.size ? ` (${item.size})` : ''} × ${item.quantity}`)
    .join(', ')
    .slice(0, 1200);

  try {
    await setDoc(doc(db, 'orders', id), {
      orderNumber,
      customerUid: input.customerUid || null,
      customerName: input.customerName.trim().slice(0, 120),
      customerPhone: input.customerPhone.trim().slice(0, 25),
      pickupDate: input.pickupDate.trim().slice(0, 30),
      itemsSummary,
      orderItems: input.orderItems.slice(0, 25),
      specialNotes: (input.specialNotes || '').trim().slice(0, 800),
      internalNotes: '',
      totalAmount:
        typeof input.totalAmount === 'number' && Number.isFinite(input.totalAmount)
          ? input.totalAmount
          : null,
      hasEnquiryItems: Boolean(input.hasEnquiryItems),
      status: 'pending',
      paymentStatus: input.hasEnquiryItems ? 'pending_enquiry' : 'unpaid',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, orderNumber };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${id}`);
  }
}

export async function fetchOrdersForCustomer(uid: string): Promise<OrderRecord[]> {
  try {
    const q = query(
      collection(db, 'orders'),
      where('customerUid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map(mapOrderDoc);
  } catch {
    return [];
  }
}

function mapOrderDoc(d: { id: string; data: () => Record<string, unknown> }): OrderRecord {
  const data = d.data();
  return {
    id: d.id,
    orderNumber: String(data.orderNumber ?? d.id),
    customerUid: data.customerUid ? String(data.customerUid) : null,
    customerName: String(data.customerName ?? ''),
    customerPhone: String(data.customerPhone ?? ''),
    pickupDate: String(data.pickupDate ?? ''),
    itemsSummary: String(data.itemsSummary ?? ''),
    orderItems: Array.isArray(data.orderItems) ? (data.orderItems as OrderItemPayload[]) : [],
    specialNotes: String(data.specialNotes ?? ''),
    internalNotes: String(data.internalNotes ?? ''),
    totalAmount: typeof data.totalAmount === 'number' ? data.totalAmount : null,
    hasEnquiryItems: Boolean(data.hasEnquiryItems),
    status: (data.status ?? 'pending') as OrderStatus,
    paymentStatus: (data.paymentStatus ?? 'pending_enquiry') as PaymentStatus,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

export async function fetchOrdersForAdmin(): Promise<OrderRecord[]> {
  try {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map(mapOrderDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function updateOrderForAdmin(
  orderId: string,
  patch: {
    status?: OrderStatus;
    paymentStatus?: PaymentStatus;
    internalNotes?: string;
  },
): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function createEnquiryInFirestore(input: {
  customerName: string;
  customerPhone: string;
  enquiryType: 'custom_cake' | 'general' | 'wholesale';
  cakeType?: string;
  preferredSize?: string;
  pickupDate?: string;
  message: string;
}): Promise<string> {
  const id = safeId('enq');
  try {
    await setDoc(doc(db, 'enquiries', id), {
      customerName: input.customerName.trim().slice(0, 120),
      customerPhone: input.customerPhone.trim().slice(0, 25),
      enquiryType: input.enquiryType,
      cakeType: (input.cakeType || '').trim().slice(0, 120),
      preferredSize: (input.preferredSize || '').trim().slice(0, 100),
      pickupDate: (input.pickupDate || '').trim().slice(0, 30),
      message: input.message.trim().slice(0, 1200),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `enquiries/${id}`);
  }
}

export async function fetchEnquiriesForAdmin(): Promise<EnquiryRecord[]> {
  try {
    const q = query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        customerName: String(data.customerName ?? ''),
        customerPhone: String(data.customerPhone ?? ''),
        enquiryType: (data.enquiryType ?? 'general') as EnquiryRecord['enquiryType'],
        cakeType: String(data.cakeType ?? ''),
        preferredSize: String(data.preferredSize ?? ''),
        pickupDate: String(data.pickupDate ?? ''),
        message: String(data.message ?? ''),
        status: (data.status ?? 'pending') as EnquiryStatus,
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'enquiries');
  }
}

export async function updateEnquiryStatusInFirestore(
  enquiryId: string,
  status: EnquiryStatus,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `enquiries/${enquiryId}`);
  }
}

// Custom Cake Enquiries
export async function createCakeEnquiryInFirestore(input: {
  customerUid?: string | null;
  customerName: string;
  customerPhone: string;
  cakeType: string;
  flavour: string;
  size: string;
  layers: string;
  frosting: string;
  chocolatePreference: string;
  decorationStyle: string;
  customMessage: string;
  referenceImageNote: string;
  pickupDate: string;
  specialInstructions: string;
}): Promise<string> {
  const id = safeId('cake');
  try {
    await setDoc(doc(db, 'cake_enquiries', id), {
      customerUid: input.customerUid || null,
      customerName: input.customerName.trim().slice(0, 120),
      customerPhone: input.customerPhone.trim().slice(0, 25),
      cakeType: input.cakeType.trim().slice(0, 120),
      flavour: input.flavour.trim().slice(0, 120),
      size: input.size.trim().slice(0, 100),
      layers: input.layers.trim().slice(0, 80),
      frosting: input.frosting.trim().slice(0, 120),
      chocolatePreference: input.chocolatePreference.trim().slice(0, 120),
      decorationStyle: input.decorationStyle.trim().slice(0, 120),
      customMessage: input.customMessage.trim().slice(0, 240),
      referenceImageNote: input.referenceImageNote.trim().slice(0, 300),
      pickupDate: input.pickupDate.trim().slice(0, 30),
      specialInstructions: input.specialInstructions.trim().slice(0, 1000),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `cake_enquiries/${id}`);
  }
}

export async function fetchCakeEnquiriesForAdmin(): Promise<CakeEnquiryRecord[]> {
  try {
    const q = query(collection(db, 'cake_enquiries'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        customerUid: data.customerUid ? String(data.customerUid) : null,
        customerName: String(data.customerName ?? ''),
        customerPhone: String(data.customerPhone ?? ''),
        cakeType: String(data.cakeType ?? ''),
        flavour: String(data.flavour ?? ''),
        size: String(data.size ?? ''),
        layers: String(data.layers ?? ''),
        frosting: String(data.frosting ?? ''),
        chocolatePreference: String(data.chocolatePreference ?? ''),
        decorationStyle: String(data.decorationStyle ?? ''),
        customMessage: String(data.customMessage ?? ''),
        referenceImageNote: String(data.referenceImageNote ?? ''),
        pickupDate: String(data.pickupDate ?? ''),
        specialInstructions: String(data.specialInstructions ?? ''),
        status: (data.status ?? 'pending') as CakeEnquiryStatus,
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'cake_enquiries');
  }
}

export async function updateCakeEnquiryStatus(
  cakeId: string,
  status: CakeEnquiryStatus,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'cake_enquiries', cakeId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `cake_enquiries/${cakeId}`);
  }
}

// Reviews (moderated)
export async function fetchApprovedReviews(): Promise<ReviewRecord[]> {
  try {
    const q = query(
      collection(db, 'reviews'),
      where('approvalStatus', '==', 'approved'),
      orderBy('createdAt', 'desc'),
      limit(20),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        customerUid: data.customerUid ? String(data.customerUid) : null,
        customerName: String(data.customerName ?? ''),
        productId: String(data.productId ?? ''),
        productName: String(data.productName ?? ''),
        rating: Number(data.rating ?? 5),
        reviewText: String(data.reviewText ?? ''),
        approvalStatus: (data.approvalStatus ?? 'approved') as ReviewApprovalStatus,
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch {
    return [];
  }
}

export async function submitReviewForModeration(input: {
  customerUid?: string | null;
  customerName: string;
  productId?: string;
  productName?: string;
  rating: number;
  reviewText: string;
}): Promise<string> {
  const id = safeId('rev');
  try {
    await setDoc(doc(db, 'reviews', id), {
      customerUid: input.customerUid || null,
      customerName: input.customerName.trim().slice(0, 80),
      productId: (input.productId || '').trim().slice(0, 128),
      productName: (input.productName || '').trim().slice(0, 120),
      rating: Math.min(5, Math.max(1, Math.round(input.rating))),
      reviewText: input.reviewText.trim().slice(0, 600),
      approvalStatus: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
  }
}

export async function fetchReviewsForAdmin(): Promise<ReviewRecord[]> {
  try {
    const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        customerUid: data.customerUid ? String(data.customerUid) : null,
        customerName: String(data.customerName ?? ''),
        productId: String(data.productId ?? ''),
        productName: String(data.productName ?? ''),
        rating: Number(data.rating ?? 5),
        reviewText: String(data.reviewText ?? ''),
        approvalStatus: (data.approvalStatus ?? 'pending') as ReviewApprovalStatus,
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function updateReviewApproval(
  reviewId: string,
  approvalStatus: ReviewApprovalStatus,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'reviews', reviewId), {
      approvalStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${reviewId}`);
  }
}

// Customer profile & favourites
export async function saveCustomerProfile(uid: string, profile: CustomerProfile): Promise<void> {
  const ref = doc(db, 'users', uid);
  const existing = await getDoc(ref);
  if (existing.exists()) {
    await updateDoc(ref, {
      fullName: profile.fullName.trim().slice(0, 120),
      phone: profile.phone.trim().slice(0, 25),
      updatedAt: serverTimestamp(),
    });
  } else {
    await setDoc(ref, {
      fullName: profile.fullName.trim().slice(0, 120),
      phone: profile.phone.trim().slice(0, 25),
      email: profile.email.trim().slice(0, 180),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

export async function fetchCustomerProfile(uid: string): Promise<CustomerProfile | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      fullName: String(d.fullName ?? ''),
      phone: String(d.phone ?? ''),
      email: String(d.email ?? ''),
    };
  } catch {
    return null;
  }
}

export async function fetchLoyaltyAccount(uid: string): Promise<LoyaltyAccountRecord | null> {
  try {
    const snap = await getDoc(doc(db, 'loyalty_accounts', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      pointsBalance: Number(d.pointsBalance ?? 0),
      lifetimePoints: Number(d.lifetimePoints ?? 0),
      updatedAt: toIso(d.updatedAt),
    };
  } catch {
    return null;
  }
}

// Inventory logs
export async function logInventoryChange(input: {
  productId: string;
  productName: string;
  newStockQuantity: number;
  quantityChange: number;
  reason: string;
}): Promise<void> {
  const logId = safeId('inv');
  await updateDoc(doc(db, 'products', input.productId), {
    stockQuantity: Math.max(0, Math.round(input.newStockQuantity)),
    availability: input.newStockQuantity <= 0 ? 'sold_out' : 'available',
    updatedAt: serverTimestamp(),
  });
  await setDoc(doc(db, 'inventory_logs', logId), {
    productId: input.productId,
    productName: input.productName.slice(0, 120),
    quantityChange: Math.round(input.quantityChange),
    reason: input.reason.trim().slice(0, 240),
    createdAt: serverTimestamp(),
  });
}

export async function fetchInventoryLogs(): Promise<InventoryLogRecord[]> {
  try {
    const q = query(collection(db, 'inventory_logs'), orderBy('createdAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        productId: String(data.productId ?? ''),
        productName: String(data.productName ?? ''),
        quantityChange: Number(data.quantityChange ?? 0),
        reason: String(data.reason ?? ''),
        createdAt: toIso(data.createdAt),
      };
    });
  } catch {
    return [];
  }
}

// Promotions & settings
export async function fetchPromotions(): Promise<PromotionRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'promotions'), limit(30)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title ?? ''),
        description: String(data.description ?? ''),
        discountType: (data.discountType ?? 'percentage') as PromotionRecord['discountType'],
        discountValue: Number(data.discountValue ?? 0),
        active: Boolean(data.active),
      };
    });
  } catch {
    return [];
  }
}

export async function savePromotion(promo: Omit<PromotionRecord, 'id'> & { id?: string }): Promise<string> {
  const id = promo.id || safeId('promo');
  await setDoc(doc(db, 'promotions', id), {
    title: promo.title.trim().slice(0, 120),
    description: promo.description.trim().slice(0, 400),
    discountType: promo.discountType,
    discountValue: Math.max(0, Math.round(promo.discountValue)),
    active: Boolean(promo.active),
    updatedAt: serverTimestamp(),
  });
  return id;
}

export async function deletePromotion(promoId: string): Promise<void> {
  await deleteDoc(doc(db, 'promotions', promoId));
}

export async function fetchStorefrontSettings(): Promise<StorefrontSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'storefront'));
    if (!snap.exists()) return DEFAULT_STOREFRONT_SETTINGS;
    const d = snap.data();
    return {
      loyaltyEnabled: Boolean(d.loyaltyEnabled),
      pointsPerHundredInr: typeof d.pointsPerHundredInr === 'number' ? d.pointsPerHundredInr : 5,
      freshDropsTitle: String(d.freshDropsTitle ?? DEFAULT_STOREFRONT_SETTINGS.freshDropsTitle),
      freshDropsNote: String(d.freshDropsNote ?? DEFAULT_STOREFRONT_SETTINGS.freshDropsNote),
    };
  } catch {
    return DEFAULT_STOREFRONT_SETTINGS;
  }
}

export async function saveStorefrontSettings(settings: StorefrontSettings): Promise<void> {
  await setDoc(doc(db, 'settings', 'storefront'), {
    ...settings,
    updatedAt: serverTimestamp(),
  });
}

// Award loyalty points safely once per completed+paid order (admin action)
export async function awardLoyaltyPointsForOrder(
  order: OrderRecord,
  pointsPerHundredInr: number,
): Promise<boolean> {
  if (!order.customerUid || order.status !== 'completed' || order.paymentStatus !== 'paid') {
    return false;
  }
  if (!order.totalAmount || order.totalAmount <= 0) return false;
  const txId = `earn_${order.id}`;
  const txRef = doc(db, 'loyalty_transactions', txId);
  const existingTx = await getDoc(txRef);
  if (existingTx.exists()) return false; // duplicate award guard

  const points = Math.floor((order.totalAmount / 100) * pointsPerHundredInr);
  if (points <= 0) return false;

  const acctRef = doc(db, 'loyalty_accounts', order.customerUid);
  const acctSnap = await getDoc(acctRef);
  const prevBalance = acctSnap.exists() ? Number(acctSnap.data().pointsBalance ?? 0) : 0;
  const prevLifetime = acctSnap.exists() ? Number(acctSnap.data().lifetimePoints ?? 0) : 0;

  await setDoc(txRef, {
    customerUid: order.customerUid,
    orderId: order.id,
    points,
    transactionType: 'earn',
    createdAt: serverTimestamp(),
  });
  await setDoc(acctRef, {
    pointsBalance: prevBalance + points,
    lifetimePoints: prevLifetime + points,
    updatedAt: serverTimestamp(),
  });
  return true;
}
