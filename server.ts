import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Load Firebase client config (public non-secret identifiers) for Firestore REST proxy
const firebaseConfigPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
const firebaseConfig = fs.existsSync(firebaseConfigPath)
  ? (JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf8')) as {
      projectId: string;
      firestoreDatabaseId: string;
      apiKey: string;
    })
  : null;

const FIRESTORE_DOC_PREFIX = firebaseConfig
  ? `projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents`
  : '';
const FIRESTORE_BASE = FIRESTORE_DOC_PREFIX
  ? `https://firestore.googleapis.com/v1/${FIRESTORE_DOC_PREFIX}`
  : '';

// Allowed CORS origins configured through environment variables (comma-separated)
// Never uses wildcard '*' on authenticated routes.
const DEFAULT_DEV_ORIGINS = ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:3000'];
const ALLOWED_ORIGINS = new Set(
  [
    ...DEFAULT_DEV_ORIGINS,
    ...(process.env.APP_URL ? [process.env.APP_URL] : []),
    ...(process.env.ALLOWED_ORIGINS || '').split(','),
  ]
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean),
);

const CATEGORIES = [
  { id: 'artisan-bread', name: 'Artisan Bread', displayOrder: 1 },
  { id: 'sourdough', name: 'Sourdough', displayOrder: 2 },
  { id: 'cakes', name: 'Cakes', displayOrder: 3 },
  { id: 'chocolate-desserts', name: 'Chocolate Desserts', displayOrder: 4 },
  { id: 'croissants', name: 'Croissants', displayOrder: 5 },
  { id: 'viennoiserie', name: 'Viennoiserie', displayOrder: 6 },
  { id: 'cookies-brownies', name: 'Cookies and Brownies', displayOrder: 7 },
  { id: 'cheesecakes', name: 'Cheesecakes', displayOrder: 8 },
  { id: 'seasonal-specials', name: 'Seasonal Specials', displayOrder: 9 },
  { id: 'weekend-specials', name: 'Weekend Specials', displayOrder: 10 },
];

const CATEGORY_ENUM = z.enum([
  'Artisan Bread',
  'Sourdough',
  'Cakes',
  'Chocolate Desserts',
  'Croissants',
  'Viennoiserie',
  'Cookies and Brownies',
  'Cheesecakes',
  'Seasonal Specials',
  'Weekend Specials',
  'Cakes & Desserts',
  'Special Collections',
]);

// Sliding-window in-memory IP rate limiter with pruning
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    if (rateBuckets.size > 2000) {
      for (const [k, v] of rateBuckets) {
        if (now > v.resetAt) rateBuckets.delete(k);
      }
    }

    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
      .split(',')[0]
      .trim();
    const key = `${req.path}:${ip}`;
    const bucket = rateBuckets.get(key);

    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (bucket.count >= maxRequests) {
      return res.status(429).json({
        error: 'Too many requests. Please wait a moment and try again.',
      });
    }

    bucket.count += 1;
    return next();
  };
}

// Validation schemas
const safeUrlSchema = z
  .string()
  .min(1)
  .max(500)
  .refine(
    (val) => val.startsWith('/') || val.startsWith('https://'),
    'Image URL must be a relative path or HTTPS URL.',
  );

const productSchema = z.object({
  id: z.string().regex(/^[a-zA-Z0-9_-]{1,128}$/).optional(),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(400),
  editorialNote: z.string().trim().max(800).optional(),
  category: CATEGORY_ENUM,
  price: z.number().min(0).max(100000).nullable().optional(),
  imageUrl: safeUrlSchema,
  availability: z.enum(['available', 'limited', 'enquiry', 'sold_out']),
  featured: z.boolean().default(false),
  isFreshDrop: z.boolean().optional(),
  dropLabel: z.string().trim().max(60).optional(),
  stockQuantity: z.number().int().min(0).max(10000).nullable().optional(),
  lowStockThreshold: z.number().int().min(0).max(1000).nullable().optional(),
  ingredients: z.string().trim().max(500).optional(),
  allergens: z.string().trim().max(300).optional(),
  demoContent: z.boolean().optional(),
  craftDetail: z.string().trim().max(240).optional(),
  pairing: z.string().trim().max(240).optional(),
  sizes: z.array(z.string().trim().max(60)).max(6).optional(),
  sortOrder: z.number().min(0).max(10000).optional(),
});

