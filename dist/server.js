

   import { createRequire } from 'module';

   const require = createRequire(import.meta.url);

  

// src/app.ts
import cookieParser from "cookie-parser";
import express from "express";
import cors from "cors";

// src/config/index.ts
import dotenv from "dotenv";
import path from "path";
dotenv.config({ path: path.join(process.cwd(), ".env") });
var config_default = {
  port: process.env.PORT,
  database_Url: process.env.DATABASE_URL,
  app_url: process.env.APP_URL,
  bcrypt_salt_rounds: process.env.BCRYPT_SALT_ROUNDS,
  jwt_access_secret: process.env.JWT_ACCESS_SECRET,
  jwt_refresh_secret: process.env.JWT_REFRESH_SECRET,
  jwt_access_expires_in: process.env.JWT_ACCESS_EXPIRATION_IN,
  jwt_refresh_expires_in: process.env.JWT_REFRESH_EXPIRATION_IN,
  stripe_secret_key: process.env.STRIPE_SECRET_KEY,
  stripe_webhook_secret: process.env.STRIPE_WEBHOOK_SECRET,
  sslcommerz_store_id: process.env.SSLCOMMERZ_STORE_ID,
  sslcommerz_store_password: process.env.SSLCOMMERZ_STORE_PASSWORD,
  sslcommerz_is_live: process.env.SSLCOMMERZ_IS_LIVE === "true"
};

// src/modules/User/user.route.ts
import { Router } from "express";

// src/modules/User/user.controller.ts
import httpStatus2 from "http-status";

// src/utils/catchAsync.ts
import httpStatus from "http-status";

// src/utils/ApiError.ts
var ApiError = class extends Error {
  statusCode;
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
};

// src/utils/catchAsync.ts
var catchAsync = (fn) => {
  return async (req, res, next) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      console.log(error);
      const statusCode = error instanceof ApiError ? error.statusCode : httpStatus.INTERNAL_SERVER_ERROR;
      res.status(statusCode).json({
        success: false,
        statusCode,
        message: error.message || "Something went wrong",
        error: error.message
      });
    }
  };
};

// src/utils/sendResponse.ts
var sendResponse = (res, data) => {
  res.status(data.statusCode).json({
    success: data.success,
    statusCode: data.statusCode,
    message: data.message,
    data: data.data,
    meta: data.meta
  });
};

// src/lib/prisma.ts
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";

// generated/prisma/client.ts
import * as path2 from "path";
import { fileURLToPath } from "url";

