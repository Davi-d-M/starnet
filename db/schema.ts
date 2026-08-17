import { pgTable, serial, text, timestamp, integer, boolean, decimal, pgEnum } from "drizzle-orm/pg-core";

export const userStatusEnum = pgEnum("user_status", ["active", "inactive", "pending"]);
export const connectionTypeEnum = pgEnum("connection_type", ["pppoe", "hotspot"]);

export const routers = pgTable("routers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  host: text("host").notNull(),
  port: integer("port").default(8728), // Default MikroTik API port
  username: text("username").notNull(),
  password: text("password").notNull(),
  status: text("status").default("offline"),
  latitude: decimal("latitude", { precision: 10, scale: 7 }),
  longitude: decimal("longitude", { precision: 10, scale: 7 }),
  maintenanceStart: timestamp("maintenance_start"),
  maintenanceEnd: timestamp("maintenance_end"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const packages = pgTable("packages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: connectionTypeEnum("type").notNull(),
  bandwidthLimit: text("bandwidth_limit").notNull(), // e.g., "5M/5M"
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  usageLimit: integer("usage_limit").default(0), // 0 for unlimited, or e.g. 500 (GB)
  createdAt: timestamp("created_at").defaultNow(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull().unique(),
  email: text("email"),
  password: text("password"), // Added for portal access
  status: userStatusEnum("status").default("active"),
  connectionType: connectionTypeEnum("connection_type").notNull(),

  // MikroTik specific fields
  mikrotikUser: text("mikrotik_user").unique(),
  mikrotikPassword: text("mikrotik_password"),
  routerId: integer("router_id").references(() => routers.id),
  packageId: integer("package_id").references(() => packages.id),

  latitude: decimal("latitude", { precision: 10, scale: 7 }),
  longitude: decimal("longitude", { precision: 10, scale: 7 }),

  idCopyUrl: text("id_copy_url"),
  contractUrl: text("contract_url"),
  installPhotoUrl: text("install_photo_url"),

  nextDisconnectionDate: timestamp("next_disconnection_date"),
  referralCode: text("referral_code").unique(),
  walletBalance: decimal("wallet_balance", { precision: 10, scale: 2 }).default("0.00"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id").references(() => admins.id),
  action: text("action").notNull(),
  entityType: text("entity_type"), // 'user', 'package', 'router', etc.
  entityId: integer("entity_id"),
  details: text("details"),
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const referrals = pgTable("referrals", {
  id: serial("id").primaryKey(),
  referrerId: integer("referrer_id").references(() => users.id).notNull(),
  referredId: integer("referred_id").references(() => users.id).notNull(),
  rewardStatus: text("reward_status").default("pending"), // 'pending', 'claimed'
  createdAt: timestamp("created_at").defaultNow(),
});

export const routerBackups = pgTable("router_backups", {
  id: serial("id").primaryKey(),
  routerId: integer("router_id").references(() => routers.id).notNull(),
  configScript: text("config_script").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const maintenanceLogs = pgTable("maintenance_logs", {
  id: serial("id").primaryKey(),
  routerId: integer("router_id").references(() => routers.id).notNull(),
  adminId: integer("admin_id").references(() => admins.id),
  title: text("title").notNull(),
  description: text("description"),
  scheduledStart: timestamp("scheduled_start").notNull(),
  scheduledEnd: timestamp("scheduled_end").notNull(),
  status: text("status").default("scheduled"), // 'scheduled', 'ongoing', 'completed', 'cancelled'
  createdAt: timestamp("created_at").defaultNow(),
});

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  phone: text("phone").notNull(),
  role: text("role").default("admin"), // 'superadmin', 'admin', 'technician'
  createdAt: timestamp("created_at").defaultNow(),
});

export const verificationCodes = pgTable("verification_codes", {
  id: serial("id").primaryKey(),
  phone: text("phone").notNull(),
  code: text("code").notNull(),
  type: text("type").notNull(), // '2FA' or 'PORTAL'
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  location: text("location"),
  status: text("status").default("new"), // new, surveyed, installed, cancelled
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tickets = pgTable("tickets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  subject: text("subject").notNull(),
  description: text("description").notNull(),
  priority: text("priority").default("medium"), // low, medium, high, critical
  status: text("status").default("open"), // open, in-progress, resolved, closed
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  transactionId: text("transaction_id").notNull().unique(),
  status: text("status").notNull(), // e.g., "completed", "failed"
  paymentDate: timestamp("payment_date").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  message: text("message").notNull(),
  type: text("type").notNull(), // "SMS" or "Email"
  status: text("status").default("pending"),
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const systemLogs = pgTable("system_logs", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // 'router', 'deploy', 'payment', 'system', 'health'
  message: text("message").notNull(),
  severity: text("severity").default("info"), // 'info', 'success', 'warning', 'error'
  createdAt: timestamp("created_at").defaultNow(),
});

export const vouchers = pgTable("vouchers", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  packageId: integer("package_id").references(() => packages.id),
  status: text("status").default("available"), // 'available', 'used'
  usedAt: timestamp("used_at"),
  usedBy: text("used_by"), // phone number
  createdAt: timestamp("created_at").defaultNow(),
});

export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  category: text("category").notNull(), // 'power', 'bandwidth', 'rent', 'misc'
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  description: text("description"),
  date: timestamp("date").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const outages = pgTable("outages", {
  id: serial("id").primaryKey(),
  routerId: integer("router_id").references(() => routers.id),
  startAt: timestamp("start_at").notNull(),
  endAt: timestamp("end_at"),
  status: text("status").default("ongoing"), // 'ongoing', 'resolved'
  isCompensated: boolean("compensated").default(false),
  reason: text("reason"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const staticIps = pgTable("static_ips", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  ipAddress: text("ip_address").notNull(),
  subnet: text("subnet"),
  gateway: text("gateway"),
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const inventoryItems = pgTable("inventory_items", {
  id: serial("id").primaryKey(),
  serialNumber: text("serial_number").notNull().unique(),
  model: text("model").notNull(),
  type: text("type").notNull(), // 'router', 'ont', 'cable', 'misc'
  status: text("status").default("in-stock"), // 'in-stock', 'deployed', 'faulty'
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const hardwareAssignments = pgTable("hardware_assignments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  itemId: integer("item_id").references(() => inventoryItems.id).notNull(),
  assignedAt: timestamp("assigned_at").defaultNow(),
  returnedAt: timestamp("returned_at"),
  status: text("status").default("active"), // 'active', 'returned'
});

export const portalConfigs = pgTable("portal_configs", {
  id: serial("id").primaryKey(),
  routerId: integer("router_id").references(() => routers.id),
  businessName: text("business_name").default("My ISP"),
  welcomeMessage: text("welcome_message"),
  logoUrl: text("logo_url"),
  ssid: text("ssid"),
  supportPhone: text("support_phone"),
  voucherMode: text("voucher_mode").default("code"), // 'code', 'code+password'
  updatedAt: timestamp("updated_at").defaultNow(),
});