const productPatchSchema = productSchema
  .omit({ id: true })
  .partial()
  .refine((obj) => Object.keys(obj).length > 0, 'At least one field must be provided for update.');

const orderSchema = z.object({
  customerName: z.string().trim().min(1).max(120),
  customerPhone: z.string().trim().min(7).max(25),
  pickupDate: z.string().trim().min(8).max(30),
  orderItems: z
    .array(
      z.object({
        productId: z.string().trim().min(1).max(100),
        name: z.string().trim().min(1).max(120),
        quantity: z.number().int().min(1).max(50),
        size: z.string().trim().max(60).optional(),
        price: z.number().min(0).max(100000).nullable().optional(),
        notes: z.string().trim().max(200).optional(),
      }),
    )
    .min(1)
    .max(25),
  specialNotes: z.string().trim().max(800).optional(),
  totalAmount: z.number().min(0).max(1000000).nullable().optional(),
  hasEnquiryItems: z.boolean().default(true),
});

const orderPatchSchema = z
  .object({
    status: z
      .enum(['pending', 'confirmed', 'preparing', 'ready_for_pickup', 'completed', 'cancelled'])
      .optional(),
    paymentStatus: z.enum(['unpaid', 'pending_enquiry', 'paid', 'refunded']).optional(),
    internalNotes: z.string().trim().max(800).optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, 'At least one field must be provided.');

const enquirySchema = z.object({
  customerName: z.string().trim().min(1).max(120),
  customerPhone: z.string().trim().min(7).max(25),
  enquiryType: z.enum(['custom_cake', 'general', 'wholesale']).default('general'),
  cakeType: z.string().trim().max(120).optional(),
  preferredSize: z.string().trim().max(100).optional(),
  pickupDate: z.string().trim().max(30).optional(),
  message: z.string().trim().min(1).max(1200),
});

const cakeEnquirySchema = z.object({
  customerName: z.string().trim().min(1).max(120),
  customerPhone: z.string().trim().min(7).max(25),
  cakeType: z.string().trim().min(1).max(120),
  flavour: z.string().trim().max(120).optional(),
  size: z.string().trim().min(1).max(100),
  layers: z.string().trim().max(80).optional(),
  frosting: z.string().trim().max(120).optional(),
  chocolatePreference: z.string().trim().max(120).optional(),
  decorationStyle: z.string().trim().max(120).optional(),
  customMessage: z.string().trim().max(240).optional(),
  referenceImageNote: z.string().trim().max(300).optional(),
  pickupDate: z.string().trim().max(30).optional(),
  specialInstructions: z.string().trim().max(1000).optional(),
});

const inventoryAdjustSchema = z.object({
  productId: z.string().regex(/^[a-zA-Z0-9_-]{1,128}$/),
  newStockQuantity: z.number().int().min(0).max(10000),
  quantityChange: z.number().int().min(-10000).max(10000),
  reason: z.string().trim().min(1).max(240),
});

const enquiryPatchSchema = z.object({
  status: z.enum(['pending', 'contacted', 'closed']),
});

// Firestore REST encoding / decoding helpers
type FsValue =
  | { stringValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { booleanValue: boolean }
  | { nullValue: null }
  | { timestampValue: string }
  | { arrayValue: { values?: FsValue[] } }
  | { mapValue: { fields?: Record<string, FsValue> } };

function encodeFsValue(value: unknown): FsValue {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') {
    return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  }
  if (typeof value === 'string') return { stringValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encodeFsValue) } };
  if (typeof value === 'object') {
    const fields: Record<string, FsValue> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) fields[k] = encodeFsValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(value) };
}

function decodeFsValue(val?: FsValue): unknown {
  if (!val) return null;
  if ('stringValue' in val) return val.stringValue;
  if ('timestampValue' in val) return val.timestampValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return val.doubleValue;
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) return (val.arrayValue.values || []).map(decodeFsValue);
  if ('mapValue' in val) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val.mapValue.fields || {})) {
      out[k] = decodeFsValue(v);
    }
    return out;
  }
  return null;
}

interface FsDoc {
  name: string;
  fields?: Record<string, FsValue>;
}

