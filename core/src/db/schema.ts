import {
    integer,
    pgTable,
    varchar,
    boolean,
    timestamp,
} from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: varchar({ length: 255 }).notNull(),
    email: varchar({ length: 255 }).notNull().unique(),
    providerId: varchar("provider_id", { length: 255 })
        .notNull()
        .unique(),
    avatar: varchar({ length: 512 }).notNull().default(""),
    secret: varchar({ length: 512 }),
    totpEnabled: boolean("totp_enabled").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});