// generated/prisma/internal/class.ts
import * as runtime from "@prisma/client/runtime/client";
var config = {
  "previewFeatures": [],
  "clientVersion": "7.8.0",
  "engineVersion": "3c6e192761c0362d496ed980de936e2f3cebcd3a",
  "activeProvider": "postgresql",
  "inlineSchema": 'model Category {\n  id          String  @id @default(uuid())\n  name        String  @unique @db.VarChar(255)\n  description String? @db.Text\n  icon        String?\n\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n\n  gears Gear[]\n\n  @@map("categories")\n}\n\nenum activeStatus {\n  ACTIVE\n  BLOCKED\n}\n\nenum Role {\n  CUSTOMER\n  PROVIDER\n  ADMIN\n}\n\nenum GearStatus {\n  AVAILABLE\n  RENTED\n  MAINTENANCE\n  UNAVAILABLE\n}\n\nenum OrderStatus {\n  PENDING\n  CONFIRMED\n  PICKED_UP\n  ONGOING\n  RETURNED\n  CANCELLED\n  OVERDUE\n}\n\nenum PaymentStatus {\n  PENDING\n  COMPLETED\n  FAILED\n  REFUNDED\n}\n\nenum PaymentProvider {\n  STRIPE\n  SSLCOMMERZ\n}\n\nenum ReturnCondition {\n  GOOD\n  MINOR_DAMAGE\n  MAJOR_DAMAGE\n  LOST\n}\n\nmodel Gear {\n  id             String     @id @default(uuid())\n  name           String     @db.VarChar(255)\n  description    String     @db.Text\n  brand          String?    @db.VarChar(255)\n  images         String[]\n  specifications Json?\n  pricePerDay    Decimal    @db.Decimal(10, 2)\n  quantity       Int        @default(1)\n  status         GearStatus @default(AVAILABLE)\n  isFeatured     Boolean    @default(false)\n  createdAt      DateTime   @default(now())\n  updatedAt      DateTime   @updatedAt\n\n  providerId String\n  provider   User   @relation(fields: [providerId], references: [id], onDelete: Cascade)\n\n  categoryId String\n  category   Category @relation(fields: [categoryId], references: [id])\n\n  orderItems RentalOrderItem[]\n  reviews    Review[]\n\n  @@index([providerId])\n  @@index([categoryId])\n  @@map("gears")\n}\n\nmodel Payment {\n  id            String          @id @default(uuid())\n  transactionId String          @unique\n  amount        Decimal         @db.Decimal(10, 2)\n  method        String?\n  provider      PaymentProvider\n  status        PaymentStatus   @default(PENDING)\n  paidAt        DateTime?\n\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n\n  rentalOrderId String\n  rentalOrder   RentalOrder @relation(fields: [rentalOrderId], references: [id], onDelete: Cascade)\n\n  customerId String\n  customer   User   @relation(fields: [customerId], references: [id], onDelete: Cascade)\n\n  @@index([rentalOrderId])\n  @@index([customerId])\n  @@map("payments")\n}\n\nmodel Profile {\n  id           String  @id @default(uuid())\n  profilePhoto String?\n  bio          String?\n  address      String?\n\n  UserId    String   @unique\n  user      User     @relation(fields: [UserId], references: [id])\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n\n  @@map("profiles")\n}\n\nmodel RentalOrder {\n  id            String        @id @default(uuid())\n  orderNumber   String        @unique\n  status        OrderStatus   @default(PENDING)\n  paymentStatus PaymentStatus @default(PENDING)\n\n  startDate  DateTime\n  endDate    DateTime\n  returnedAt DateTime?\n\n  totalAmount Decimal @db.Decimal(10, 2)\n\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n\n  customerId String\n  customer   User   @relation(fields: [customerId], references: [id], onDelete: Cascade)\n\n  items    RentalOrderItem[]\n  payments Payment[]\n  reviews  Review[]\n\n  @@index([customerId])\n  @@map("rental_orders")\n}\n\nmodel RentalOrderItem {\n  id              String           @id @default(uuid())\n  quantity        Int              @default(1)\n  pricePerDay     Decimal          @db.Decimal(10, 2)\n  subtotal        Decimal          @db.Decimal(10, 2)\n  returnCondition ReturnCondition?\n\n  orderId String\n  order   RentalOrder @relation(fields: [orderId], references: [id], onDelete: Cascade)\n\n  gearId String\n  gear   Gear   @relation(fields: [gearId], references: [id])\n\n  @@index([orderId])\n  @@index([gearId])\n  @@map("rental_order_items")\n}\n\nmodel Review {\n  id      String  @id @default(uuid())\n  rating  Int\n  comment String? @db.Text\n\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n\n  customerId String\n  customer   User   @relation(fields: [customerId], references: [id], onDelete: Cascade)\n\n  gearId String\n  gear   Gear   @relation(fields: [gearId], references: [id], onDelete: Cascade)\n\n  rentalOrderId String\n  rentalOrder   RentalOrder @relation(fields: [rentalOrderId], references: [id], onDelete: Cascade)\n\n  @@unique([customerId, gearId, rentalOrderId])\n  @@index([customerId])\n  @@index([gearId])\n  @@map("reviews")\n}\n\n// This is your Prisma schema file,\n// learn more about it in the docs: https://pris.ly/d/prisma-schema\n\n// Get a free hosted Postgres database in seconds: `npx create-db`\n\ngenerator client {\n  provider = "prisma-client"\n  output   = "../../generated/prisma"\n}\n\ndatasource db {\n  provider = "postgresql"\n}\n\nmodel User {\n  id           String       @id @default(uuid())\n  name         String       @db.VarChar(255)\n  email        String       @unique\n  password     String\n  phone        String?\n  activeStatus activeStatus @default(ACTIVE)\n  role         Role         @default(CUSTOMER)\n  createdAt    DateTime     @default(now())\n  updatedAt    DateTime     @updatedAt\n\n  profile Profile?\n\n  gears Gear[]\n\n  orders   RentalOrder[]\n  reviews  Review[]\n  payments Payment[]\n\n  @@map("users")\n}\n',
  "runtimeDataModel": {
    "models": {},
    "enums": {},
    "types": {}
  },
  "parameterizationSchema": {
    "strings": [],
    "graph": ""
  }
};
config.runtimeDataModel = JSON.parse('{"models":{"Category":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"icon","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"gears","kind":"object","type":"Gear","relationName":"CategoryToGear"}],"dbName":"categories"},"Gear":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"brand","kind":"scalar","type":"String"},{"name":"images","kind":"scalar","type":"String"},{"name":"specifications","kind":"scalar","type":"Json"},{"name":"pricePerDay","kind":"scalar","type":"Decimal"},{"name":"quantity","kind":"scalar","type":"Int"},{"name":"status","kind":"enum","type":"GearStatus"},{"name":"isFeatured","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"providerId","kind":"scalar","type":"String"},{"name":"provider","kind":"object","type":"User","relationName":"GearToUser"},{"name":"categoryId","kind":"scalar","type":"String"},{"name":"category","kind":"object","type":"Category","relationName":"CategoryToGear"},{"name":"orderItems","kind":"object","type":"RentalOrderItem","relationName":"GearToRentalOrderItem"},{"name":"reviews","kind":"object","type":"Review","relationName":"GearToReview"}],"dbName":"gears"},"Payment":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"transactionId","kind":"scalar","type":"String"},{"name":"amount","kind":"scalar","type":"Decimal"},{"name":"method","kind":"scalar","type":"String"},{"name":"provider","kind":"enum","type":"PaymentProvider"},{"name":"status","kind":"enum","type":"PaymentStatus"},{"name":"paidAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"rentalOrderId","kind":"scalar","type":"String"},{"name":"rentalOrder","kind":"object","type":"RentalOrder","relationName":"PaymentToRentalOrder"},{"name":"customerId","kind":"scalar","type":"String"},{"name":"customer","kind":"object","type":"User","relationName":"PaymentToUser"}],"dbName":"payments"},"Profile":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"profilePhoto","kind":"scalar","type":"String"},{"name":"bio","kind":"scalar","type":"String"},{"name":"address","kind":"scalar","type":"String"},{"name":"UserId","kind":"scalar","type":"String"},{"name":"user","kind":"object","type":"User","relationName":"ProfileToUser"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"}],"dbName":"profiles"},"RentalOrder":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"orderNumber","kind":"scalar","type":"String"},{"name":"status","kind":"enum","type":"OrderStatus"},{"name":"paymentStatus","kind":"enum","type":"PaymentStatus"},{"name":"startDate","kind":"scalar","type":"DateTime"},{"name":"endDate","kind":"scalar","type":"DateTime"},{"name":"returnedAt","kind":"scalar","type":"DateTime"},{"name":"totalAmount","kind":"scalar","type":"Decimal"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"customerId","kind":"scalar","type":"String"},{"name":"customer","kind":"object","type":"User","relationName":"RentalOrderToUser"},{"name":"items","kind":"object","type":"RentalOrderItem","relationName":"RentalOrderToRentalOrderItem"},{"name":"payments","kind":"object","type":"Payment","relationName":"PaymentToRentalOrder"},{"name":"reviews","kind":"object","type":"Review","relationName":"RentalOrderToReview"}],"dbName":"rental_orders"},"RentalOrderItem":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"quantity","kind":"scalar","type":"Int"},{"name":"pricePerDay","kind":"scalar","type":"Decimal"},{"name":"subtotal","kind":"scalar","type":"Decimal"},{"name":"returnCondition","kind":"enum","type":"ReturnCondition"},{"name":"orderId","kind":"scalar","type":"String"},{"name":"order","kind":"object","type":"RentalOrder","relationName":"RentalOrderToRentalOrderItem"},{"name":"gearId","kind":"scalar","type":"String"},{"name":"gear","kind":"object","type":"Gear","relationName":"GearToRentalOrderItem"}],"dbName":"rental_order_items"},"Review":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"rating","kind":"scalar","type":"Int"},{"name":"comment","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"customerId","kind":"scalar","type":"String"},{"name":"customer","kind":"object","type":"User","relationName":"ReviewToUser"},{"name":"gearId","kind":"scalar","type":"String"},{"name":"gear","kind":"object","type":"Gear","relationName":"GearToReview"},{"name":"rentalOrderId","kind":"scalar","type":"String"},{"name":"rentalOrder","kind":"object","type":"RentalOrder","relationName":"RentalOrderToReview"}],"dbName":"reviews"},"User":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"email","kind":"scalar","type":"String"},{"name":"password","kind":"scalar","type":"String"},{"name":"phone","kind":"scalar","type":"String"},{"name":"activeStatus","kind":"enum","type":"activeStatus"},{"name":"role","kind":"enum","type":"Role"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"profile","kind":"object","type":"Profile","relationName":"ProfileToUser"},{"name":"gears","kind":"object","type":"Gear","relationName":"GearToUser"},{"name":"orders","kind":"object","type":"RentalOrder","relationName":"RentalOrderToUser"},{"name":"reviews","kind":"object","type":"Review","relationName":"ReviewToUser"},{"name":"payments","kind":"object","type":"Payment","relationName":"PaymentToUser"}],"dbName":"users"}},"enums":{},"types":{}}');
config.parameterizationSchema = {
  strings: JSON.parse('["where","orderBy","cursor","user","profile","gears","customer","order","gear","items","rentalOrder","payments","reviews","_count","orders","provider","category","orderItems","Category.findUnique","Category.findUniqueOrThrow","Category.findFirst","Category.findFirstOrThrow","Category.findMany","data","Category.createOne","Category.createMany","Category.createManyAndReturn","Category.updateOne","Category.updateMany","Category.updateManyAndReturn","create","update","Category.upsertOne","Category.deleteOne","Category.deleteMany","having","_min","_max","Category.groupBy","Category.aggregate","Gear.findUnique","Gear.findUniqueOrThrow","Gear.findFirst","Gear.findFirstOrThrow","Gear.findMany","Gear.createOne","Gear.createMany","Gear.createManyAndReturn","Gear.updateOne","Gear.updateMany","Gear.updateManyAndReturn","Gear.upsertOne","Gear.deleteOne","Gear.deleteMany","_avg","_sum","Gear.groupBy","Gear.aggregate","Payment.findUnique","Payment.findUniqueOrThrow","Payment.findFirst","Payment.findFirstOrThrow","Payment.findMany","Payment.createOne","Payment.createMany","Payment.createManyAndReturn","Payment.updateOne","Payment.updateMany","Payment.updateManyAndReturn","Payment.upsertOne","Payment.deleteOne","Payment.deleteMany","Payment.groupBy","Payment.aggregate","Profile.findUnique","Profile.findUniqueOrThrow","Profile.findFirst","Profile.findFirstOrThrow","Profile.findMany","Profile.createOne","Profile.createMany","Profile.createManyAndReturn","Profile.updateOne","Profile.updateMany","Profile.updateManyAndReturn","Profile.upsertOne","Profile.deleteOne","Profile.deleteMany","Profile.groupBy","Profile.aggregate","RentalOrder.findUnique","RentalOrder.findUniqueOrThrow","RentalOrder.findFirst","RentalOrder.findFirstOrThrow","RentalOrder.findMany","RentalOrder.createOne","RentalOrder.createMany","RentalOrder.createManyAndReturn","RentalOrder.updateOne","RentalOrder.updateMany","RentalOrder.updateManyAndReturn","RentalOrder.upsertOne","RentalOrder.deleteOne","RentalOrder.deleteMany","RentalOrder.groupBy","RentalOrder.aggregate","RentalOrderItem.findUnique","RentalOrderItem.findUniqueOrThrow","RentalOrderItem.findFirst","RentalOrderItem.findFirstOrThrow","RentalOrderItem.findMany","RentalOrderItem.createOne","RentalOrderItem.createMany","RentalOrderItem.createManyAndReturn","RentalOrderItem.updateOne","RentalOrderItem.updateMany","RentalOrderItem.updateManyAndReturn","RentalOrderItem.upsertOne","RentalOrderItem.deleteOne","RentalOrderItem.deleteMany","RentalOrderItem.groupBy","RentalOrderItem.aggregate","Review.findUnique","Review.findUniqueOrThrow","Review.findFirst","Review.findFirstOrThrow","Review.findMany","Review.createOne","Review.createMany","Review.createManyAndReturn","Review.updateOne","Review.updateMany","Review.updateManyAndReturn","Review.upsertOne","Review.deleteOne","Review.deleteMany","Review.groupBy","Review.aggregate","User.findUnique","User.findUniqueOrThrow","User.findFirst","User.findFirstOrThrow","User.findMany","User.createOne","User.createMany","User.createManyAndReturn","User.updateOne","User.updateMany","User.updateManyAndReturn","User.upsertOne","User.deleteOne","User.deleteMany","User.groupBy","User.aggregate","AND","OR","NOT","id","name","email","password","phone","activeStatus","Role","role","createdAt","updatedAt","equals","in","notIn","lt","lte","gt","gte","not","contains","startsWith","endsWith","every","some","none","rating","comment","customerId","gearId","rentalOrderId","quantity","pricePerDay","subtotal","ReturnCondition","returnCondition","orderId","orderNumber","OrderStatus","status","PaymentStatus","paymentStatus","startDate","endDate","returnedAt","totalAmount","profilePhoto","bio","address","UserId","transactionId","amount","method","PaymentProvider","paidAt","description","brand","images","specifications","GearStatus","isFeatured","providerId","categoryId","string_contains","string_starts_with","string_ends_with","array_starts_with","array_ends_with","array_contains","has","hasEvery","hasSome","icon","customerId_gearId_rentalOrderId","is","isNot","connectOrCreate","upsert","createMany","set","disconnect","delete","connect","updateMany","deleteMany","push","increment","decrement","multiply","divide"]'),
  graph: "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_AwAgnQEBALsCACGeAQEAuwIAIaUBQAC_AgAhpgFAAL8CACHSAQEAvAIAIeMBAQC8AgAhAgAAAAEAIBcAADMAIAadAQEAuwIAIZ4BAQC7AgAhpQFAAL8CACGmAUAAvwIAIdIBAQC8AgAh4wEBALwCACECAAAAKQAgFwAANQAgAgAAACkAIBcAADUAIAMAAAABACAeAAAuACAfAAAzACABAAAAAQAgAQAAACkAIAUNAAD8AwAgJAAA_gMAICUAAP0DACDSAQAAtwIAIOMBAAC3AgAgCZoBAAChAgAwmwEAADwAEJwBAAChAgAwnQEBAN8BACGeAQEA3wEAIaUBQADjAQAhpgFAAOMBACHSAQEA4AEAIeMBAQDgAQAhAwAAACkAIAEAADsAMCMAADwAIAMAAAApACABAAAqADACAAABACABAAAABQAgAQAAAAUAIAMAAAADACABAAAEADACAAAFACADAAAAAwAgAQAABAAwAgAABQAgAwAAAAMAIAEAAAQAMAIAAAUAIBIMAADJAwAgDwAA-wMAIBAAAMcDACARAADIAwAgnQEBAAAAAZ4BAQAAAAGlAUAAAAABpgFAAAAAAboBAgAAAAG7ARAAAAABwgEAAADXAQLSAQEAAAAB0wEBAAAAAdQBAADGAwAg1QGAAAAAAdcBIAAAAAHYAQEAAAAB2QEBAAAAAQEXAABEACAOnQEBAAAAAZ4BAQAAAAGlAUAAAAABpgFAAAAAAboBAgAAAAG7ARAAAAABwgEAAADXAQLSAQEAAAAB0wEBAAAAAdQBAADGAwAg1QGAAAAAAdcBIAAAAAHYAQEAAAAB2QEBAAAAAQEXAABGADABFwAARgAwEgwAALADACAPAAD6AwAgEAAArgMAIBEAAK8DACCdAQEAuwIAIZ4BAQC7AgAhpQFAAL8CACGmAUAAvwIAIboBAgDhAgAhuwEQAM8CACHCAQAAqwPXASLSAQEAuwIAIdMBAQC8AgAh1AEAAKoDACDVAYAAAAAB1wEgAKwDACHYAQEAuwIAIdkBAQC7AgAhAgAAAAUAIBcAAEkAIA6dAQEAuwIAIZ4BAQC7AgAhpQFAAL8CACGmAUAAvwIAIboBAgDhAgAhuwEQAM8CACHCAQAAqwPXASLSAQEAuwIAIdMBAQC8AgAh1AEAAKoDACDVAYAAAAAB1wEgAKwDACHYAQEAuwIAIdkBAQC7AgAhAgAAAAMAIBcAAEsAIAIAAAADACAXAABLACADAAAABQAgHgAARAAgHwAASQAgAQAAAAUAIAEAAAADACAHDQAA9QMAICQAAPgDACAlAAD3AwAgNgAA9gMAIDcAAPkDACDTAQAAtwIAINUBAAC3AgAgEZoBAACXAgAwmwEAAFIAEJwBAACXAgAwnQEBAN8BACGeAQEA3wEAIaUBQADjAQAhpgFAAOMBACG6AQIA_AEAIbsBEACAAgAhwgEAAJoC1wEi0gEBAN8BACHTAQEA4AEAIdQBAACYAgAg1QEAAJkCACDXASAAmwIAIdgBAQDfAQAh2QEBAN8BACEDAAAAAwAgAQAAUQAwIwAAUgAgAwAAAAMAIAEAAAQAMAIAAAUAIAEAAAAUACABAAAAFAAgAwAAABIAIAEAABMAMAIAABQAIAMAAAASACABAAATADACAAAUACADAAAAEgAgAQAAEwAwAgAAFAAgDQYAAIwDACAKAADWAgAgDwAAANEBAp0BAQAAAAGlAUAAAAABpgFAAAAAAbcBAQAAAAG5AQEAAAABwgEAAADEAQLNAQEAAAABzgEQAAAAAc8BAQAAAAHRAUAAAAABARcAAFoAIAsPAAAA0QECnQEBAAAAAaUBQAAAAAGmAUAAAAABtwEBAAAAAbkBAQAAAAHCAQAAAMQBAs0BAQAAAAHOARAAAAABzwEBAAAAAdEBQAAAAAEBFwAAXAAwARcAAFwAMA0GAACKAwAgCgAA1AIAIA8AANAC0QEinQEBALsCACGlAUAAvwIAIaYBQAC_AgAhtwEBALsCACG5AQEAuwIAIcIBAADRAsQBIs0BAQC7AgAhzgEQAM8CACHPAQEAvAIAIdEBQADSAgAhAgAAABQAIBcAAF8AIAsPAADQAtEBIp0BAQC7AgAhpQFAAL8CACGmAUAAvwIAIbcBAQC7AgAhuQEBALsCACHCAQAA0QLEASLNAQEAuwIAIc4BEADPAgAhzwEBALwCACHRAUAA0gIAIQIAAAASACAXAABhACACAAAAEgAgFwAAYQAgAwAAABQAIB4AAFoAIB8AAF8AIAEAAAAUACABAAAAEgAgBw0AAPADACAkAADzAwAgJQAA8gMAIDYAAPEDACA3AAD0AwAgzwEAALcCACDRAQAAtwIAIA4PAACUAtEBIpoBAACTAgAwmwEAAGgAEJwBAACTAgAwnQEBAN8BACGlAUAA4wEAIaYBQADjAQAhtwEBAN8BACG5AQEA3wEAIcIBAACIAsQBIs0BAQDfAQAhzgEQAIACACHPAQEA4AEAIdEBQACJAgAhAwAAABIAIAEAAGcAMCMAAGgAIAMAAAASACABAAATADACAAAUACALAwAAkgIAIJoBAACRAgAwmwEAAAcAEJwBAACRAgAwnQEBAAAAAaUBQAD1AQAhpgFAAPUBACHJAQEA8gEAIcoBAQDyAQAhywEBAPIBACHMAQEAAAABAQAAAGsAIAEAAABrACAEAwAA7wMAIMkBAAC3AgAgygEAALcCACDLAQAAtwIAIAMAAAAHACABAABuADACAABrACADAAAABwAgAQAAbgAwAgAAawAgAwAAAAcAIAEAAG4AMAIAAGsAIAgDAADuAwAgnQEBAAAAAaUBQAAAAAGmAUAAAAAByQEBAAAAAcoBAQAAAAHLAQEAAAABzAEBAAAAAQEXAAByACAHnQEBAAAAAaUBQAAAAAGmAUAAAAAByQEBAAAAAcoBAQAAAAHLAQEAAAABzAEBAAAAAQEXAAB0ADABFwAAdAAwCAMAAO0DACCdAQEAuwIAIaUBQAC_AgAhpgFAAL8CACHJAQEAvAIAIcoBAQC8AgAhywEBALwCACHMAQEAuwIAIQIAAABrACAXAAB3ACAHnQEBALsCACGlAUAAvwIAIaYBQAC_AgAhyQEBALwCACHKAQEAvAIAIcsBAQC8AgAhzAEBALsCACECAAAABwAgFwAAeQAgAgAAAAcAIBcAAHkAIAMAAABrACAeAAByACAfAAB3ACABAAAAawAgAQAAAAcAIAYNAADqAwAgJAAA7AMAICUAAOsDACDJAQAAtwIAIMoBAAC3AgAgywEAALcCACAKmgEAAJACADCbAQAAgAEAEJwBAACQAgAwnQEBAN8BACGlAUAA4wEAIaYBQADjAQAhyQEBAOABACHKAQEA4AEAIcsBAQDgAQAhzAEBAN8BACEDAAAABwAgAQAAfwAwIwAAgAEAIAMAAAAHACABAABuADACAABrACABAAAADAAgAQAAAAwAIAMAAAAKACABAAALADACAAAMACADAAAACgAgAQAACwAwAgAADAAgAwAAAAoAIAEAAAsAMAIAAAwAIA8GAADpAwAgCQAAnQMAIAsAAJ4DACAMAACfAwAgnQEBAAAAAaUBQAAAAAGmAUAAAAABtwEBAAAAAcABAQAAAAHCAQAAAMIBAsQBAAAAxAECxQFAAAAAAcYBQAAAAAHHAUAAAAAByAEQAAAAAQEXAACIAQAgC50BAQAAAAGlAUAAAAABpgFAAAAAAbcBAQAAAAHAAQEAAAABwgEAAADCAQLEAQAAAMQBAsUBQAAAAAHGAUAAAAABxwFAAAAAAcgBEAAAAAEBFwAAigEAMAEXAACKAQAwDwYAAOgDACAJAAD0AgAgCwAA9QIAIAwAAPYCACCdAQEAuwIAIaUBQAC_AgAhpgFAAL8CACG3AQEAuwIAIcABAQC7AgAhwgEAAPICwgEixAEAANECxAEixQFAAL8CACHGAUAAvwIAIccBQADSAgAhyAEQAM8CACECAAAADAAgFwAAjQEAIAudAQEAuwIAIaUBQAC_AgAhpgFAAL8CACG3AQEAuwIAIcABAQC7AgAhwgEAAPICwgEixAEAANECxAEixQFAAL8CACHGAUAAvwIAIccBQADSAgAhyAEQAM8CACECAAAACgAgFwAAjwEAIAIAAAAKACAXAACPAQAgAwAAAAwAIB4AAIgBACAfAACNAQAgAQAAAAwAIAEAAAAKACAGDQAA4wMAICQAAOYDACAlAADlAwAgNgAA5AMAIDcAAOcDACDHAQAAtwIAIA6aAQAAhgIAMJsBAACWAQAQnAEAAIYCADCdAQEA3wEAIaUBQADjAQAhpgFAAOMBACG3AQEA3wEAIcABAQDfAQAhwgEAAIcCwgEixAEAAIgCxAEixQFAAOMBACHGAUAA4wEAIccBQACJAgAhyAEQAIACACEDAAAACgAgAQAAlQEAMCMAAJYBACADAAAACgAgAQAACwAwAgAADAAgAQAAABAAIAEAAAAQACADAAAADgAgAQAADwAwAgAAEAAgAwAAAA4AIAEAAA8AMAIAABAAIAMAAAAOACABAAAPADACAAAQACAJBwAAxAMAIAgAAJsDACCdAQEAAAABuAEBAAAAAboBAgAAAAG7ARAAAAABvAEQAAAAAb4BAAAAvgEDvwEBAAAAAQEXAACeAQAgB50BAQAAAAG4AQEAAAABugECAAAAAbsBEAAAAAG8ARAAAAABvgEAAAC-AQO_AQEAAAABARcAAKABADABFwAAoAEAMAkHAADCAwAgCAAAmQMAIJ0BAQC7AgAhuAEBALsCACG6AQIA4QIAIbsBEADPAgAhvAEQAM8CACG-AQAAlwO-ASO_AQEAuwIAIQIAAAAQACAXAACjAQAgB50BAQC7AgAhuAEBALsCACG6AQIA4QIAIbsBEADPAgAhvAEQAM8CACG-AQAAlwO-ASO_AQEAuwIAIQIAAAAOACAXAAClAQAgAgAAAA4AIBcAAKUBACADAAAAEAAgHgAAngEAIB8AAKMBACABAAAAEAAgAQAAAA4AIAYNAADeAwAgJAAA4QMAICUAAOADACA2AADfAwAgNwAA4gMAIL4BAAC3AgAgCpoBAAD_AQAwmwEAAKwBABCcAQAA_wEAMJ0BAQDfAQAhuAEBAN8BACG6AQIA_AEAIbsBEACAAgAhvAEQAIACACG-AQAAgQK-ASO_AQEA3wEAIQMAAAAOACABAACrAQAwIwAArAEAIAMAAAAOACABAAAPADACAAAQACABAAAAGAAgAQAAABgAIAMAAAAWACABAAAXADACAAAYACADAAAAFgAgAQAAFwAwAgAAGAAgAwAAABYAIAEAABcAMAIAABgAIAsGAACBAwAgCAAA5gIAIAoAAOcCACCdAQEAAAABpQFAAAAAAaYBQAAAAAG1AQIAAAABtgEBAAAAAbcBAQAAAAG4AQEAAAABuQEBAAAAAQEXAAC0AQAgCJ0BAQAAAAGlAUAAAAABpgFAAAAAAbUBAgAAAAG2AQEAAAABtwEBAAAAAbgBAQAAAAG5AQEAAAABARcAALYBADABFwAAtgEAMAsGAAD_AgAgCAAA4wIAIAoAAOQCACCdAQEAuwIAIaUBQAC_AgAhpgFAAL8CACG1AQIA4QIAIbYBAQC8AgAhtwEBALsCACG4AQEAuwIAIbkBAQC7AgAhAgAAABgAIBcAALkBACAInQEBALsCACGlAUAAvwIAIaYBQAC_AgAhtQECAOECACG2AQEAvAIAIbcBAQC7AgAhuAEBALsCACG5AQEAuwIAIQIAAAAWACAXAAC7AQAgAgAAABYAIBcAALsBACADAAAAGAAgHgAAtAEAIB8AALkBACABAAAAGAAgAQAAABYAIAYNAADZAwAgJAAA3AMAICUAANsDACA2AADaAwAgNwAA3QMAILYBAAC3AgAgC5oBAAD7AQAwmwEAAMIBABCcAQAA-wEAMJ0BAQDfAQAhpQFAAOMBACGmAUAA4wEAIbUBAgD8AQAhtgEBAOABACG3AQEA3wEAIbgBAQDfAQAhuQEBAN8BACEDAAAAFgAgAQAAwQEAMCMAAMIBACADAAAAFgAgAQAAFwAwAgAAGAAgEQQAAPYBACAFAAD3AQAgCwAA-gEAIAwAAPkBACAOAAD4AQAgmgEAAPABADCbAQAAyAEAEJwBAADwAQAwnQEBAAAAAZ4BAQDxAQAhnwEBAAAAAaABAQDxAQAhoQEBAPIBACGiAQAA8wGjASKkAQAA9AGkASKlAUAA9QEAIaYBQAD1AQAhAQAAAMUBACABAAAAxQEAIBEEAAD2AQAgBQAA9wEAIAsAAPoBACAMAAD5AQAgDgAA-AEAIJoBAADwAQAwmwEAAMgBABCcAQAA8AEAMJ0BAQDxAQAhngEBAPEBACGfAQEA8QEAIaABAQDxAQAhoQEBAPIBACGiAQAA8wGjASKkAQAA9AGkASKlAUAA9QEAIaYBQAD1AQAhBgQAANQDACAFAADVAwAgCwAA2AMAIAwAANcDACAOAADWAwAgoQEAALcCACADAAAAyAEAIAEAAMkBADACAADFAQAgAwAAAMgBACABAADJAQAwAgAAxQEAIAMAAADIAQAgAQAAyQEAMAIAAMUBACAOBAAAzwMAIAUAANADACALAADTAwAgDAAA0gMAIA4AANEDACCdAQEAAAABngEBAAAAAZ8BAQAAAAGgAQEAAAABoQEBAAAAAaIBAAAAowECpAEAAACkAQKlAUAAAAABpgFAAAAAAQEXAADNAQAgCZ0BAQAAAAGeAQEAAAABnwEBAAAAAaABAQAAAAGhAQEAAAABogEAAACjAQKkAQAAAKQBAqUBQAAAAAGmAUAAAAABARcAAM8BADABFwAAzwEAMA4EAADAAgAgBQAAwQIAIAsAAMQCACAMAADDAgAgDgAAwgIAIJ0BAQC7AgAhngEBALsCACGfAQEAuwIAIaABAQC7AgAhoQEBALwCACGiAQAAvQKjASKkAQAAvgKkASKlAUAAvwIAIaYBQAC_AgAhAgAAAMUBACAXAADSAQAgCZ0BAQC7AgAhngEBALsCACGfAQEAuwIAIaABAQC7AgAhoQEBALwCACGiAQAAvQKjASKkAQAAvgKkASKlAUAAvwIAIaYBQAC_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_AEAIbYBAQDgAQAhtwEBAN8BACG4AQEA3wEAIbkBAQDfAQAhDQ0AAOUBACAkAADlAQAgJQAA5QEAIDYAAP4BACA3AADlAQAgpwECAAAAAagBAgAAAASpAQIAAAAEqgECAAAAAasBAgAAAAGsAQIAAAABrQECAAAAAa4BAgD9AQAhDQ0AAOUBACAkAADlAQAgJQAA5QEAIDYAAP4BACA3AADlAQAgpwECAAAAAagBAgAAAASpAQIAAAAEqgECAAAAAasBAgAAAAGsAQIAAAABrQECAAAAAa4BAgD9AQAhCKcBCAAAAAGoAQgAAAAEqQEIAAAABKoBCAAAAAGrAQgAAAABrAEIAAAAAa0BCAAAAAGuAQgA_gEAIQqaAQAA_wEAMJsBAACsAQAQnAEAAP8BADCdAQEA3wEAIbgBAQDfAQAhugECAPwBACG7ARAAgAIAIbwBEACAAgAhvgEAAIECvgEjvwEBAN8BACENDQAA5QEAICQAAIUCACAlAACFAgAgNgAAhQIAIDcAAIUCACCnARAAAAABqAEQAAAABKkBEAAAAASqARAAAAABqwEQAAAAAawBEAAAAAGtARAAAAABrgEQAIQCACEHDQAA7AEAICQAAIMCACAlAACDAgAgpwEAAAC-AQOoAQAAAL4BCakBAAAAvgEJrgEAAIICvgEjBw0AAOwBACAkAACDAgAgJQAAgwIAIKcBAAAAvgEDqAEAAAC-AQmpAQAAAL4BCa4BAACCAr4BIwSnAQAAAL4BA6gBAAAAvgEJqQEAAAC-AQmuAQAAgwK-ASMNDQAA5QEAICQAAIUCACAlAACFAgAgNgAAhQIAIDcAAIUCACCnARAAAAABqAEQAAAABKkBEAAAAASqARAAAAABqwEQAAAAAawBEAAAAAGtARAAAAABrgEQAIQCACEIpwEQAAAAAagBEAAAAASpARAAAAAEqgEQAAAAAasBEAAAAAGsARAAAAABrQEQAAAAAa4BEACFAgAhDpoBAACGAgAwmwEAAJYBABCcAQAAhgIAMJ0BAQDfAQAhpQFAAOMBACGmAUAA4wEAIbcBAQDfAQAhwAEBAN8BACHCAQAAhwLCASLEAQAAiALEASLFAUAA4wEAIcYBQADjAQAhxwFAAIkCACHIARAAgAIAIQcNAADlAQAgJAAAjwIAICUAAI8CACCnAQAAAMIBAqgBAAAAwgEIqQEAAADCAQiuAQAAjgLCASIHDQAA5QEAICQAAI0CACAlAACNAgAgpwEAAADEAQKoAQAAAMQBCKkBAAAAxAEIrgEAAIwCxAEiCw0AAOwBACAkAACLAgAgJQAAiwIAIKcBQAAAAAGoAUAAAAAFqQFAAAAABaoBQAAAAAGrAUAAAAABrAFAAAAAAa0BQAAAAAGuAUAAigIAIQsNAADsAQAgJAAAiwIAICUAAIsCACCnAUAAAAABqAFAAAAABakBQAAAAAWqAUAAAAABqwFAAAAAAawBQAAAAAGtAUAAAAABrgFAAIoCACEIpwFAAAAAAagBQAAAAAWpAUAAAAAFqgFAAAAAAasBQAAAAAGsAUAAAAABrQFAAAAAAa4BQACLAgAhBw0AAOUBACAkAACNAgAgJQAAjQIAIKcBAAAAxAECqAEAAADEAQipAQAAAMQBCK4BAACMAsQBIgSnAQAAAMQBAqgBAAAAxAEIqQEAAADEAQiuAQAAjQLEASIHDQAA5QEAICQAAI8CACAlAACPAgAgpwEAAADCAQKoAQAAAMIBCKkBAAAAwgEIrgEAAI4CwgEiBKcBAAAAwgECqAEAAADCAQipAQAAAMIBCK4BAACPAsIBIgqaAQAAkAIAMJsBAACAAQAQnAEAAJACADCdAQEA3wEAIaUBQADjAQAhpgFAAOMBACHJAQEA4AEAIcoBAQDgAQAhywEBAOABACHMAQEA3wEAIQsDAACSAgAgmgEAAJECADCbAQAABwAQnAEAAJECADCdAQEA8QEAIaUBQAD1AQAhpgFAAPUBACHJAQEA8gEAIcoBAQDyAQAhywEBAPIBACHMAQEA8QEAIRMEAAD2AQAgBQAA9wEAIAsAAPoBACAMAAD5AQAgDgAA-AEAIJoBAADwAQAwmwEAAMgBABCcAQAA8AEAMJ0BAQDxAQAhngEBAPEBACGfAQEA8QEAIaABAQDxAQAhoQEBAPIBACGiAQAA8wGjASKkAQAA9AGkASKlAUAA9QEAIaYBQAD1AQAh5QEAAMgBACDmAQAAyAEAIA4PAACUAtEBIpoBAACTAgAwmwEAAGgAEJwBAACTAgAwnQEBAN8BACGlAUAA4wEAIaYBQADjAQAhtwEBAN8BACG5AQEA3wEAIcIBAACIAsQBIs0BAQDfAQAhzgEQAIACACHPAQEA4AEAIdEBQACJAgAhBw0AAOUBACAkAACWAgAgJQAAlgIAIKcBAAAA0QECqAEAAADRAQipAQAAANEBCK4BAACVAtEBIgcNAADlAQAgJAAAlgIAICUAAJYCACCnAQAAANEBAqgBAAAA0QEIqQEAAADRAQiuAQAAlQLRASIEpwEAAADRAQKoAQAAANEBCKkBAAAA0QEIrgEAAJYC0QEiEZoBAACXAgAwmwEAAFIAEJwBAACXAgAwnQEBAN8BACGeAQEA3wEAIaUBQADjAQAhpgFAAOMBACG6AQIA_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-AQAArgK-ASO_AQEA8QEAIQSnAQAAAL4BA6gBAAAAvgEJqQEAAAC-AQmuAQAAgwK-ASMSBgAAkgIAIAkAALECACALAAD6AQAgDAAA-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_AgAhpgFAAL8CACG5AQEAuwIAIcIBAADRAsQBIs0BAQC7AgAhzgEQAM8CACHPAQEAvAIAIdEBQADSAgAhBR4AAMkEACAfAADMBAAg5wEAAMoEACDoAQAAywQAIO0BAAAMACALCgAA1gIAIA8AAADRAQKdAQEAAAABpQFAAAAAAaYBQAAAAAG5AQEAAAABwgEAAADEAQLNAQEAAAABzgEQAAAAAc8BAQAAAAHRAUAAAAABAx4AAMkEACDnAQAAygQAIO0BAAAMACAJCAAA5gIAIAoAAOcCACCdAQEAAAABpQFAAAAAAaYBQAAAAAG1AQIAAAABtgEBAAAAAbgBAQAAAAG5AQEAAAABAgAAABgAIB4AAOUCACADAAAAGAAgHgAA5QIAIB8AAOICACABFwAAyAQAMA8GAACSAgAgCAAApgIAIAoAAKcCACCaAQAApAIAMJsBAAAWABCcAQAApAIAMJ0BAQAAAAGlAUAA9QEAIaYBQAD1AQAhtQECAKUCACG2AQEA8gEAIbcBAQDxAQAhuAEBAPEBACG5AQEA8QEAIeQBAACjAgAgAgAAABgAIBcAAOICACACAAAA3wIAIBcAAOACACALmgEAAN4CADCbAQAA3wIAEJwBAADeAgAwnQEBAPEBACGlAUAA9QEAIaYBQAD1AQAhtQECAKUCACG2AQEA8gEAIbcBAQDxAQAhuAEBAPEBACG5AQEA8QEAIQuaAQAA3gIAMJsBAADfAgAQnAEAAN4CADCdAQEA8QEAIaUBQAD1AQAhpgFAAPUBACG1AQIApQIAIbYBAQDyAQAhtwEBAPEBACG4AQEA8QEAIbkBAQDxAQAhB50BAQC7AgAhpQFAAL8CACGmAUAAvwIAIbUBAgDhAgAhtgEBALwCACG4AQEAuwIAIbkBAQC7AgAhBeoBAgAAAAHxAQIAAAAB8gECAAAAAfMBAgAAAAH0AQIAAAABCQgAAOMCACAKAADkAgAgnQEBALsCACGlAUAAvwIAIaYBQAC_AgAhtQECAOECACG2AQEAvAIAIbgBAQC7AgAhuQEBALsCACEFHgAAwAQAIB8AAMYEACDnAQAAwQQAIOgBAADFBAAg7QEAAAUAIAUeAAC-BAAgHwAAwwQAIOcBAAC_BAAg6AEAAMIEACDtAQAADAAgCQgAAOYCACAKAADnAgAgnQEBAAAAAaUBQAAAAAGmAUAAAAABtQECAAAAAbYBAQAAAAG4AQEAAAABuQEBAAAAAQMeAADABAAg5wEAAMEEACDtAQAABQAgAx4AAL4EACDnAQAAvwQAIO0BAAAMACANCQAAnQMAIAsAAJ4DACAMAACfAwAgnQEBAAAAAaUBQAAAAAGmAUAAAAABwAEBAAAAAcIBAAAAwgECxAEAAADEAQLFAUAAAAABxgFAAAAAAccBQAAAAAHIARAAAAABAgAAAAwAIB4AAJwDACADAAAADAAgHgAAnAMAIB8AAPMCACABFwAAvQQAMBIGAACSAgAgCQAAsQIAIAsAAPoBACAMAAD5AQAgmgEAAK8CADCbAQAACgAQnAEAAK8CADCdAQEAAAABpQFAAPUBACGmAUAA9QEAIbcBAQDxAQAhwAEBAAAAAcIBAACwAsIBIsQBAACrAsQBIsUBQAD1AQAhxgFAAPUBACHHAUAArAIAIcgBEACpAgAhAgAAAAwAIBcAAPMCACACAAAA8AIAIBcAAPECACAOmgEAAO8CADCbAQAA8AIAEJwBAADvAgAwnQEBAPEBACGlAUAA9QEAIaYBQAD1AQAhtwEBAPEBACHAAQEA8QEAIcIBAACwAsIBIsQBAACrAsQBIsUBQAD1AQAhxgFAAPUBACHHAUAArAIAIcgBEACpAgAhDpoBAADvAgAwmwEAAPACABCcAQAA7wIAMJ0BAQDxAQAhpQFAAPUBACGmAUAA9QEAIbcBAQDxAQAhwAEBAPEBACHCAQAAsALCASLEAQAAqwLEASLFAUAA9QEAIcYBQAD1AQAhxwFAAKwCACHIARAAqQIAIQqdAQEAuwIAIaUBQAC_AgAhpgFAAL8CACHAAQEAuwIAIcIBAADyAsIBIsQBAADRAsQBIsUBQAC_AgAhxgFAAL8CACHHAUAA0gIAIcgBEADPAgAhAeoBAAAAwgECDQkAAPQCACALAAD1AgAgDAAA9gIAIJ0BAQC7AgAhpQFAAL8CACGmAUAAvwIAIcABAQC7AgAhwgEAAPICwgEixAEAANECxAEixQFAAL8CACHGAUAAvwIAIccBQADSAgAhyAEQAM8CACELHgAAjQMAMB8AAJIDADDnAQAAjgMAMOgBAACPAwAw6QEAAJADACDqAQAAkQMAMOsBAACRAwAw7AEAAJEDADDtAQAAkQMAMO4BAACTAwAw7wEAAJQDADALHgAAggMAMB8AAIYDADDnAQAAgwMAMOgBAACEAwAw6QEAAIUDACDqAQAAyQIAMOsBAADJAgAw7AEAAMkCADDtAQAAyQIAMO4BAACHAwAw7wEAAMwCADALHgAA9wIAMB8AAPsCADDnAQAA-AIAMOgBAAD5AgAw6QEAAPoCACDqAQAA2wIAMOsBAADbAgAw7AEAANsCADDtAQAA2wIAMO4BAAD8AgAw7wEAAN4CADAJBgAAgQMAIAgAAOYCACCdAQEAAAABpQFAAAAAAaYBQAAAAAG1AQIAAAABtgEBAAAAAbcBAQAAAAG4AQEAAAABAgAAABgAIB4AAIADACADAAAAGAAgHgAAgAMAIB8AAP4CACABFwAAvAQAMAIAAAAYACAXAAD-AgAgAgAAAN8CACAXAAD9AgAgB50BAQC7AgAhpQFAAL8CACGmAUAAvwIAIbUBAgDhAgAhtgEBALwCACG3AQEAuwIAIbgBAQC7AgAhCQYAAP8CACAIAADjAgAgnQEBALsCACGlAUAAvwIAIaYBQAC_AgAhtQECAOECACG2AQEAvAIAIbcBAQC7AgAhuAEBALsCACEFHgAAtwQAIB8AALoEACDnAQAAuAQAIOgBAAC5BAAg7QEAAMUBACAJBgAAgQMAIAgAAOYCACCdAQEAAAABpQFAAAAAAaYBQAAAAAG1AQIAAAABtgEBAAAAAbcBAQAAAAG4AQEAAAABAx4AALcEACDnAQAAuAQAIO0BAADFAQAgCwYAAIwDACAPAAAA0QECnQEBAAAAAaUBQAAAAAGmAUAAAAABtwEBAAAAAcIBAAAAxAECzQEBAAAAAc4BEAAAAAHPAQEAAAAB0QFAAAAAAQIAAAAUACAeAACLAwAgAwAAABQAIB4AAIsDACAfAACJAwAgARcAALYEADACAAAAFAAgFwAAiQMAIAIAAADNAgAgFwAAiAMAIAoPAADQAtEBIp0BAQC7AgAhpQFAAL8CACGmAUAAvwIAIbcBAQC7AgAhwgEAANECxAEizQEBALsCACHOARAAzwIAIc8BAQC8AgAh0QFAANICACELBgAAigMAIA8AANAC0QEinQEBALsCACGlAUAAvwIAIaYBQAC_AgAhtwEBALsCACHCAQAA0QLEASLNAQEAuwIAIc4BEADPAgAhzwEBALwCACHRAUAA0gIAIQUeAACxBAAgHwAAtAQAIOcBAACyBAAg6AEAALMEACDtAQAAxQEAIAsGAACMAwAgDwAAANEBAp0BAQAAAAGlAUAAAAABpgFAAAAAAbcBAQAAAAHCAQAAAMQBAs0BAQAAAAHOARAAAAABzwEBAAAAAdEBQAAAAAEDHgAAsQQAIOcBAACyBAAg7QEAAMUBACAHCAAAmwMAIJ0BAQAAAAG4AQEAAAABugECAAAAAbsBEAAAAAG8ARAAAAABvgEAAAC-AQMCAAAAEAAgHgAAmgMAIAMAAAAQACAeAACaAwAgHwAAmAMAIAEXAACwBAAwDAcAAKcCACAIAACmAgAgmgEAAK0CADCbAQAADgAQnAEAAK0CADCdAQEAAAABuAEBAPEBACG6AQIApQIAIbsBEACpAgAhvAEQAKkCACG-AQAArgK-ASO_AQEA8QEAIQIAAAAQACAXAACYAwAgAgAAAJUDACAXAACWAwAgCpoBAACUAwAwmwEAAJUDABCcAQAAlAMAMJ0BAQDxAQAhuAEBAPEBACG6AQIApQIAIbsBEACpAgAhvAEQAKkCACG-AQAArgK-ASO_AQEA8QEAIQqaAQAAlAMAMJsBAACVAwAQnAEAAJQDADCdAQEA8QEAIbgBAQDxAQAhugECAKUCACG7ARAAqQIAIbwBEACpAgAhvgEAAK4CvgEjvwEBAPEBACEGnQEBALsCACG4AQEAuwIAIboBAgDhAgAhuwEQAM8CACG8ARAAzwIAIb4BAACXA74BIwHqAQAAAL4BAwcIAACZAwAgnQEBALsCACG4AQEAuwIAIboBAgDhAgAhuwEQAM8CACG8ARAAzwIAIb4BAACXA74BIwUeAACrBAAgHwAArgQAIOcBAACsBAAg6AEAAK0EACDtAQAABQAgBwgAAJsDACCdAQEAAAABuAEBAAAAAboBAgAAAAG7ARAAAAABvAEQAAAAAb4BAAAAvgEDAx4AAKsEACDnAQAArAQAIO0BAAAFACANCQAAnQMAIAsAAJ4DACAMAACfAwAgnQEBAAAAAaUBQAAAAAGmAUAAAAABwAEBAAAAAcIBAAAAwgECxAEAAADEAQLFAUAAAAABxgFAAAAAAccBQAAAAAHIARAAAAABBB4AAI0DADDnAQAAjgMAMOkBAACQAwAg7QEAAJEDADAEHgAAggMAMOcBAACDAwAw6QEAAIUDACDtAQAAyQIAMAQeAAD3AgAw5wEAAPgCADDpAQAA-gIAIO0BAADbAgAwEAwAAMkDACAQAADHAwAgEQAAyAMAIJ0BAQAAAAGeAQEAAAABpQFAAAAAAaYBQAAAAAG6AQIAAAABuwEQAAAAAcIBAAAA1wEC0gEBAAAAAdMBAQAAAAHUAQAAxgMAINUBgAAAAAHXASAAAAAB2QEBAAAAAQIAAAAFACAeAADFAwAgAwAAAAUAIB4AAMUDACAfAACtAwAgARcAAKoEADAVDAAA-QEAIA8AAJICACAQAAC2AgAgEQAAsQIAIJoBAACyAgAwmwEAAAMAEJwBAACyAgAwnQEBAAAAAZ4BAQDxAQAhpQFAAPUBACGmAUAA9QEAIboBAgClAgAhuwEQAKkCACHCAQAAtALXASLSAQEA8QEAIdMBAQDyAQAh1AEAAJgCACDVAQAAswIAINcBIAC1AgAh2AEBAPEBACHZAQEA8QEAIQIAAAAFACAXAACtAwAgAgAAAKgDACAXAACpAwAgEZoBAACnAwAwmwEAAKgDABCcAQAApwMAMJ0BAQDxAQAhngEBAPEBACGlAUAA9QEAIaYBQAD1AQAhugECAKUCACG7ARAAqQIAIcIBAAC0AtcBItIBAQDxAQAh0wEBAPIBACHUAQAAmAIAINUBAACzAgAg1wEgALUCACHYAQEA8QEAIdkBAQDxAQAhEZoBAACnAwAwmwEAAKgDABCcAQAApwMAMJ0BAQDxAQAhngEBAPEBACGlAUAA9QEAIaYBQAD1AQAhugECAKUCACG7ARAAqQIAIcIBAAC0AtcBItIBAQDxAQAh0wEBAPIBACHUAQAAmAIAINUBAACzAgAg1wEgALUCACHYAQEA8QEAIdkBAQDxAQAhDZ0BAQC7AgAhngEBALsCACGlAUAAvwIAIaYBQAC_AgAhugECAOECACG7ARAAzwIAIcIBAACrA9cBItIBAQC7AgAh0wEBALwCACHUAQAAqgMAINUBgAAAAAHXASAArAMAIdkBAQC7AgAhAuoBAQAAAATwAQEAAAAFAeoBAAAA1wECAeoBIAAAAAEQDAAAsAMAIBAAAK4DACARAACvAwAgnQEBALsCACGeAQEAuwIAIaUBQAC_AgAhpgFAAL8CACG6AQIA4QIAIbsBEADPAgAhwgEAAKsD1wEi0gEBALsCACHTAQEAvAIAIdQBAACqAwAg1QGAAAAAAdcBIACsAwAh2QEBALsCACEFHgAAngQAIB8AAKgEACDnAQAAnwQAIOgBAACnBAAg7QEAAAEAIAseAAC6AwAwHwAAvgMAMOcBAAC7AwAw6AEAALwDADDpAQAAvQMAIOoBAACRAwAw6wEAAJEDADDsAQAAkQMAMO0BAACRAwAw7gEAAL8DADDvAQAAlAMAMAseAACxAwAwHwAAtQMAMOcBAACyAwAw6AEAALMDADDpAQAAtAMAIOoBAADbAgAw6wEAANsCADDsAQAA2wIAMO0BAADbAgAw7gEAALYDADDvAQAA3gIAMAkGAACBAwAgCgAA5wIAIJ0BAQAAAAGlAUAAAAABpgFAAAAAAbUBAgAAAAG2AQEAAAABtwEBAAAAAbkBAQAAAAECAAAAGAAgHgAAuQMAIAMAAAAYACAeAAC5AwAgHwAAuAMAIAEXAACmBAAwAgAAABgAIBcAALgDACACAAAA3wIAIBcAALcDACAHnQEBALsCACGlAUAAvwIAIaYBQAC_AgAhtQECAOECACG2AQEAvAIAIbcBAQC7AgAhuQEBALsCACEJBgAA_wIAIAoAAOQCACCdAQEAuwIAIaUBQAC_AgAhpgFAAL8CACG1AQIA4QIAIbYBAQC8AgAhtwEBALsCACG5AQEAuwIAIQkGAACBAwAgCgAA5wIAIJ0BAQAAAAGlAUAAAAABpgFAAAAAAbUBAgAAAAG2AQEAAAABtwEBAAAAAbkBAQAAAAEHBwAAxAMAIJ0BAQAAAAG6AQIAAAABuwEQAAAAAbwBEAAAAAG-AQAAAL4BA78BAQAAAAECAAAAEAAgHgAAwwMAIAMAAAAQACAeAADDAwAgHwAAwQMAIAEXAAClBAAwAgAAABAAIBcAAMEDACACAAAAlQMAIBcAAMADACAGnQEBALsCACG6AQIA4QIAIbsBEADPAgAhvAEQAM8CACG-AQAAlwO-ASO_AQEAuwIAIQcHAADCAwAgnQEBALsCACG6AQIA4QIAIbsBEADPAgAhvAEQAM8CACG-AQAAlwO-ASO_AQEAuwIAIQUeAACgBAAgHwAAowQAIOcBAAChBAAg6AEAAKIEACDtAQAADAAgBwcAAMQDACCdAQEAAAABugECAAAAAbsBEAAAAAG8ARAAAAABvgEAAAC-AQO_AQEAAAABAx4AAKAEACDnAQAAoQQAIO0BAAAMACAQDAAAyQMAIBAAAMcDACARAADIAwAgnQEBAAAAAZ4BAQAAAAGlAUAAAAABpgFAAAAAAboBAgAAAAG7ARAAAAABwgEAAADXAQLSAQEAAAAB0wEBAAAAAdQBAADGAwAg1QGAAAAAAdcBIAAAAAHZAQEAAAABAeoBAQAAAAQDHgAAngQAIOcBAACfBAAg7QEAAAEAIAQeAAC6AwAw5wEAALsDADDpAQAAvQMAIO0BAACRAwAwBB4AALEDADDnAQAAsgMAMOkBAAC0AwAg7QEAANsCADAGnQEBAAAAAaUBQAAAAAGmAUAAAAAByQEBAAAAAcoBAQAAAAHLAQEAAAABAgAAAGsAIB4AAMoDACADAAAABwAgHgAAygMAIB8AAM4DACAIAAAABwAgFwAAzgMAIJ0BAQC7AgAhpQFAAL8CACGmAUAAvwIAIckBAQC8AgAhygEBALwCACHLAQEAvAIAIQadAQEAuwIAIaUBQAC_AgAhpgFAAL8CACHJAQEAvAIAIcoBAQC8AgAhywEBALwCACEDHgAAygMAIOcBAADLAwAg7QEAAGsAIAQeAACgAwAw5wEAAKEDADDpAQAAowMAIO0BAACkAwAwBB4AAOgCADDnAQAA6QIAMOkBAADrAgAg7QEAAOwCADAEHgAA1wIAMOcBAADYAgAw6QEAANoCACDtAQAA2wIAMAQeAADFAgAw5wEAAMYCADDpAQAAyAIAIO0BAADJAgAwBAMAAO8DACDJAQAAtwIAIMoBAAC3AgAgywEAALcCACAAAAAAAAAAAAAAAAAAAAAAAAAABR4AAJkEACAfAACcBAAg5wEAAJoEACDoAQAAmwQAIO0BAADFAQAgAx4AAJkEACDnAQAAmgQAIO0BAADFAQAgAAAABR4AAJQEACAfAACXBAAg5wEAAJUEACDoAQAAlgQAIO0BAADFAQAgAx4AAJQEACDnAQAAlQQAIO0BAADFAQAgBgQAANQDACAFAADVAwAgCwAA2AMAIAwAANcDACAOAADWAwAgoQEAALcCACAAAAAAAAAAAAAABR4AAI8EACAfAACSBAAg5wEAAJAEACDoAQAAkQQAIO0BAADFAQAgAx4AAI8EACDnAQAAkAQAIO0BAADFAQAgAAAACx4AAIAEADAfAACEBAAw5wEAAIEEADDoAQAAggQAMOkBAACDBAAg6gEAAKQDADDrAQAApAMAMOwBAACkAwAw7QEAAKQDADDuAQAAhQQAMO8BAACnAwAwEAwAAMkDACAPAAD7AwAgEQAAyAMAIJ0BAQAAAAGeAQEAAAABpQFAAAAAAaYBQAAAAAG6AQIAAAABuwEQAAAAAcIBAAAA1wEC0gEBAAAAAdMBAQAAAAHUAQAAxgMAINUBgAAAAAHXASAAAAAB2AEBAAAAAQIAAAAFACAeAACIBAAgAwAAAAUAIB4AAIgEACAfAACHBAAgARcAAI4EADACAAAABQAgFwAAhwQAIAIAAACoAwAgFwAAhgQAIA2dAQEAuwIAIZ4BAQC7AgAhpQFAAL8CACGmAUAAvwIAIboBAgDhAgAhuwEQAM8CACHCAQAAqwPXASLSAQEAuwIAIdMBAQC8AgAh1AEAAKoDACDVAYAAAAAB1wEgAKwDACHYAQEAuwIAIRAMAACwAwAgDwAA-gMAIBEAAK8DACCdAQEAuwIAIZ4BAQC7AgAhpQFAAL8CACGmAUAAvwIAIboBAgDhAgAhuwEQAM8CACHCAQAAqwPXASLSAQEAuwIAIdMBAQC8AgAh1AEAAKoDACDVAYAAAAAB1wEgAKwDACHYAQEAuwIAIRAMAADJAwAgDwAA-wMAIBEAAMgDACCdAQEAAAABngEBAAAAAaUBQAAAAAGmAUAAAAABugECAAAAAbsBEAAAAAHCAQAAANcBAtIBAQAAAAHTAQEAAAAB1AEAAMYDACDVAYAAAAAB1wEgAAAAAdgBAQAAAAEEHgAAgAQAMOcBAACBBAAw6QEAAIMEACDtAQAApAMAMAYMAADXAwAgDwAA7wMAIBAAAI0EACARAACMBAAg0wEAALcCACDVAQAAtwIAIAUGAADvAwAgCQAAjAQAIAsAANgDACAMAADXAwAgxwEAALcCACAAAwUAANUDACDSAQAAtwIAIOMBAAC3AgAgDZ0BAQAAAAGeAQEAAAABpQFAAAAAAaYBQAAAAAG6AQIAAAABuwEQAAAAAcIBAAAA1wEC0gEBAAAAAdMBAQAAAAHUAQAAxgMAINUBgAAAAAHXASAAAAAB2AEBAAAAAQ0EAADPAwAgCwAA0wMAIAwAANIDACAOAADRAwAgnQEBAAAAAZ4BAQAAAAGfAQEAAAABoAEBAAAAAaEBAQAAAAGiAQAAAKMBAqQBAAAApAECpQFAAAAAAaYBQAAAAAECAAAAxQEAIB4AAI8EACADAAAAyAEAIB4AAI8EACAfAACTBAAgDwAAAMgBACAEAADAAgAgCwAAxAIAIAwAAMMCACAOAADCAgAgFwAAkwQAIJ0BAQC7AgAhngEBALsCACGfAQEAuwIAIaABAQC7AgAhoQEBALwCACGiAQAAvQKjASKkAQAAvgKkASKlAUAAvwIAIaYBQAC_AgAhDQQAAMACACALAADEAgAgDAAAwwIAIA4AAMICACCdAQEAuwIAIZ4BAQC7AgAhnwEBALsCACGgAQEAuwIAIaEBAQC8AgAhogEAAL0CowEipAEAAL4CpAEipQFAAL8CACGmAUAAvwIAIQ0FAADQAwAgCwAA0wMAIAwAANIDACAOAADRAwAgnQEBAAAAAZ4BAQAAAAGfAQEAAAABoAEBAAAAAaEBAQAAAAGiAQAAAKMBAqQBAAAApAECpQFAAAAAAaYBQAAAAAECAAAAxQEAIB4AAJQEACADAAAAyAEAIB4AAJQEACAfAACYBAAgDwAAAMgBACAFAADBAgAgCwAAxAIAIAwAAMMCACAOAADCAgAgFwAAmAQAIJ0BAQC7AgAhngEBALsCACGfAQEAuwIAIaABAQC7AgAhoQEBALwCACGiAQAAvQKjASKkAQAAvgKkASKlAUAAvwIAIaYBQAC_AgAhDQUAAMECACALAADEAgAgDAAAwwIAIA4AAMICACCdAQEAuwIAIZ4BAQC7AgAhnwEBALsCACGgAQEAuwIAIaEBAQC8AgAhogEAAL0CowEipAEAAL4CpAEipQFAAL8CACGmAUAAvwIAIQ0EAADPAwAgBQAA0AMAIAsAANMDACAMAADSAwAgnQEBAAAAAZ4BAQAAAAGfAQEAAAABoAEBAAAAAaEBAQAAAAGiAQAAAKMBAqQBAAAApAECpQFAAAAAAaYBQAAAAAECAAAAxQEAIB4AAJkEACADAAAAyAEAIB4AAJkEACAfAACdBAAgDwAAAMgBACAEAADAAgAgBQAAwQIAIAsAAMQCACAMAADDAgAgFwAAnQQAIJ0BAQC7AgAhngEBALsCACGfAQEAuwIAIaABAQC7AgAhoQEBALwCACGiAQAAvQKjASKkAQAAvgKkASKlAUAAvwIAIaYBQAC_AgAhDQQAAMACACAFAADBAgAgCwAAxAIAIAwAAMMCACCdAQEAuwIAIZ4BAQC7AgAhnwEBALsCACGgAQEAuwIAIaEBAQC8AgAhogEAAL0CowEipAEAAL4CpAEipQFAAL8CACGmAUAAvwIAIQadAQEAAAABngEBAAAAAaUBQAAAAAGmAUAAAAAB0gEBAAAAAeMBAQAAAAECAAAAAQAgHgAAngQAIA4GAADpAwAgCwAAngMAIAwAAJ8DACCdAQEAAAABpQFAAAAAAaYBQAAAAAG3AQEAAAABwAEBAAAAAcIBAAAAwgECxAEAAADEAQLFAUAAAAABxgFAAAAAAccBQAAAAAHIARAAAAABAgAAAAwAIB4AAKAEACADAAAACgAgHgAAoAQAIB8AAKQEACAQAAAACgAgBgAA6AMAIAsAAPUCACAMAAD2AgAgFwAApAQAIJ0BAQC7AgAhpQFAAL8CACGmAUAAvwIAIbcBAQC7AgAhwAEBALsCACHCAQAA8gLCASLEAQAA0QLEASLFAUAAvwIAIcYBQAC_AgAhxwFAANICACHIARAAzwIAIQ4GAADoAwAgCwAA9QIAIAwAAPYCACCdAQEAuwIAIaUBQAC_AgAhpgFAAL8CACG3AQEAuwIAIcABAQC7AgAhwgEAAPICwgEixAEAANECxAEixQFAAL8CACHGAUAAvwIAIccBQADSAgAhyAEQAM8CACEGnQEBAAAAAboBAgAAAAG7ARAAAAABvAEQAAAAAb4BAAAAvgEDvwEBAAAAAQedAQEAAAABpQFAAAAAAaYBQAAAAAG1AQIAAAABtgEBAAAAAbcBAQAAAAG5AQEAAAABAwAAACkAIB4AAJ4EACAfAACpBAAgCAAAACkAIBcAAKkEACCdAQEAuwIAIZ4BAQC7AgAhpQFAAL8CACGmAUAAvwIAIdIBAQC8AgAh4wEBALwCACEGnQEBALsCACGeAQEAuwIAIaUBQAC_AgAhpgFAAL8CACHSAQEAvAIAIeMBAQC8AgAhDZ0BAQAAAAGeAQEAAAABpQFAAAAAAaYBQAAAAAG6AQIAAAABuwEQAAAAAcIBAAAA1wEC0gEBAAAAAdMBAQAAAAHUAQAAxgMAINUBgAAAAAHXASAAAAAB2QEBAAAAAREMAADJAwAgDwAA-wMAIBAAAMcDACCdAQEAAAABngEBAAAAAaUBQAAAAAGmAUAAAAABugECAAAAAbsBEAAAAAHCAQAAANcBAtIBAQAAAAHTAQEAAAAB1AEAAMYDACDVAYAAAAAB1wEgAAAAAdgBAQAAAAHZAQEAAAABAgAAAAUAIB4AAKsEACADAAAAAwAgHgAAqwQAIB8AAK8EACATAAAAAwAgDAAAsAMAIA8AAPoDACAQAACuAwAgFwAArwQAIJ0BAQC7AgAhngEBALsCACGlAUAAvwIAIaYBQAC_AgAhugECAOECACG7ARAAzwIAIcIBAACrA9cBItIBAQC7AgAh0wEBALwCACHUAQAAqgMAINUBgAAAAAHXASAArAMAIdgBAQC7AgAh2QEBALsCACERDAAAsAMAIA8AAPoDACAQAACuAwAgnQEBALsCACGeAQEAuwIAIaUBQAC_AgAhpgFAAL8CACG6AQIA4QIAIbsBEADPAgAhwgEAAKsD1wEi0gEBALsCACHTAQEAvAIAIdQBAACqAwAg1QGAAAAAAdcBIACsAwAh2AEBALsCACHZAQEAuwIAIQadAQEAAAABuAEBAAAAAboBAgAAAAG7ARAAAAABvAEQAAAAAb4BAAAAvgEDDQQAAM8DACAFAADQAwAgDAAA0gMAIA4AANEDACCdAQEAAAABngEBAAAAAZ8BAQAAAAGgAQEAAAABoQEBAAAAAaIBAAAAowECpAEAAACkAQKlAUAAAAABpgFAAAAAAQIAAADFAQAgHgAAsQQAIAMAAADIAQAgHgAAsQQAIB8AALUEACAPAAAAyAEAIAQAAMACACAFAADBAgAgDAAAwwIAIA4AAMICACAXAAC1BAAgnQEBALsCACGeAQEAuwIAIZ8BAQC7AgAhoAEBALsCACGhAQEAvAIAIaIBAAC9AqMBIqQBAAC-AqQBIqUBQAC_AgAhpgFAAL8CACENBAAAwAIAIAUAAMECACAMAADDAgAgDgAAwgIAIJ0BAQC7AgAhngEBALsCACGfAQEAuwIAIaABAQC7AgAhoQEBALwCACGiAQAAvQKjASKkAQAAvgKkASKlAUAAvwIAIaYBQAC_AgAhCg8AAADRAQKdAQEAAAABpQFAAAAAAaYBQAAAAAG3AQEAAAABwgEAAADEAQLNAQEAAAABzgEQAAAAAc8BAQAAAAHRAUAAAAABDQQAAM8DACAFAADQAwAgCwAA0wMAIA4AANEDACCdAQEAAAABngEBAAAAAZ8BAQAAAAGgAQEAAAABoQEBAAAAAaIBAAAAowECpAEAAACkAQKlAUAAAAABpgFAAAAAAQIAAADFAQAgHgAAtwQAIAMAAADIAQAgHgAAtwQAIB8AALsEACAPAAAAyAEAIAQAAMACACAFAADBAgAgCwAAxAIAIA4AAMICACAXAAC7BAAgnQEBALsCACGeAQEAuwIAIZ8BAQC7AgAhoAEBALsCACGhAQEAvAIAIaIBAAC9AqMBIqQBAAC-AqQBIqUBQAC_AgAhpgFAAL8CACENBAAAwAIAIAUAAMECACALAADEAgAgDgAAwgIAIJ0BAQC7AgAhngEBALsCACGfAQEAuwIAIaABAQC7AgAhoQEBALwCACGiAQAAvQKjASKkAQAAvgKkASKlAUAAvwIAIaYBQAC_AgAhB50BAQAAAAGlAUAAAAABpgFAAAAAAbUBAgAAAAG2AQEAAAABtwEBAAAAAbgBAQAAAAEKnQEBAAAAAaUBQAAAAAGmAUAAAAABwAEBAAAAAcIBAAAAwgECxAEAAADEAQLFAUAAAAABxgFAAAAAAccBQAAAAAHIARAAAAABDgYAAOkDACAJAACdAwAgCwAAngMAIJ0BAQAAAAGlAUAAAAABpgFAAAAAAbcBAQAAAAHAAQEAAAABwgEAAADCAQLEAQAAAMQBAsUBQAAAAAHGAUAAAAABxwFAAAAAAcgBEAAAAAECAAAADAAgHgAAvgQAIBEPAAD7AwAgEAAAxwMAIBEAAMgDACCdAQEAAAABngEBAAAAAaUBQAAAAAGmAUAAAAABugECAAAAAbsBEAAAAAHCAQAAANcBAtIBAQAAAAHTAQEAAAAB1AEAAMYDACDVAYAAAAAB1wEgAAAAAdgBAQAAAAHZAQEAAAABAgAAAAUAIB4AAMAEACADAAAACgAgHgAAvgQAIB8AAMQEACAQAAAACgAgBgAA6AMAIAkAAPQCACALAAD1AgAgFwAAxAQAIJ0BAQC7AgAhpQFAAL8CACGmAUAAvwIAIbcBAQC7AgAhwAEBALsCACHCAQAA8gLCASLEAQAA0QLEASLFAUAAvwIAIcYBQAC_AgAhxwFAANICACHIARAAzwIAIQ4GAADoAwAgCQAA9AIAIAsAAPUCACCdAQEAuwIAIaUBQAC_AgAhpgFAAL8CACG3AQEAuwIAIcABAQC7AgAhwgEAAPICwgEixAEAANECxAEixQFAAL8CACHGAUAAvwIAIccBQADSAgAhyAEQAM8CACEDAAAAAwAgHgAAwAQAIB8AAMcEACATAAAAAwAgDwAA-gMAIBAAAK4DACARAACvAwAgFwAAxwQAIJ0BAQC7AgAhngEBALsCACGlAUAAvwIAIaYBQAC_AgAhugECAOECACG7ARAAzwIAIcIBAACrA9cBItIBAQC7AgAh0wEBALwCACHUAQAAqgMAINUBgAAAAAHXASAArAMAIdgBAQC7AgAh2QEBALsCACERDwAA-gMAIBAAAK4DACARAACvAwAgnQEBALsCACGeAQEAuwIAIaUBQAC_AgAhpgFAAL8CACG6AQIA4QIAIbsBEADPAgAhwgEAAKsD1wEi0gEBALsCACHTAQEAvAIAIdQBAACqAwAg1QGAAAAAAdcBIACsAwAh2AEBALsCACHZAQEAuwIAIQedAQEAAAABpQFAAAAAAaYBQAAAAAG1AQIAAAABtgEBAAAAAbgBAQAAAAG5AQEAAAABDgYAAOkDACAJAACdAwAgDAAAnwMAIJ0BAQAAAAGlAUAAAAABpgFAAAAAAbcBAQAAAAHAAQEAAAABwgEAAADCAQLEAQAAAMQBAsUBQAAAAAHGAUAAAAABxwFAAAAAAcgBEAAAAAECAAAADAAgHgAAyQQAIAMAAAAKACAeAADJBAAgHwAAzQQAIBAAAAAKACAGAADoAwAgCQAA9AIAIAwAAPYCACAXAADNBAAgnQEBALsCACGlAUAAvwIAIaYBQAC_AgAhtwEBALsCACHAAQEAuwIAIcIBAADyAsIBIsQBAADRAsQBIsUBQAC_AgAhxgFAAL8CACHHAUAA0gIAIcgBEADPAgAhDgYAAOgDACAJAAD0AgAgDAAA9gIAIJ0BAQC7AgAhpQFAAL8CACGmAUAAvwIAIbcBAQC7AgAhwAEBALsCACHCAQAA8gLCASLEAQAA0QLEASLFAUAAvwIAIcYBQAC_AgAhxwFAANICACHIARAAzwIAIQoPAAAA0QECnQEBAAAAAaUBQAAAAAGmAUAAAAABuQEBAAAAAcIBAAAAxAECzQEBAAAAAc4BEAAAAAHPAQEAAAAB0QFAAAAAAQIFBgINAAwFDCQIDQALDwADEAABESMGBgQIBAUJAgseBwwdCA0ACg4NBQEDAAMFBgADCREGCxUHDBkIDQAJAgcABQgAAgIGAAMKAAUDBgADCAACCgAFAwkaAAsbAAwcAAQFHwALIgAMIQAOIAACDCYAESUAAQUnAAAAAAMNABEkABIlABMAAAADDQARJAASJQATAg8AAxAAAQIPAAMQAAEFDQAYJAAbJQAcNgAZNwAaAAAAAAAFDQAYJAAbJQAcNgAZNwAaAgYAAwoABQIGAAMKAAUFDQAhJAAkJQAlNgAiNwAjAAAAAAAFDQAhJAAkJQAlNgAiNwAjAQMAAwEDAAMDDQAqJAArJQAsAAAAAw0AKiQAKyUALAEGAAMBBgADBQ0AMSQANCUANTYAMjcAMwAAAAAABQ0AMSQANCUANTYAMjcAMwIHAAUIAAICBwAFCAACBQ0AOiQAPSUAPjYAOzcAPAAAAAAABQ0AOiQAPSUAPjYAOzcAPAMGAAMIAAIKAAUDBgADCAACCgAFBQ0AQyQARiUARzYARDcARQAAAAAABQ0AQyQARiUARzYARDcARQAAAw0ATCQATSUATgAAAAMNAEwkAE0lAE4SAgETKAEUKwEVLAEWLQEYLwEZMQ0aMg4bNAEcNg0dNw8gOAEhOQEiOg0mPRAnPhQoPwIpQAIqQQIrQgIsQwItRQIuRw0vSBUwSgIxTA0yTRYzTgI0TwI1UA04Uxc5VB06VQc7Vgc8Vwc9WAc-WQc_WwdAXQ1BXh5CYAdDYg1EYx9FZAdGZQdHZg1IaSBJaiZKbARLbQRMbwRNcAROcQRPcwRQdQ1RdidSeARTeg1UeyhVfARWfQRXfg1YgQEpWYIBLVqDAQVbhAEFXIUBBV2GAQVehwEFX4kBBWCLAQ1hjAEuYo4BBWOQAQ1kkQEvZZIBBWaTAQVnlAENaJcBMGmYATZqmQEGa5oBBmybAQZtnAEGbp0BBm-fAQZwoQENcaIBN3KkAQZzpgENdKcBOHWoAQZ2qQEGd6oBDXitATl5rgE_eq8BCHuwAQh8sQEIfbIBCH6zAQh_tQEIgAG3AQ2BAbgBQIIBugEIgwG8AQ2EAb0BQYUBvgEIhgG_AQiHAcABDYgBwwFCiQHEAUiKAcYBA4sBxwEDjAHKAQONAcsBA44BzAEDjwHOAQOQAdABDZEB0QFJkgHTAQOTAdUBDZQB1gFKlQHXAQOWAdgBA5cB2QENmAHcAUuZAd0BTw"
};
async function decodeBase64AsWasm(wasmBase64) {
  const { Buffer } = await import("buffer");
  const wasmArray = Buffer.from(wasmBase64, "base64");
  return new WebAssembly.Module(wasmArray);
}
config.compilerWasm = {
  getRuntime: async () => await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.mjs"),
  getQueryCompilerWasmModule: async () => {
    const { wasm } = await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.wasm-base64.mjs");
    return await decodeBase64AsWasm(wasm);
  },
  importName: "./query_compiler_fast_bg.js"
};
function getPrismaClientClass() {
  return runtime.getPrismaClient(config);
}