function decodeDoc(doc: FsDoc): Record<string, unknown> {
  const out: Record<string, unknown> = { id: doc.name.split('/').pop() || '' };
  for (const [k, v] of Object.entries(doc.fields || {})) {
    out[k] = decodeFsValue(v);
  }
  return out;
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

async function firestoreFetch(
  relativePath: string,
  options: RequestInit = {},
  bearerToken?: string | null,
): Promise<globalThis.Response> {
  if (!FIRESTORE_BASE) throw new Error('Database configuration is missing.');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (bearerToken) headers.Authorization = `Bearer ${bearerToken}`;
  return fetch(`${FIRESTORE_BASE}${relativePath}`, { ...options, headers });
}

async function firestoreCommitWrite(
  docPath: string,
  fields: Record<string, FsValue>,
  options: {
    mode: 'create' | 'update';
    fieldMask?: string[];
    serverTimestampFields: string[];
    bearerToken?: string | null;
  },
): Promise<globalThis.Response> {
  if (!FIRESTORE_BASE || !FIRESTORE_DOC_PREFIX) {
    throw new Error('Database configuration is missing.');
  }
  const write: Record<string, unknown> = {
    update: { name: `${FIRESTORE_DOC_PREFIX}${docPath}`, fields },
    currentDocument: options.mode === 'create' ? { exists: false } : { exists: true },
  };
  if (options.mode === 'update' && options.fieldMask) {
    write.updateMask = { fieldPaths: options.fieldMask };
  }
  if (options.serverTimestampFields.length > 0) {
    write.updateTransforms = options.serverTimestampFields.map((fieldPath) => ({
      fieldPath,
      setToServerValue: 'REQUEST_TIME',
    }));
  }
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.bearerToken) headers.Authorization = `Bearer ${options.bearerToken}`;
  return fetch(`${FIRESTORE_BASE}:commit`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ writes: [write] }),
  });
}

