import express, { Router } from "express";
import { paymentController } from "./payment.controller";
import { auth } from "../../middlewares/auth";

const router = Router();

// ⚠️ Stripe webhook MUST use express.raw() to get the raw Buffer for signature verification.
// It must be registered BEFORE express.json() parses the body, so we define it first.
router.post(
    "/webhook",
    express.raw({ type: "application/json" }),
    paymentController.stripeWebhook
);

// Customer: create a Stripe payment intent for a rental order
router.post("/create", auth("CUSTOMER"), paymentController.createPayment);

// Manual confirm — use this in Postman for testing (bypasses Stripe dashboard)
router.post("/confirm", paymentController.confirmPayment);

// Customer / Admin: payment history and details
router.get("/", auth("CUSTOMER", "ADMIN"), paymentController.getMyPayments);
router.get("/:id", auth("CUSTOMER", "ADMIN"), paymentController.getPaymentById);

export const paymentRoutes = router;