// generated/prisma/internal/prismaNamespace.ts
import * as runtime2 from "@prisma/client/runtime/client";
var getExtensionContext = runtime2.Extensions.getExtensionContext;
var NullTypes2 = {
  DbNull: runtime2.NullTypes.DbNull,
  JsonNull: runtime2.NullTypes.JsonNull,
  AnyNull: runtime2.NullTypes.AnyNull
};
var TransactionIsolationLevel = runtime2.makeStrictEnum({
  ReadUncommitted: "ReadUncommitted",
  ReadCommitted: "ReadCommitted",
  RepeatableRead: "RepeatableRead",
  Serializable: "Serializable"
});
var defineExtension = runtime2.Extensions.defineExtension;

// generated/prisma/client.ts
globalThis["__dirname"] = path2.dirname(fileURLToPath(import.meta.url));
var PrismaClient = getPrismaClientClass();

// src/lib/prisma.ts
var connectionString = `${process.env.DATABASE_URL}`;
var adapter = new PrismaPg({ connectionString });
var prisma = new PrismaClient({ adapter });

// src/modules/User/user.service.ts
var getAllUsers = async (filters) => {
  const users = await prisma.user.findMany({
    where: {
      role: filters.role,
      OR: filters.searchTerm ? [
        { name: { contains: filters.searchTerm, mode: "insensitive" } },
        { email: { contains: filters.searchTerm, mode: "insensitive" } }
      ] : void 0
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      activeStatus: true,
      createdAt: true
    },
    orderBy: { createdAt: "desc" }
  });
  return users;
};
var updateUserStatus = async (userId, status) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { activeStatus: status },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      activeStatus: true
    }
  });
  return user;
};
var updateProfile = async (userId, payload) => {
  const { name, phone, ...profileData } = payload;
  const result = await prisma.$transaction(async (tx) => {
    if (name || phone) {
      await tx.user.update({
        where: { id: userId },
        data: { name, phone }
      });
    }
    const profile = await tx.profile.upsert({
      where: { UserId: userId },
      update: profileData,
      create: { UserId: userId, ...profileData }
    });
    return profile;
  });
  return result;
};
var userService = {
  getAllUsers,
  updateUserStatus,
  updateProfile
};