async function firestoreRunQuery(
  collectionId: string,
  limitCount: number,
  bearerToken?: string | null,
): Promise<{ ok: boolean; status: number; docs: FsDoc[] }> {
  if (!FIRESTORE_BASE) throw new Error('Database configuration is missing.');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (bearerToken) headers.Authorization = `Bearer ${bearerToken}`;
  const response = await fetch(`${FIRESTORE_BASE}:runQuery`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        limit: limitCount,
      },
    }),
  });
  if (!response.ok) return { ok: false, status: response.status, docs: [] };
  const rows = (await response.json()) as Array<{ document?: FsDoc }>;
  return {
    ok: true,
    status: response.status,
    docs: rows.flatMap((row) => (row.document ? [row.document] : [])),
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  // Security headers & strict allowlisted CORS (no wildcard '*' on authenticated endpoints)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    const origin = req.headers.origin?.replace(/\/+$/, '');
    if (origin && ALLOWED_ORIGINS.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    }

    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    return next();
  });

  // Render / uptime health checks (no secrets exposed)
  const healthPayload = () => ({
    ok: true,
    service: 'OneZeroFour Bakery API',
    database: FIRESTORE_BASE ? 'firestore_configured' : 'unconfigured',
    supabaseConfigured: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY),
    paymentsActive: false,
  });
  app.get('/health', (_req, res) => res.json(healthPayload()));
  app.get('/api/health', (_req, res) => res.json(healthPayload()));

  // Public catalogue routes
  app.get('/api/categories', rateLimit(60, 60_000), (_req, res) => {
    res.json({ categories: CATEGORIES });
  });

  app.get('/api/products', rateLimit(60, 60_000), async (_req, res) => {
    try {
      const result = await firestoreRunQuery('products', 80);
      if (!result.ok) {
        return res.status(result.status).json({ error: 'Unable to fetch products.' });
      }
      return res.json({ products: result.docs.map(decodeDoc) });
    } catch (err) {
      console.error('GET /api/products error:', err);
      return res.status(500).json({ error: 'Failed to retrieve products.' });
    }
  });

  app.get('/api/products/:id', rateLimit(60, 60_000), async (req, res) => {
    const id = String(req.params.id || '');
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
      return res.status(400).json({ error: 'Invalid product ID.' });
    }
    try {
      const response = await firestoreFetch(`/products/${encodeURIComponent(id)}`);
      if (response.status === 404) return res.status(404).json({ error: 'Product not found.' });
      if (!response.ok) return res.status(response.status).json({ error: 'Unable to fetch product.' });
      return res.json({ product: decodeDoc((await response.json()) as FsDoc) });
    } catch (err) {
      console.error('GET /api/products/:id error:', err);
      return res.status(500).json({ error: 'Failed to retrieve product.' });
    }
  });

  // Shared product CRUD handlers (mounted at both /api/products and /api/admin/products)
  const handleCreateProduct = async (req: Request, res: Response) => {
    const token = extractBearer(req);
    if (!token) return res.status(401).json({ error: 'Admin authentication required.' });

    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid product data.', details: parsed.error.flatten() });
    }
    const p = parsed.data;
    const id =
      p.id ||
      `${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64)}-${crypto
        .randomBytes(2)
        .toString('hex')}`;
    const fields: Record<string, FsValue> = {
      name: encodeFsValue(p.name),
      description: encodeFsValue(p.description),
      editorialNote: encodeFsValue(p.editorialNote || p.description),
      category: encodeFsValue(p.category),
      price: encodeFsValue(p.price ?? null),
      imageUrl: encodeFsValue(p.imageUrl),
      availability: encodeFsValue(p.availability),
      featured: encodeFsValue(p.featured),
      isFreshDrop: encodeFsValue(Boolean(p.isFreshDrop)),
      dropLabel: encodeFsValue(p.dropLabel || ''),
      stockQuantity: encodeFsValue(p.stockQuantity ?? null),
      lowStockThreshold: encodeFsValue(p.lowStockThreshold ?? 5),
      ingredients: encodeFsValue(p.ingredients || ''),
      allergens: encodeFsValue(p.allergens || ''),
      demoContent: encodeFsValue(Boolean(p.demoContent)),
      craftDetail: encodeFsValue(p.craftDetail || ''),
      pairing: encodeFsValue(p.pairing || ''),
      sizes: encodeFsValue(p.sizes || []),
      sortOrder: encodeFsValue(p.sortOrder ?? 0),
    };

    try {
      const response = await firestoreCommitWrite(`/products/${encodeURIComponent(id)}`, fields, {
        mode: 'create',
        serverTimestampFields: ['createdAt', 'updatedAt'],
        bearerToken: token,
      });
      if (!response.ok) {
        return res.status(response.status).json({ error: 'Permission denied or invalid product payload.' });
      }
      const createdRes = await firestoreFetch(`/products/${encodeURIComponent(id)}`, {}, token);
      if (!createdRes.ok) return res.status(201).json({ product: { id, ...p } });
      return res.status(201).json({ product: decodeDoc((await createdRes.json()) as FsDoc) });
    } catch (err) {
      console.error('POST product error:', err);
      return res.status(500).json({ error: 'Failed to create product.' });
    }
  };

  const handlePatchProduct = async (req: Request, res: Response) => {
    const token = extractBearer(req);
    if (!token) return res.status(401).json({ error: 'Admin authentication required.' });

    const id = String(req.params.id || '');
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) return res.status(400).json({ error: 'Invalid product ID.' });

    const parsed = productPatchSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid product update.', details: parsed.error.flatten() });
    }
    const fields: Record<string, FsValue> = {};
    const fieldMask: string[] = [];
    for (const [k, v] of Object.entries(parsed.data)) {
      if (v !== undefined) {
        fields[k] = encodeFsValue(v);
        fieldMask.push(k);
      }
    }
    try {
      const response = await firestoreCommitWrite(`/products/${encodeURIComponent(id)}`, fields, {
        mode: 'update',
        fieldMask,
        serverTimestampFields: ['updatedAt'],
        bearerToken: token,
      });
      if (!response.ok) return res.status(response.status).json({ error: 'Could not update product.' });
      const updatedRes = await firestoreFetch(`/products/${encodeURIComponent(id)}`, {}, token);
      if (!updatedRes.ok) return res.json({ product: { id, ...parsed.data } });
      return res.json({ product: decodeDoc((await updatedRes.json()) as FsDoc) });
    } catch (err) {
      console.error('PATCH product error:', err);
      return res.status(500).json({ error: 'Failed to update product.' });
    }
  };

  const handleDeleteProduct = async (req: Request, res: Response) => {
    const token = extractBearer(req);
    if (!token) return res.status(401).json({ error: 'Admin authentication required.' });

    const id = String(req.params.id || '');
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) return res.status(400).json({ error: 'Invalid product ID.' });

    try {
      const response = await firestoreFetch(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' }, token);
      if (!response.ok) return res.status(response.status).json({ error: 'Could not delete product.' });
      return res.json({ deleted: true, id });
    } catch (err) {
      console.error('DELETE product error:', err);
      return res.status(500).json({ error: 'Failed to delete product.' });
    }
  };

  app.post('/api/products', rateLimit(30, 60_000), handleCreateProduct);
  app.patch('/api/products/:id', rateLimit(30, 60_000), handlePatchProduct);
  app.delete('/api/products/:id', rateLimit(30, 60_000), handleDeleteProduct);
  app.post('/api/admin/products', rateLimit(30, 60_000), handleCreateProduct);
  app.patch('/api/admin/products/:id', rateLimit(30, 60_000), handlePatchProduct);
  app.delete('/api/admin/products/:id', rateLimit(30, 60_000), handleDeleteProduct);

  // Order routes
  app.post('/api/orders', rateLimit(15, 60_000), async (req, res) => {
    const parsed = orderSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid order details.', details: parsed.error.flatten() });
    }
    const o = parsed.data;
    const id = `ord_${crypto.randomBytes(8).toString('hex')}`;
    const orderNumber = `OZF-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;
    const itemsSummary = o.orderItems
      .map((item) => `${item.name}${item.size ? ` (${item.size})` : ''} × ${item.quantity}`)
      .join(', ')
      .slice(0, 1200);
    const fields: Record<string, FsValue> = {
      orderNumber: encodeFsValue(orderNumber),
      customerName: encodeFsValue(o.customerName),
      customerPhone: encodeFsValue(o.customerPhone),
      pickupDate: encodeFsValue(o.pickupDate),
      itemsSummary: encodeFsValue(itemsSummary),
      orderItems: encodeFsValue(o.orderItems),
      specialNotes: encodeFsValue(o.specialNotes || ''),
      internalNotes: encodeFsValue(''),
      totalAmount: encodeFsValue(o.totalAmount ?? null),
      hasEnquiryItems: encodeFsValue(o.hasEnquiryItems),
      status: encodeFsValue('pending'),
      paymentStatus: encodeFsValue(o.hasEnquiryItems ? 'pending_enquiry' : 'unpaid'),
    };
    try {
      const response = await firestoreCommitWrite(`/orders/${encodeURIComponent(id)}`, fields, {
        mode: 'create',
        serverTimestampFields: ['createdAt', 'updatedAt'],
      });
      if (!response.ok) return res.status(response.status).json({ error: 'Could not save order enquiry.' });
      return res.status(201).json({ id, orderNumber, status: 'pending', paymentStatus: o.hasEnquiryItems ? 'pending_enquiry' : 'unpaid' });
    } catch (err) {
      console.error('POST /api/orders error:', err);
      return res.status(500).json({ error: 'Failed to submit order enquiry.' });
    }
  });

  app.get('/api/orders', rateLimit(30, 60_000), async (req, res) => {
    const token = extractBearer(req);
    if (!token) return res.status(401).json({ error: 'Admin authentication required.' });
    try {
      const result = await firestoreRunQuery('orders', 100, token);
      if (!result.ok) return res.status(result.status === 403 ? 403 : 401).json({ error: 'Admin access denied.' });
      return res.json({ orders: result.docs.map(decodeDoc) });
    } catch (err) {
      console.error('GET /api/orders error:', err);
      return res.status(500).json({ error: 'Failed to retrieve orders.' });
    }
  });

  app.get('/api/orders/:id', rateLimit(30, 60_000), async (req, res) => {
    const token = extractBearer(req);
    if (!token) return res.status(401).json({ error: 'Authentication required.' });
    const id = String(req.params.id || '');
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) return res.status(400).json({ error: 'Invalid order ID.' });
    try {
      const response = await firestoreFetch(`/orders/${encodeURIComponent(id)}`, {}, token);
      if (response.status === 404) return res.status(404).json({ error: 'Order not found.' });
      if (!response.ok) return res.status(response.status).json({ error: 'Access denied.' });
      return res.json({ order: decodeDoc((await response.json()) as FsDoc) });
    } catch (err) {
      console.error('GET /api/orders/:id error:', err);
      return res.status(500).json({ error: 'Failed to fetch order.' });
    }
  });

  app.patch('/api/orders/:id', rateLimit(30, 60_000), async (req, res) => {
    const token = extractBearer(req);
    if (!token) return res.status(401).json({ error: 'Admin authentication required.' });
    const id = String(req.params.id || '');
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) return res.status(400).json({ error: 'Invalid order ID.' });
    const parsed = orderPatchSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid order update.' });

    const fields: Record<string, FsValue> = {};
    const fieldMask: string[] = [];
    for (const [k, v] of Object.entries(parsed.data)) {
      if (v !== undefined) {
        fields[k] = encodeFsValue(v);
        fieldMask.push(k);
      }
    }
    try {
      const response = await firestoreCommitWrite(`/orders/${encodeURIComponent(id)}`, fields, {
        mode: 'update',
        fieldMask,
        serverTimestampFields: ['updatedAt'],
        bearerToken: token,
      });
      if (!response.ok) return res.status(response.status).json({ error: 'Could not update order.' });
      const docRes = await firestoreFetch(`/orders/${encodeURIComponent(id)}`, {}, token);
      if (!docRes.ok) return res.json({ order: { id, ...parsed.data } });
      return res.json({ order: decodeDoc((await docRes.json()) as FsDoc) });
    } catch (err) {
      console.error('PATCH /api/orders/:id error:', err);
      return res.status(500).json({ error: 'Failed to update order.' });
    }
  });

  // General & custom cake enquiry routes
  app.post('/api/enquiries', rateLimit(15, 60_000), async (req, res) => {
    const parsed = enquirySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid enquiry details.', details: parsed.error.flatten() });
    }
    const e = parsed.data;
    const id = `enq_${crypto.randomBytes(8).toString('hex')}`;
    const fields: Record<string, FsValue> = {
      customerName: encodeFsValue(e.customerName),
      customerPhone: encodeFsValue(e.customerPhone),
      enquiryType: encodeFsValue(e.enquiryType),
      cakeType: encodeFsValue(e.cakeType || ''),
      preferredSize: encodeFsValue(e.preferredSize || ''),
      pickupDate: encodeFsValue(e.pickupDate || ''),
      message: encodeFsValue(e.message),
      status: encodeFsValue('pending'),
    };
    try {
      const response = await firestoreCommitWrite(`/enquiries/${encodeURIComponent(id)}`, fields, {
        mode: 'create',
        serverTimestampFields: ['createdAt', 'updatedAt'],
      });
      if (!response.ok) return res.status(response.status).json({ error: 'Could not save enquiry.' });
      return res.status(201).json({ id, status: 'pending' });
    } catch (err) {
      console.error('POST /api/enquiries error:', err);
      return res.status(500).json({ error: 'Failed to submit enquiry.' });
    }
  });

  app.post('/api/cake-enquiries', rateLimit(15, 60_000), async (req, res) => {
    const parsed = cakeEnquirySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid custom cake enquiry.', details: parsed.error.flatten() });
    }
    const c = parsed.data;
    const id = `cake_${crypto.randomBytes(8).toString('hex')}`;
    const fields: Record<string, FsValue> = {
      customerName: encodeFsValue(c.customerName),
      customerPhone: encodeFsValue(c.customerPhone),
      cakeType: encodeFsValue(c.cakeType),
      flavour: encodeFsValue(c.flavour || ''),
      size: encodeFsValue(c.size),
      layers: encodeFsValue(c.layers || ''),
      frosting: encodeFsValue(c.frosting || ''),
      chocolatePreference: encodeFsValue(c.chocolatePreference || ''),
      decorationStyle: encodeFsValue(c.decorationStyle || ''),
      customMessage: encodeFsValue(c.customMessage || ''),
      referenceImageNote: encodeFsValue(c.referenceImageNote || ''),
      pickupDate: encodeFsValue(c.pickupDate || ''),
      specialInstructions: encodeFsValue(c.specialInstructions || ''),
      status: encodeFsValue('pending'),
    };
    try {
      const response = await firestoreCommitWrite(`/cake_enquiries/${encodeURIComponent(id)}`, fields, {
        mode: 'create',
        serverTimestampFields: ['createdAt', 'updatedAt'],
      });
      if (!response.ok) return res.status(response.status).json({ error: 'Could not save custom cake enquiry.' });
      return res.status(201).json({ id, status: 'pending' });
    } catch (err) {
      console.error('POST /api/cake-enquiries error:', err);
      return res.status(500).json({ error: 'Failed to submit custom cake enquiry.' });
    }
  });

  app.get('/api/enquiries', rateLimit(30, 60_000), async (req, res) => {
    const token = extractBearer(req);
    if (!token) return res.status(401).json({ error: 'Admin authentication required.' });
    try {
      const result = await firestoreRunQuery('enquiries', 100, token);
      if (!result.ok) return res.status(result.status === 403 ? 403 : 401).json({ error: 'Admin access denied.' });
      return res.json({ enquiries: result.docs.map(decodeDoc) });
    } catch (err) {
      console.error('GET /api/enquiries error:', err);
      return res.status(500).json({ error: 'Failed to retrieve enquiries.' });
    }
  });

  app.patch('/api/enquiries/:id', rateLimit(30, 60_000), async (req, res) => {
    const token = extractBearer(req);
    if (!token) return res.status(401).json({ error: 'Admin authentication required.' });
    const id = String(req.params.id || '');
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) return res.status(400).json({ error: 'Invalid enquiry ID.' });
    const parsed = enquiryPatchSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid status value.' });
    try {
      const response = await firestoreCommitWrite(
        `/enquiries/${encodeURIComponent(id)}`,
        { status: encodeFsValue(parsed.data.status) },
        {
          mode: 'update',
          fieldMask: ['status'],
          serverTimestampFields: ['updatedAt'],
          bearerToken: token,
        },
      );
      if (!response.ok) return res.status(response.status).json({ error: 'Could not update enquiry.' });
      const docRes = await firestoreFetch(`/enquiries/${encodeURIComponent(id)}`, {}, token);
      if (!docRes.ok) return res.json({ enquiry: { id, status: parsed.data.status } });
      return res.json({ enquiry: decodeDoc((await docRes.json()) as FsDoc) });
    } catch (err) {
      console.error('PATCH /api/enquiries/:id error:', err);
      return res.status(500).json({ error: 'Failed to update enquiry.' });
    }
  });

  // Protected Admin dashboard, inventory, customers & analytics routes
  app.get('/api/admin/dashboard', rateLimit(30, 60_000), async (req, res) => {
    const token = extractBearer(req);
    if (!token) return res.status(401).json({ error: 'Admin authentication required.' });
    try {
      const [ordersR, enquiriesR, cakeR, productsR] = await Promise.all([
        firestoreRunQuery('orders', 100, token),
        firestoreRunQuery('enquiries', 100, token),
        firestoreRunQuery('cake_enquiries', 100, token),
        firestoreRunQuery('products', 80, token),
      ]);
      if (!ordersR.ok) return res.status(ordersR.status === 403 ? 403 : 401).json({ error: 'Admin access denied.' });
      const orders = ordersR.docs.map(decodeDoc);
      const enquiries = enquiriesR.docs.map(decodeDoc);
      const cakeEnquiries = cakeR.docs.map(decodeDoc);
      const products = productsR.docs.map(decodeDoc);
      const paidRevenue = orders
        .filter((o) => o.paymentStatus === 'paid' && typeof o.totalAmount === 'number')
        .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
      return res.json({
        kpis: {
          totalOrders: orders.length,
          pendingOrders: orders.filter((o) => o.status === 'pending').length,
          completedOrders: orders.filter((o) => o.status === 'completed').length,
          newEnquiries: enquiries.filter((e) => e.status === 'pending').length + cakeEnquiries.filter((c) => c.status === 'pending').length,
          totalProducts: products.length,
          lowStockProducts: products.filter(
            (p) => typeof p.stockQuantity === 'number' && p.stockQuantity <= Number(p.lowStockThreshold ?? 5),
          ).length,
          paidRevenueInr: paidRevenue,
        },
      });
    } catch (err) {
      console.error('GET /api/admin/dashboard error:', err);
      return res.status(500).json({ error: 'Failed to load dashboard summary.' });
    }
  });

  app.post('/api/admin/inventory', rateLimit(30, 60_000), async (req, res) => {
    const token = extractBearer(req);
    if (!token) return res.status(401).json({ error: 'Admin authentication required.' });
    const parsed = inventoryAdjustSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid inventory payload.' });
    const inv = parsed.data;
    const logId = `inv_${crypto.randomBytes(6).toString('hex')}`;
    try {
      const prodRes = await firestoreCommitWrite(
        `/products/${encodeURIComponent(inv.productId)}`,
        {
          stockQuantity: encodeFsValue(inv.newStockQuantity),
          availability: encodeFsValue(inv.newStockQuantity <= 0 ? 'sold_out' : 'available'),
        },
        {
          mode: 'update',
          fieldMask: ['stockQuantity', 'availability'],
          serverTimestampFields: ['updatedAt'],
          bearerToken: token,
        },
      );
      if (!prodRes.ok) return res.status(prodRes.status).json({ error: 'Could not update inventory.' });
      await firestoreCommitWrite(
        `/inventory_logs/${encodeURIComponent(logId)}`,
        {
          productId: encodeFsValue(inv.productId),
          quantityChange: encodeFsValue(inv.quantityChange),
          reason: encodeFsValue(inv.reason),
        },
        {
          mode: 'create',
          serverTimestampFields: ['createdAt'],
          bearerToken: token,
        },
      );
      return res.status(200).json({ ok: true, logId });
    } catch (err) {
      console.error('POST /api/admin/inventory error:', err);
      return res.status(500).json({ error: 'Failed to adjust inventory.' });
    }
  });

  app.get('/api/admin/customers', rateLimit(30, 60_000), async (req, res) => {
    const token = extractBearer(req);
    if (!token) return res.status(401).json({ error: 'Admin authentication required.' });
    try {
      const [usersR, ordersR] = await Promise.all([
        firestoreRunQuery('users', 100, token),
        firestoreRunQuery('orders', 100, token),
      ]);
      if (!usersR.ok) return res.status(usersR.status === 403 ? 403 : 401).json({ error: 'Admin access denied.' });
      const orders = ordersR.docs.map(decodeDoc);
      const countByPhone = new Map<string, number>();
      for (const o of orders) {
        const phone = String(o.customerPhone || '');
        if (phone) countByPhone.set(phone, (countByPhone.get(phone) || 0) + 1);
      }
      const customers = usersR.docs.map(decodeDoc).map((u) => ({
        ...u,
        orderCount: countByPhone.get(String(u.phone || '')) || 0,
      }));
      return res.json({ customers });
    } catch (err) {
      console.error('GET /api/admin/customers error:', err);
      return res.status(500).json({ error: 'Failed to load customers.' });
    }
  });

  app.get('/api/admin/analytics', rateLimit(30, 60_000), async (req, res) => {
    const token = extractBearer(req);
    if (!token) return res.status(401).json({ error: 'Admin authentication required.' });
    try {
      const [ordersR, enquiriesR, cakeR] = await Promise.all([
        firestoreRunQuery('orders', 100, token),
        firestoreRunQuery('enquiries', 100, token),
        firestoreRunQuery('cake_enquiries', 100, token),
      ]);
      if (!ordersR.ok) return res.status(ordersR.status === 403 ? 403 : 401).json({ error: 'Admin access denied.' });
      const orders = ordersR.docs.map(decodeDoc);
      const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
      const confirmedOrders = orders.filter((o) => o.status === 'confirmed' || o.status === 'preparing' || o.status === 'ready_for_pickup');
      const completedOrders = orders.filter((o) => o.status === 'completed');
      const actualRevenueInr = paidOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0);

      return res.json({
        summary: {
          enquiriesCount: enquiriesR.docs.length + cakeR.docs.length,
          pendingOrderRequests: orders.filter((o) => o.status === 'pending').length,
          confirmedOrders: confirmedOrders.length,
          completedOrders: completedOrders.length,
          paidOrders: paidOrders.length,
          actualRevenueInr,
        },
      });
    } catch (err) {
      console.error('GET /api/admin/analytics error:', err);
      return res.status(500).json({ error: 'Failed to load analytics.' });
    }
  });

  // Vite dev middleware or production static assets
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OneZeroFour server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start OneZeroFour server:', err);
  process.exit(1);
});
