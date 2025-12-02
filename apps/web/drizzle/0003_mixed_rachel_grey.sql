CREATE TYPE "public"."dict_status" AS ENUM('active', 'disabled');--> statement-breakpoint
CREATE TYPE "public"."menu_type" AS ENUM('directory', 'menu', 'button');--> statement-breakpoint
CREATE TABLE "admin_dict" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" varchar(128) NOT NULL,
	"code" varchar(128) NOT NULL,
	"label" varchar(255) NOT NULL,
	"status" "dict_status" DEFAULT 'active' NOT NULL,
	"order" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_menus" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"parent_id" uuid,
	"dict_id" uuid NOT NULL,
	"name" varchar(255) NOT NULL,
	"key" varchar(255) NOT NULL,
	"path" varchar(255),
	"icon" varchar(128),
	"permission" varchar(255),
	"type" "menu_type" DEFAULT 'menu' NOT NULL,
	"order" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_menus_key_unique" UNIQUE("key")
);
--> statement-breakpoint
ALTER TABLE "admin_menus" ADD CONSTRAINT "admin_menus_dict_id_admin_dict_id_fk" FOREIGN KEY ("dict_id") REFERENCES "public"."admin_dict"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_menus" ADD CONSTRAINT "admin_menus_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "public"."admin_menus"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "admin_dict_type_code_idx" ON "admin_dict" USING btree ("type","code");