// src/modules/User/user.controller.ts
var getAllUsers2 = catchAsync(async (req, res) => {
  const { role, searchTerm } = req.query;
  const result = await userService.getAllUsers({
    role,
    searchTerm
  });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus2.OK,
    message: "Users retrieved successfully",
    data: result
  });
});
var updateUserStatus2 = catchAsync(async (req, res) => {
  const result = await userService.updateUserStatus(req.params.id, req.body.activeStatus);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus2.OK,
    message: "User status updated successfully",
    data: result
  });
});
var updateMyProfile = catchAsync(async (req, res) => {
  const result = await userService.updateProfile(req.user.id, req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus2.OK,
    message: "Profile updated successfully",
    data: result
  });
});
var userController = {
  getAllUsers: getAllUsers2,
  updateUserStatus: updateUserStatus2,
  updateMyProfile
};

// src/utils/jwt.ts
import jwt from "jsonwebtoken";
var createToken = (payload, secret, expiresIn) => {
  const signOptions = typeof expiresIn === "string" ? { expiresIn: expiresIn.trim() } : expiresIn;
  const token = jwt.sign(payload, secret, signOptions);
  return token;
};
var verifyToken = (token, secret) => {
  try {
    const verifyToken2 = jwt.verify(token, secret);
    return {
      success: true,
      data: verifyToken2
    };
  } catch (error) {
    console.log("Token verification fail:", error);
    return {
      success: false,
      error: error.message
    };
  }
};
var jwtUtils = {
  createToken,
  verifyToken
};

