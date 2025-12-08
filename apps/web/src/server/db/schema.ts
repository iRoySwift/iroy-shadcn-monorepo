import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  uniqueIndex,
  foreignKey,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const adminStatusEnum = pgEnum("admin_status", ["active", "disabled"]);
export const roleStatusEnum = pgEnum("role_status", ["active", "disabled"]);
export const menuTypeEnum = pgEnum("menu_type", [
  "directory",
  "menu",
  "button",
]);
export const dictStatusEnum = pgEnum("dict_status", ["active", "disabled"]);

export const adminRoles = pgTable("admin_roles", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  key: varchar("key", { length: 255 }).notNull().unique(),
  scope: varchar("scope", { length: 255 }),
  order: integer("order").notNull().default(1),
  status: roleStatusEnum("status").notNull().default("active"),
  isSystem: boolean("is_system").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const adminUsers = pgTable("admin-users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  dept: varchar("dept", { length: 255 }),
  mobile: varchar("mobile", { length: 32 }),
  roleId: uuid("role_id")
    .notNull()
    .references(() => adminRoles.id, { onDelete: "restrict" }),
  status: adminStatusEnum("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const adminSessions = pgTable("admin-session", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => adminUsers.id, { onDelete: "cascade" }),
  sessionToken: varchar("session_token", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true })
    .notNull()
    .default(sql`now() + interval '7 days'`),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  lastIp: varchar("last_ip", { length: 64 }),
  lastUserAgent: text("last_user_agent"),
});

export const adminDict = pgTable(
  "admin_dict",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: varchar("type", { length: 128 }).notNull(),
    code: varchar("code", { length: 128 }).notNull(),
    label: varchar("label", { length: 255 }).notNull(),
    status: dictStatusEnum("status").notNull().default("active"),
    order: integer("order").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  table => ({
    unique: uniqueIndex("admin_dict_type_code_idx").on(table.type, table.code),
  })
);

export const adminMenus = pgTable(
  "admin_menus",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    parentId: uuid("parent_id"),
    dictId: uuid("dict_id")
      .notNull()
      .references(() => adminDict.id, { onDelete: "restrict" }),
    name: varchar("name", { length: 255 }).notNull(),
    key: varchar("key", { length: 255 }).notNull().unique(),
    path: varchar("path", { length: 255 }),
    icon: varchar("icon", { length: 128 }),
    permission: varchar("permission", { length: 255 }),
    type: menuTypeEnum("type").notNull().default("menu"),
    order: integer("order").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  table => ({
    parentRef: foreignKey({
      columns: [table.parentId],
      foreignColumns: [table.id],
      name: "admin_menus_parent_id_fkey",
    }).onDelete("cascade"),
  })
);

export const adminConfigs = pgTable(
  "admin_configs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 255 }).notNull(),
    key: varchar("key", { length: 255 }).notNull(),
    value: text("value").notNull(),
    isSystem: boolean("is_system").notNull().default(false),
    remark: text("remark"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  table => ({
    keyIndex: uniqueIndex("admin_configs_key_idx").on(table.key),
  })
);

export const adminNotices = pgTable("admin_notices", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull(),
  type: varchar("type", { length: 64 }).notNull().default("notice"),
  status: varchar("status", { length: 64 }).notNull().default("draft"),
  typeDictId: uuid("type_dict_id").references(() => adminDict.id, {
    onDelete: "set null",
  }),
  statusDictId: uuid("status_dict_id").references(() => adminDict.id, {
    onDelete: "set null",
  }),
  content: text("content"),
  createdBy: uuid("created_by").references(() => adminUsers.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const adminOperLogs = pgTable("admin_oper_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  module: varchar("module", { length: 255 }).notNull(),
  action: varchar("action", { length: 255 }).notNull(),
  user: varchar("user", { length: 255 }).notNull(),
  dept: varchar("dept", { length: 255 }),
  addr: varchar("addr", { length: 255 }),
  location: varchar("location", { length: 255 }),
  status: varchar("status", { length: 64 }).notNull().default("success"),
  statusDictId: uuid("status_dict_id").references(() => adminDict.id, {
    onDelete: "set null",
  }),
  time: timestamp("time", { withTimezone: true }).notNull().defaultNow(),
  cost: varchar("cost", { length: 64 }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