// src/middlewares/auth.ts
import httpStatus3 from "http-status";
var auth = (...requiredRoles) => {
  return catchAsync(async (req, res, next) => {
    const token = req.cookies.accessToken ? req.cookies.accessToken : req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization?.split(" ")[1] : req.headers.authorization;
    if (!token) {
      throw new ApiError(httpStatus3.UNAUTHORIZED, "You are not logged in. Please log in to access this resource");
    }
    const verifiedToken = jwtUtils.verifyToken(token, config_default.jwt_access_secret);
    if (!verifiedToken.success) {
      throw new ApiError(httpStatus3.UNAUTHORIZED, verifiedToken.error);
    }
    const { email, name, id, role } = verifiedToken.data;
    if (requiredRoles.length && !requiredRoles.includes(role)) {
      throw new ApiError(httpStatus3.FORBIDDEN, "Forbidden. You don't have permission to access this resource");
    }
    const user = await prisma.user.findUnique({
      where: {
        id,
        email,
        role
      }
    });
    if (!user) {
      throw new ApiError(httpStatus3.NOT_FOUND, "User not found. Please log in again");
    }
    if (user.activeStatus === "BLOCKED") {
      throw new ApiError(httpStatus3.FORBIDDEN, "Your account is blocked, please contact support");
    }
    req.user = {
      email,
      name,
      id,
      role
    };
    next();
  });
};

// src/modules/User/user.route.ts
var router = Router();
router.patch("/me/profile", auth(), userController.updateMyProfile);
router.get("/", auth("ADMIN"), userController.getAllUsers);
router.patch("/:id/status", auth("ADMIN"), userController.updateUserStatus);
var userRouters = router;

// src/modules/auth/auth.routes.ts
import { Router as Router2 } from "express";

// src/modules/auth/auth.controller.ts
import httpStatus5 from "http-status";

// src/modules/auth/auth.service.ts
import bcrypt from "bcrypt";
import httpStatus4 from "http-status";
var registerUser = async (payload) => {
  const existingUser = await prisma.user.findUnique({ where: { email: payload.email } });
  if (existingUser) {
    throw new ApiError(httpStatus4.CONFLICT, "A user with this email already exists");
  }
  if (payload.role && payload.role === "ADMIN") {
    throw new ApiError(httpStatus4.FORBIDDEN, "You cannot register as an admin");
  }
  const hashedPassword = await bcrypt.hash(
    payload.password,
    Number(config_default.bcrypt_salt_rounds) || 10
  );
  const user = await prisma.user.create({
    data: {
      name: payload.name,
      email: payload.email,
      password: hashedPassword,
      phone: payload.phone,
      role: payload.role ?? "CUSTOMER"
    }
  });
  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
};
var loginUser = async (payload) => {
  const user = await prisma.user.findUnique({ where: { email: payload.email } });
  if (!user) {
    throw new ApiError(httpStatus4.NOT_FOUND, "No account found with this email");
  }
  if (user.activeStatus === "BLOCKED") {
    throw new ApiError(httpStatus4.FORBIDDEN, "Your account is blocked, please contact support");
  }
  const isPasswordValid = await bcrypt.compare(payload.password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(httpStatus4.UNAUTHORIZED, "Incorrect password");
  }
  const jwtPayload = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role
  };
  const accessToken = jwtUtils.createToken(
    jwtPayload,
    config_default.jwt_access_secret,
    config_default.jwt_access_expires_in
  );
  const refreshToken = jwtUtils.createToken(
    jwtPayload,
    config_default.jwt_refresh_secret,
    config_default.jwt_refresh_expires_in
  );
  const { password, ...userWithoutPassword } = user;
  return { accessToken, refreshToken, user: userWithoutPassword };
};
var getMe = async (userId) => {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { profile: true }
  });
  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
};
var authService = {
  registerUser,
  loginUser,
  getMe
};

// src/modules/auth/auth.controller.ts
var register = catchAsync(async (req, res) => {
  const result = await authService.registerUser(req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus5.CREATED,
    message: "User registered successfully",
    data: {
      result
    }
  });
});
var login = catchAsync(async (req, res) => {
  const result = await authService.loginUser(req.body);
  res.cookie("accessToken", result.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production"
  });
  res.cookie("refreshToken", result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production"
  });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus5.OK,
    message: "Logged in successfully",
    data: result
  });
});
var getMe2 = catchAsync(async (req, res) => {
  const result = await authService.getMe(req.user.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus5.OK,
    message: "Current user retrieved successfully",
    data: result
  });
});
var authController = {
  register,
  login,
  getMe: getMe2
};

// src/modules/auth/auth.routes.ts
var router2 = Router2();
router2.post("/register", authController.register);
router2.post("/login", authController.login);
router2.get("/me", auth(), authController.getMe);
var authRoutes = router2;

// src/modules/Category/category.route.ts
import { Router as Router3 } from "express";

// src/modules/Category/category.controller.ts
import httpStatus7 from "http-status";

// src/modules/Category/category.service.ts
import httpStatus6 from "http-status";
var createCategory = async (payload) => {
  const existing = await prisma.category.findUnique({ where: { name: payload.name } });
  if (existing) {
    throw new ApiError(httpStatus6.CONFLICT, "A category with this name already exists");
  }
  return prisma.category.create({ data: payload });
};
var getAllCategories = async () => {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { gears: true } } }
  });
};
var updateCategory = async (id, payload) => {
  return prisma.category.update({ where: { id }, data: payload });
};
var deleteCategory = async (id) => {
  return prisma.category.delete({ where: { id } });
};
var categoryService = {
  createCategory,
  getAllCategories,
  updateCategory,
  deleteCategory
};

// src/modules/Category/category.controller.ts
var createCategory2 = catchAsync(async (req, res) => {
  const result = await categoryService.createCategory(req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus7.CREATED,
    message: "Category created successfully",
    data: result
  });
});
var getAllCategories2 = catchAsync(async (req, res) => {
  const result = await categoryService.getAllCategories();
  sendResponse(res, {
    success: true,
    statusCode: httpStatus7.OK,
    message: "Categories retrieved successfully",
    data: result
  });
});
var updateCategory2 = catchAsync(async (req, res) => {
  const result = await categoryService.updateCategory(req.params.id, req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus7.OK,
    message: "Category updated successfully",
    data: result
  });
});
var deleteCategory2 = catchAsync(async (req, res) => {
  const result = await categoryService.deleteCategory(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus7.OK,
    message: "Category deleted successfully",
    data: result
  });
});
var categoryController = {
  createCategory: createCategory2,
  getAllCategories: getAllCategories2,
  updateCategory: updateCategory2,
  deleteCategory: deleteCategory2
};

// src/modules/Category/category.route.ts
var router3 = Router3();
router3.get("/", categoryController.getAllCategories);
router3.post("/", auth("ADMIN"), categoryController.createCategory);
router3.put("/:id", auth("ADMIN"), categoryController.updateCategory);
router3.delete("/:id", auth("ADMIN"), categoryController.deleteCategory);
var categoryRoutes = router3;

// src/modules/Gear/gear.route.ts
import { Router as Router4 } from "express";

// node_modules/http-status-codes/build/es/legacy.js
var ACCEPTED = 202;
var BAD_GATEWAY = 502;
var BAD_REQUEST = 400;
var CONFLICT = 409;
var CONTINUE = 100;
var CREATED = 201;
var EXPECTATION_FAILED = 417;
var FORBIDDEN = 403;
var GATEWAY_TIMEOUT = 504;
var GONE = 410;
var HTTP_VERSION_NOT_SUPPORTED = 505;
var IM_A_TEAPOT = 418;
var INSUFFICIENT_SPACE_ON_RESOURCE = 419;
var INSUFFICIENT_STORAGE = 507;
var INTERNAL_SERVER_ERROR = 500;
var LENGTH_REQUIRED = 411;
var LOCKED = 423;
var METHOD_FAILURE = 420;
var METHOD_NOT_ALLOWED = 405;
var MOVED_PERMANENTLY = 301;
var MOVED_TEMPORARILY = 302;
var MULTI_STATUS = 207;
var MULTIPLE_CHOICES = 300;
var NETWORK_AUTHENTICATION_REQUIRED = 511;
var NO_CONTENT = 204;
var NON_AUTHORITATIVE_INFORMATION = 203;
var NOT_ACCEPTABLE = 406;
var NOT_FOUND = 404;
var NOT_IMPLEMENTED = 501;
var NOT_MODIFIED = 304;
var OK = 200;
var PARTIAL_CONTENT = 206;
var PAYMENT_REQUIRED = 402;
var PERMANENT_REDIRECT = 308;
var PRECONDITION_FAILED = 412;
var PRECONDITION_REQUIRED = 428;
var PROCESSING = 102;
var PROXY_AUTHENTICATION_REQUIRED = 407;
var REQUEST_HEADER_FIELDS_TOO_LARGE = 431;
var REQUEST_TIMEOUT = 408;
var REQUEST_TOO_LONG = 413;
var REQUEST_URI_TOO_LONG = 414;
var REQUESTED_RANGE_NOT_SATISFIABLE = 416;
var RESET_CONTENT = 205;
var SEE_OTHER = 303;
var SERVICE_UNAVAILABLE = 503;
var SWITCHING_PROTOCOLS = 101;
var TEMPORARY_REDIRECT = 307;
var TOO_MANY_REQUESTS = 429;
var UNAUTHORIZED = 401;
var UNPROCESSABLE_ENTITY = 422;
var UNSUPPORTED_MEDIA_TYPE = 415;
var USE_PROXY = 305;
var legacy_default = {
  ACCEPTED,
  BAD_GATEWAY,
  BAD_REQUEST,
  CONFLICT,
  CONTINUE,
  CREATED,
  EXPECTATION_FAILED,
  FORBIDDEN,
  GATEWAY_TIMEOUT,
  GONE,
  HTTP_VERSION_NOT_SUPPORTED,
  IM_A_TEAPOT,
  INSUFFICIENT_SPACE_ON_RESOURCE,
  INSUFFICIENT_STORAGE,
  INTERNAL_SERVER_ERROR,
  LENGTH_REQUIRED,
  LOCKED,
  METHOD_FAILURE,
  METHOD_NOT_ALLOWED,
  MOVED_PERMANENTLY,
  MOVED_TEMPORARILY,
  MULTI_STATUS,
  MULTIPLE_CHOICES,
  NETWORK_AUTHENTICATION_REQUIRED,
  NO_CONTENT,
  NON_AUTHORITATIVE_INFORMATION,
  NOT_ACCEPTABLE,
  NOT_FOUND,
  NOT_IMPLEMENTED,
  NOT_MODIFIED,
  OK,
  PARTIAL_CONTENT,
  PAYMENT_REQUIRED,
  PERMANENT_REDIRECT,
  PRECONDITION_FAILED,
  PRECONDITION_REQUIRED,
  PROCESSING,
  PROXY_AUTHENTICATION_REQUIRED,
  REQUEST_HEADER_FIELDS_TOO_LARGE,
  REQUEST_TIMEOUT,
  REQUEST_TOO_LONG,
  REQUEST_URI_TOO_LONG,
  REQUESTED_RANGE_NOT_SATISFIABLE,
  RESET_CONTENT,
  SEE_OTHER,
  SERVICE_UNAVAILABLE,
  SWITCHING_PROTOCOLS,
  TEMPORARY_REDIRECT,
  TOO_MANY_REQUESTS,
  UNAUTHORIZED,
  UNPROCESSABLE_ENTITY,
  UNSUPPORTED_MEDIA_TYPE,
  USE_PROXY
};

// node_modules/http-status-codes/build/es/utils.js
var statusCodeToReasonPhrase = {
  "202": "Accepted",
  "502": "Bad Gateway",
  "400": "Bad Request",
  "409": "Conflict",
  "100": "Continue",
  "201": "Created",
  "417": "Expectation Failed",
  "424": "Failed Dependency",
  "403": "Forbidden",
  "504": "Gateway Timeout",
  "410": "Gone",
  "505": "HTTP Version Not Supported",
  "418": "I'm a teapot",
  "419": "Insufficient Space on Resource",
  "507": "Insufficient Storage",
  "500": "Internal Server Error",
  "411": "Length Required",
  "423": "Locked",
  "420": "Method Failure",
  "405": "Method Not Allowed",
  "301": "Moved Permanently",
  "302": "Moved Temporarily",
  "207": "Multi-Status",
  "300": "Multiple Choices",
  "511": "Network Authentication Required",
  "204": "No Content",
  "203": "Non Authoritative Information",
  "406": "Not Acceptable",
  "404": "Not Found",
  "501": "Not Implemented",
  "304": "Not Modified",
  "200": "OK",
  "206": "Partial Content",
  "402": "Payment Required",
  "308": "Permanent Redirect",
  "412": "Precondition Failed",
  "428": "Precondition Required",
  "102": "Processing",
  "103": "Early Hints",
  "426": "Upgrade Required",
  "407": "Proxy Authentication Required",
  "431": "Request Header Fields Too Large",
  "408": "Request Timeout",
  "413": "Request Entity Too Large",
  "414": "Request-URI Too Long",
  "416": "Requested Range Not Satisfiable",
  "205": "Reset Content",
  "303": "See Other",
  "503": "Service Unavailable",
  "101": "Switching Protocols",
  "307": "Temporary Redirect",
  "429": "Too Many Requests",
  "401": "Unauthorized",
  "451": "Unavailable For Legal Reasons",
  "422": "Unprocessable Entity",
  "415": "Unsupported Media Type",
  "305": "Use Proxy",
  "421": "Misdirected Request"
};
var reasonPhraseToStatusCode = {
  "Accepted": 202,
  "Bad Gateway": 502,
  "Bad Request": 400,
  "Conflict": 409,
  "Continue": 100,
  "Created": 201,
  "Expectation Failed": 417,
  "Failed Dependency": 424,
  "Forbidden": 403,
  "Gateway Timeout": 504,
  "Gone": 410,
  "HTTP Version Not Supported": 505,
  "I'm a teapot": 418,
  "Insufficient Space on Resource": 419,
  "Insufficient Storage": 507,
  "Internal Server Error": 500,
  "Length Required": 411,
  "Locked": 423,
  "Method Failure": 420,
  "Method Not Allowed": 405,
  "Moved Permanently": 301,
  "Moved Temporarily": 302,
  "Multi-Status": 207,
  "Multiple Choices": 300,
  "Network Authentication Required": 511,
  "No Content": 204,
  "Non Authoritative Information": 203,
  "Not Acceptable": 406,
  "Not Found": 404,
  "Not Implemented": 501,
  "Not Modified": 304,
  "OK": 200,
  "Partial Content": 206,
  "Payment Required": 402,
  "Permanent Redirect": 308,
  "Precondition Failed": 412,
  "Precondition Required": 428,
  "Processing": 102,
  "Early Hints": 103,
  "Upgrade Required": 426,
  "Proxy Authentication Required": 407,
  "Request Header Fields Too Large": 431,
  "Request Timeout": 408,
  "Request Entity Too Large": 413,
  "Request-URI Too Long": 414,
  "Requested Range Not Satisfiable": 416,
  "Reset Content": 205,
  "See Other": 303,
  "Service Unavailable": 503,
  "Switching Protocols": 101,
  "Temporary Redirect": 307,
  "Too Many Requests": 429,
  "Unauthorized": 401,
  "Unavailable For Legal Reasons": 451,
  "Unprocessable Entity": 422,
  "Unsupported Media Type": 415,
  "Use Proxy": 305,
  "Misdirected Request": 421
};

// node_modules/http-status-codes/build/es/utils-functions.js
function getReasonPhrase(statusCode) {
  var result = statusCodeToReasonPhrase[statusCode.toString()];
  if (!result) {
    throw new Error("Status code does not exist: " + statusCode);
  }
  return result;
}
function getStatusCode(reasonPhrase) {
  var result = reasonPhraseToStatusCode[reasonPhrase];
  if (!result) {
    throw new Error("Reason phrase does not exist: " + reasonPhrase);
  }
  return result;
}
var getStatusText = getReasonPhrase;

// node_modules/http-status-codes/build/es/index.js
var __assign = function() {
  __assign = Object.assign || function(t) {
    for (var s, i = 1, n = arguments.length; i < n; i++) {
      s = arguments[i];
      for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
        t[p] = s[p];
    }
    return t;
  };
  return __assign.apply(this, arguments);
};
var es_default = __assign(__assign({}, legacy_default), {
  getStatusCode,
  getStatusText
});

// src/modules/Gear/gear.service.ts
import httpStatus8 from "http-status";
var getAllGear = async (filters) => {
  const { searchTerm, category, minPrice, maxPrice, brand, status } = filters;
  const where = {
    AND: [
      searchTerm ? {
        OR: [
          { name: { contains: searchTerm, mode: "insensitive" } },
          { description: { contains: searchTerm, mode: "insensitive" } },
          { brand: { contains: searchTerm, mode: "insensitive" } }
        ]
      } : {},
      category ? { categoryId: category } : {},
      brand ? { brand: { equals: brand, mode: "insensitive" } } : {},
      status ? { status } : { status: "AVAILABLE" },
      minPrice ? { pricePerDay: { gte: Number(minPrice) } } : {},
      maxPrice ? { pricePerDay: { lte: Number(maxPrice) } } : {}
    ]
  };
  return prisma.gear.findMany({
    where,
    include: {
      category: true,
      provider: { select: { id: true, name: true, email: true } },
      _count: { select: { reviews: true } }
    },
    orderBy: { createdAt: "desc" }
  });
};
var getGearById = async (id) => {
  const gear = await prisma.gear.findUnique({
    where: { id },
    include: {
      category: true,
      provider: { select: { id: true, name: true, email: true, phone: true } },
      reviews: {
        include: { customer: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" }
      }
    }
  });
  if (!gear) {
    throw new ApiError(httpStatus8.NOT_FOUND, "Gear not found");
  }
  return gear;
};
var createGear = async (providerId, payload) => {
  const category = await prisma.category.findUnique({ where: { id: payload.categoryId } });
  if (!category) {
    throw new ApiError(httpStatus8.NOT_FOUND, `Category with id "${payload.categoryId}" does not exist`);
  }
  return prisma.gear.create({
    data: { ...payload, providerId }
  });
};
var updateGear = async (id, payload, providerId, isAdmin) => {
  const gear = await prisma.gear.findUnique({ where: { id } });
  if (!gear) {
    throw new ApiError(httpStatus8.NOT_FOUND, "Gear not found");
  }
  if (gear.providerId !== providerId && !isAdmin) {
    throw new ApiError(httpStatus8.FORBIDDEN, "You can only update your own gear listings");
  }
  return prisma.gear.update({ where: { id }, data: payload });
};
var deleteGear = async (id, providerId, isAdmin) => {
  const gear = await prisma.gear.findUnique({ where: { id } });
  if (!gear) {
    throw new ApiError(httpStatus8.NOT_FOUND, "Gear not found");
  }
  if (gear.providerId !== providerId && !isAdmin) {
    throw new ApiError(httpStatus8.FORBIDDEN, "You can only remove your own gear listings");
  }
  return prisma.gear.delete({ where: { id } });
};
var getGearsStats = async () => {
  const totalGear = await prisma.gear.count();
  const availableGear = await prisma.gear.count({ where: { status: "AVAILABLE" } });
  const rentedGear = await prisma.gear.count({ where: { status: "RENTED" } });
  const maintenanceGear = await prisma.gear.count({ where: { status: "MAINTENANCE" } });
  const unavailableGear = await prisma.gear.count({ where: { status: "UNAVAILABLE" } });
  return {
    totalGear,
    availableGear,
    rentedGear,
    maintenanceGear,
    unavailableGear
  };
};
var getMyGear = async (providerId) => {
  return prisma.gear.findMany({
    where: { providerId },
    include: { category: true, _count: { select: { orderItems: true, reviews: true } } },
    orderBy: { createdAt: "desc" }
  });
};
var gearService = {
  getAllGear,
  getGearById,
  createGear,
  updateGear,
  deleteGear,
  getGearsStats,
  getMyGear
};

// src/modules/Gear/gear.controller.ts
var createGear2 = catchAsync(async (req, res, next) => {
  const providerId = req.user?.id;
  const payload = req.body;
  const result = await gearService.createGear(providerId, payload);
  sendResponse(res, {
    success: true,
    statusCode: es_default.CREATED,
    message: "Gear created successfully",
    data: result
  });
});
var getAllGears = catchAsync(async (req, res, next) => {
  const result = await gearService.getAllGear({});
  sendResponse(res, {
    success: true,
    statusCode: es_default.OK,
    message: "Gears fetched successfully",
    data: result
  });
});
var getGearById2 = catchAsync(async (req, res, next) => {
  const gearId = req.params.id;
  if (!gearId) {
    throw new Error("Gear ID is required in the request parameters");
  }
  const result = await gearService.getGearById(gearId);
  sendResponse(res, {
    success: true,
    statusCode: es_default.OK,
    message: "Gear fetched successfully",
    data: result
  });
});
var updateGear2 = catchAsync(async (req, res, next) => {
  const authorId = req.user?.id;
  const isAdmin = req.user?.role === "ADMIN";
  const gearId = req.params.id;
  const payload = req.body;
  const result = await gearService.updateGear(gearId, payload, authorId, isAdmin);
  sendResponse(res, {
    success: true,
    statusCode: es_default.OK,
    message: "Gear updated successfully",
    data: result
  });
});
var deleteGear2 = catchAsync(async (req, res, next) => {
  const authorId = req.user?.id;
  const isAdmin = req.user?.role === "ADMIN";
  if (!req.params.id) {
    throw new Error("Gear ID is required in the request parameters");
  }
  const gearId = req.params.id;
  await gearService.deleteGear(gearId, authorId, isAdmin);
  sendResponse(res, {
    success: true,
    statusCode: es_default.OK,
    message: "Gear deleted successfully",
    data: null
  });
});
var getGearsStats2 = catchAsync(async (req, res, next) => {
  const result = await gearService.getGearsStats();
  sendResponse(res, {
    success: true,
    statusCode: es_default.OK,
    message: "Gears stats retrieved successfully",
    data: result
  });
});
var getMyGear2 = catchAsync(async (req, res, next) => {
  const authorId = req.user?.id;
  const result = await gearService.getMyGear(authorId);
  sendResponse(res, {
    success: true,
    statusCode: es_default.OK,
    message: "My gears fetched successfully",
    data: result
  });
});
var gearController = {
  createGear: createGear2,
  getAllGears,
  getGearById: getGearById2,
  updateGear: updateGear2,
  deleteGear: deleteGear2,
  getGearsStats: getGearsStats2,
  getMyGear: getMyGear2
};

// src/modules/Gear/gear.route.ts
var router4 = Router4();
router4.get("/", gearController.getAllGears);
router4.get("/mine", auth("PROVIDER"), gearController.getMyGear);
router4.post("/", auth("PROVIDER"), gearController.createGear);
router4.put("/:id", auth("PROVIDER"), gearController.updateGear);
router4.delete("/:id", auth("PROVIDER"), gearController.deleteGear);
router4.get("/:id", gearController.getGearById);
var gearRoutes = router4;

// src/modules/RentalOrder/rentalOrder.route.ts
import { Router as Router5 } from "express";

// src/modules/RentalOrder/rentalOrder.controller.ts
import httpStatus10 from "http-status";

// src/modules/RentalOrder/rentalOrder.service.ts
import httpStatus9 from "http-status";

// src/utils/generateOrderNumber.ts
var generateOrderNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `GU-${timestamp}-${random}`;
};
var generateTransactionId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 9).toUpperCase();
  return `TXN-${timestamp}-${random}`;
};

// src/modules/RentalOrder/rentalOrder.service.ts
var msPerDay = 1e3 * 60 * 60 * 24;
var createRentalOrder = async (customerId, payload) => {
  const { startDate, endDate, items } = payload;
  if (!items || items.length === 0) {
    throw new ApiError(httpStatus9.BAD_REQUEST, "At least one gear item is required");
  }
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    throw new ApiError(httpStatus9.BAD_REQUEST, "Invalid rental date range");
  }
  const rentalDays = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / msPerDay));
  return prisma.$transaction(async (tx) => {
    let totalAmount = 0;
    const orderItemsData = [];
    for (const item of items) {
      const gear = await tx.gear.findUnique({ where: { id: item.gearId } });
      if (!gear) {
        throw new ApiError(httpStatus9.NOT_FOUND, `Gear ${item.gearId} not found`);
      }
      if (gear.status !== "AVAILABLE") {
        throw new ApiError(httpStatus9.BAD_REQUEST, `"${gear.name}" is not currently available`);
      }
      if (gear.quantity < item.quantity) {
        throw new ApiError(httpStatus9.BAD_REQUEST, `Not enough stock for "${gear.name}"`);
      }
      const subtotal = Number(gear.pricePerDay) * item.quantity * rentalDays;
      totalAmount += subtotal;
      orderItemsData.push({
        gearId: gear.id,
        quantity: item.quantity,
        pricePerDay: gear.pricePerDay,
        subtotal
      });
      await tx.gear.update({
        where: { id: gear.id },
        data: { quantity: { decrement: item.quantity } }
      });
    }
    const order = await tx.rentalOrder.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerId,
        startDate: start,
        endDate: end,
        totalAmount,
        items: { create: orderItemsData }
      },
      include: {
        items: { include: { gear: true } }
      }
    });
    return order;
  });
};
var getMyOrders = async (customerId) => {
  return prisma.rentalOrder.findMany({
    where: { customerId },
    include: {
      items: { include: { gear: { select: { id: true, name: true, images: true } } } },
      payments: true
    },
    orderBy: { createdAt: "desc" }
  });
};
var getProviderOrders = async (providerId) => {
  return prisma.rentalOrder.findMany({
    where: { items: { some: { gear: { providerId } } } },
    include: {
      customer: { select: { id: true, name: true, email: true, phone: true } },
      items: {
        where: { gear: { providerId } },
        include: { gear: { select: { id: true, name: true, images: true } } }
      }
    },
    orderBy: { createdAt: "desc" }
  });
};
var getAllOrders = async () => {
  return prisma.rentalOrder.findMany({
    include: {
      customer: { select: { id: true, name: true, email: true } },
      items: { include: { gear: { select: { id: true, name: true } } } },
      payments: true
    },
    orderBy: { createdAt: "desc" }
  });
};
var getOrderById = async (id, requester) => {
  const order = await prisma.rentalOrder.findUnique({
    where: { id },
    include: {
      customer: { select: { id: true, name: true, email: true, phone: true } },
      items: { include: { gear: true } },
      payments: true
    }
  });
  if (!order) {
    throw new ApiError(httpStatus9.NOT_FOUND, "Rental order not found");
  }
  const isOwner = order.customerId === requester.id;
  const isProviderOfAnItem = order.items.some((item) => item.gear.providerId === requester.id);
  if (requester.role !== "ADMIN" && !isOwner && !isProviderOfAnItem) {
    throw new ApiError(httpStatus9.FORBIDDEN, "You do not have access to this rental order");
  }
  return order;
};
var updateOrderStatus = async (id, providerId, role, status) => {
  const order = await prisma.rentalOrder.findUnique({
    where: { id },
    include: { items: { include: { gear: true } } }
  });
  if (!order) {
    throw new ApiError(httpStatus9.NOT_FOUND, "Rental order not found");
  }
  if (role !== "ADMIN") {
    const ownsAnItem = order.items.some((item) => item.gear.providerId === providerId);
    if (!ownsAnItem) {
      throw new ApiError(httpStatus9.FORBIDDEN, "You can only update orders containing your own gear");
    }
  }
  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.rentalOrder.update({
      where: { id },
      data: {
        status,
        returnedAt: status === "RETURNED" ? /* @__PURE__ */ new Date() : void 0
      },
      include: { items: true }
    });
    if (status === "RETURNED" || status === "CANCELLED") {
      for (const item of order.items) {
        await tx.gear.update({
          where: { id: item.gearId },
          data: { quantity: { increment: item.quantity } }
        });
      }
    }
    return result;
  });
  return updated;
};
var rentalOrderService = {
  createRentalOrder,
  getMyOrders,
  getProviderOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus
};

// src/modules/RentalOrder/rentalOrder.controller.ts
var createRentalOrder2 = catchAsync(async (req, res) => {
  const result = await rentalOrderService.createRentalOrder(req.user.id, req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus10.CREATED,
    message: "Rental order created successfully",
    data: result
  });
});
var getOrders = catchAsync(async (req, res) => {
  const { id, role } = req.user;
  const result = role === "ADMIN" ? await rentalOrderService.getAllOrders() : role === "PROVIDER" ? await rentalOrderService.getProviderOrders(id) : await rentalOrderService.getMyOrders(id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus10.OK,
    message: "Rental orders retrieved successfully",
    data: result
  });
});
var getOrderById2 = catchAsync(async (req, res) => {
  const result = await rentalOrderService.getOrderById(req.params.id, req.user);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus10.OK,
    message: "Rental order details retrieved successfully",
    data: result
  });
});
var updateOrderStatus2 = catchAsync(async (req, res) => {
  const { id, role } = req.user;
  const result = await rentalOrderService.updateOrderStatus(req.params.id, id, role, req.body.status);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus10.OK,
    message: "Rental order status updated successfully",
    data: result
  });
});
var rentalOrderController = {
  createRentalOrder: createRentalOrder2,
  getOrders,
  getOrderById: getOrderById2,
  updateOrderStatus: updateOrderStatus2
};

// src/modules/RentalOrder/rentalOrder.route.ts
var router5 = Router5();
router5.post("/", auth("CUSTOMER"), rentalOrderController.createRentalOrder);
router5.get("/", auth("CUSTOMER", "PROVIDER", "ADMIN"), rentalOrderController.getOrders);
router5.get("/:id", auth("CUSTOMER", "PROVIDER", "ADMIN"), rentalOrderController.getOrderById);
router5.patch("/:id", auth("PROVIDER", "ADMIN"), rentalOrderController.updateOrderStatus);
router5.patch("/:id/status", auth("PROVIDER", "ADMIN"), rentalOrderController.updateOrderStatus);
var rentalOrderRoutes = router5;

// src/modules/Payment/payment.route.ts
import { Router as Router6 } from "express";

// src/modules/Payment/payment.controller.ts
import httpStatus12 from "http-status";

// src/modules/Payment/payment.service.ts
import httpStatus11 from "http-status";
var createPayment = async (customerId, payload) => {
  const order = await prisma.rentalOrder.findUnique({
    where: { id: payload.rentalOrderId }
  });
  if (!order) {
    throw new ApiError(httpStatus11.NOT_FOUND, "Rental order not found");
  }
  if (order.customerId !== customerId) {
    throw new ApiError(httpStatus11.FORBIDDEN, "You can only pay for your own rental orders");
  }
  const existingPaid = await prisma.payment.findFirst({
    where: { rentalOrderId: order.id, status: "COMPLETED" }
  });
  if (existingPaid) {
    throw new ApiError(httpStatus11.CONFLICT, "This rental order has already been paid");
  }
  const transactionId = generateTransactionId();
  const gatewaySession = {
    transactionId,
    checkoutUrl: `https://pay.example.com/checkout/${transactionId}`
  };
  const payment = await prisma.payment.create({
    data: {
      transactionId,
      amount: order.totalAmount,
      provider: payload.provider,
      status: "PENDING",
      rentalOrderId: order.id,
      customerId
    }
  });
  return { payment, checkoutUrl: gatewaySession.checkoutUrl };
};
var confirmPayment = async (payload) => {
  const payment = await prisma.payment.findUnique({
    where: { transactionId: payload.transactionId }
  });
  if (!payment) {
    throw new ApiError(httpStatus11.NOT_FOUND, "Payment not found");
  }
  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: payload.status,
        paidAt: payload.status === "COMPLETED" ? /* @__PURE__ */ new Date() : void 0
      }
    });
    await tx.rentalOrder.update({
      where: { id: payment.rentalOrderId },
      data: {
        paymentStatus: payload.status,
        status: payload.status === "COMPLETED" ? "CONFIRMED" : void 0
      }
    });
    return result;
  });
  return updated;
};
var getMyPayments = async (customerId) => {
  return prisma.payment.findMany({
    where: { customerId },
    include: { rentalOrder: { select: { id: true, orderNumber: true, totalAmount: true } } },
    orderBy: { createdAt: "desc" }
  });
};
var getPaymentById = async (id, customerId, role) => {
  const payment = await prisma.payment.findUnique({
    where: { id },
    include: { rentalOrder: true }
  });
  if (!payment) {
    throw new ApiError(httpStatus11.NOT_FOUND, "Payment not found");
  }
  if (role !== "ADMIN" && payment.customerId !== customerId) {
    throw new ApiError(httpStatus11.FORBIDDEN, "You do not have access to this payment");
  }
  return payment;
};
var paymentService = {
  createPayment,
  confirmPayment,
  getMyPayments,
  getPaymentById
};

// src/modules/Payment/payment.controller.ts
var createPayment2 = catchAsync(async (req, res) => {
  const result = await paymentService.createPayment(req.user.id, req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus12.CREATED,
    message: "Payment session created successfully",
    data: result
  });
});
var confirmPayment2 = catchAsync(async (req, res) => {
  const result = await paymentService.confirmPayment(req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus12.OK,
    message: "Payment confirmed successfully",
    data: result
  });
});
var getMyPayments2 = catchAsync(async (req, res) => {
  const result = await paymentService.getMyPayments(req.user.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus12.OK,
    message: "Payment history retrieved successfully",
    data: result
  });
});
var getPaymentById2 = catchAsync(async (req, res) => {
  const result = await paymentService.getPaymentById(req.params.id, req.user.id, req.user.role);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus12.OK,
    message: "Payment details retrieved successfully",
    data: result
  });
});
var paymentController = {
  createPayment: createPayment2,
  confirmPayment: confirmPayment2,
  getMyPayments: getMyPayments2,
  getPaymentById: getPaymentById2
};

// src/modules/Payment/payment.route.ts
var router6 = Router6();
router6.post("/create", auth("CUSTOMER"), paymentController.createPayment);
router6.post("/confirm", paymentController.confirmPayment);
router6.get("/", auth("CUSTOMER", "ADMIN"), paymentController.getMyPayments);
router6.get("/:id", auth("CUSTOMER", "ADMIN"), paymentController.getPaymentById);
var paymentRoutes = router6;

// src/modules/Review/review.route.ts
import { Router as Router7 } from "express";

// src/modules/Review/review.controller.ts
import httpStatus14 from "http-status";

// src/modules/Review/review.service.ts
import httpStatus13 from "http-status";
var createReview = async (customerId, payload) => {
  const { gearId, rentalOrderId, rating, comment } = payload;
  if (rating < 1 || rating > 5) {
    throw new ApiError(httpStatus13.BAD_REQUEST, "Rating must be between 1 and 5");
  }
  const order = await prisma.rentalOrder.findUnique({
    where: { id: rentalOrderId },
    include: { items: true }
  });
  if (!order) {
    throw new ApiError(httpStatus13.NOT_FOUND, "Rental order not found");
  }
  if (order.customerId !== customerId) {
    throw new ApiError(httpStatus13.FORBIDDEN, "You can only review your own rentals");
  }
  if (order.status !== "RETURNED") {
    throw new ApiError(httpStatus13.BAD_REQUEST, "You can only leave a review after the gear has been returned");
  }
  const rentedThisGear = order.items.some((item) => item.gearId === gearId);
  if (!rentedThisGear) {
    throw new ApiError(httpStatus13.BAD_REQUEST, "This gear was not part of the given rental order");
  }
  const existingReview = await prisma.review.findUnique({
    where: {
      customerId_gearId_rentalOrderId: { customerId, gearId, rentalOrderId }
    }
  });
  if (existingReview) {
    throw new ApiError(httpStatus13.CONFLICT, "You have already reviewed this gear for this rental");
  }
  return prisma.review.create({
    data: { customerId, gearId, rentalOrderId, rating, comment }
  });
};
var getReviewsForGear = async (gearId) => {
  return prisma.review.findMany({
    where: { gearId },
    include: { customer: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" }
  });
};
var reviewService = {
  createReview,
  getReviewsForGear
};

// src/modules/Review/review.controller.ts
var createReview2 = catchAsync(async (req, res) => {
  const result = await reviewService.createReview(req.user.id, req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus14.CREATED,
    message: "Review submitted successfully",
    data: result
  });
});
var getReviewsForGear2 = catchAsync(async (req, res) => {
  const result = await reviewService.getReviewsForGear(req.params.gearId);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus14.OK,
    message: "Reviews retrieved successfully",
    data: result
  });
});
var reviewController = {
  createReview: createReview2,
  getReviewsForGear: getReviewsForGear2
};

// src/modules/Review/review.route.ts
var router7 = Router7();
router7.post("/", auth("CUSTOMER"), reviewController.createReview);
router7.get("/gear/:gearId", reviewController.getReviewsForGear);
var reviewRoutes = router7;

// src/modules/Admin/admin.route.ts
import { Router as Router8 } from "express";

// src/modules/Admin/admin.controller.ts
import httpStatus15 from "http-status";

// src/modules/Admin/admin.service.ts
var getAllGear2 = async () => {
  return prisma.gear.findMany({
    include: {
      category: true,
      provider: { select: { id: true, name: true, email: true } }
    },
    orderBy: { createdAt: "desc" }
  });
};
var getAllRentals = async () => {
  return prisma.rentalOrder.findMany({
    include: {
      customer: { select: { id: true, name: true, email: true } },
      items: { include: { gear: { select: { id: true, name: true } } } },
      payments: true
    },
    orderBy: { createdAt: "desc" }
  });
};
var getDashboardStats = async () => {
  const [totalUsers, totalCustomers, totalProviders, totalGear, totalOrders, totalRevenue] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.user.count({ where: { role: "PROVIDER" } }),
    prisma.gear.count(),
    prisma.rentalOrder.count(),
    prisma.payment.aggregate({
      where: { status: "COMPLETED" },
      _sum: { amount: true }
    })
  ]);
  return {
    totalUsers,
    totalCustomers,
    totalProviders,
    totalGear,
    totalOrders,
    totalRevenue: totalRevenue._sum.amount ?? 0
  };
};
var adminService = {
  getAllGear: getAllGear2,
  getAllRentals,
  getDashboardStats
};

// src/modules/Admin/admin.controller.ts
var getAllUsers3 = catchAsync(async (req, res) => {
  const { role, searchTerm } = req.query;
  const result = await userService.getAllUsers({
    role,
    searchTerm
  });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus15.OK,
    message: "Users retrieved successfully",
    data: result
  });
});
var updateUserStatus3 = catchAsync(async (req, res) => {
  const result = await userService.updateUserStatus(req.params.id, req.body.activeStatus);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus15.OK,
    message: "User status updated successfully",
    data: result
  });
});
var getAllGear3 = catchAsync(async (req, res) => {
  const result = await adminService.getAllGear();
  sendResponse(res, {
    success: true,
    statusCode: httpStatus15.OK,
    message: "All gear listings retrieved successfully",
    data: result
  });
});
var getAllRentals2 = catchAsync(async (req, res) => {
  const result = await adminService.getAllRentals();
  sendResponse(res, {
    success: true,
    statusCode: httpStatus15.OK,
    message: "All rental orders retrieved successfully",
    data: result
  });
});
var getDashboardStats2 = catchAsync(async (req, res) => {
  const result = await adminService.getDashboardStats();
  sendResponse(res, {
    success: true,
    statusCode: httpStatus15.OK,
    message: "Dashboard stats retrieved successfully",
    data: result
  });
});
var adminController = {
  getAllUsers: getAllUsers3,
  updateUserStatus: updateUserStatus3,
  getAllGear: getAllGear3,
  getAllRentals: getAllRentals2,
  getDashboardStats: getDashboardStats2
};

// src/modules/Admin/admin.route.ts
var router8 = Router8();
router8.use(auth("ADMIN"));
router8.get("/users", adminController.getAllUsers);
router8.patch("/users/:id", adminController.updateUserStatus);
router8.get("/gear", adminController.getAllGear);
router8.get("/rentals", adminController.getAllRentals);
router8.get("/stats", adminController.getDashboardStats);
var adminRoutes = router8;

// src/app.ts
var app = express();
app.use(cors({
  origin: config_default.app_url,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.get("/", (req, res) => {
  res.send("GearUp API is running");
});
app.use("/api/auth", authRoutes);
app.use("/api/users", userRouters);
app.use("/api/categories", categoryRoutes);
app.use("/api/gear", gearRoutes);
app.use("/api/provider/gear", gearRoutes);
app.use("/api/rentals", rentalOrderRoutes);
app.use("/api/provider/orders", rentalOrderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin", adminRoutes);
var app_default = app;

// src/server.ts
var PORT = config_default.port;
async function main() {
  try {
    await prisma.$connect();
    console.log("Connected to the database successfully");
    app_default.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Error starting the server:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
}
main();
//# sourceMappingURL=server.js.map