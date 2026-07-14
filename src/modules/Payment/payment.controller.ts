import httpStatus from "http-status";
import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { paymentService } from "./payment.service";
import config from "../../config";

// POST /api/payments/create
const createPayment = catchAsync(async (req: Request, res: Response) => {
    const result = await paymentService.createPayment(req.user!.id, req.body);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.CREATED,
        message: "Payment session created successfully",
        data: result,
    });
});

// POST /api/payments/confirm  (manual confirm — for testing in Postman)
const confirmPayment = catchAsync(async (req: Request, res: Response) => {
    const result = await paymentService.confirmPayment(req.body);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Payment confirmed successfully",
        data: result,
    });
});

// POST /api/payments/webhook  (called automatically by Stripe — NOT for Postman)
const stripeWebhook = async (req: Request, res: Response) => {
    const signature = req.headers["stripe-signature"] as string;

    if (!signature) {
        res.status(httpStatus.BAD_REQUEST).json({ message: "Missing stripe-signature header" });
        return;
    }

    try {
        const result = await paymentService.handleStripeWebhook(
            req.body,                           // raw Buffer (must use express.raw() on this route)
            signature,
            config.stripe_webhook_secret as string
        );
        res.status(httpStatus.OK).json(result);
    } catch (error: any) {
        console.error("Stripe webhook error:", error.message);
        res.status(httpStatus.BAD_REQUEST).json({ message: error.message });
    }
};

// GET /api/payments
const getMyPayments = catchAsync(async (req: Request, res: Response) => {
    const result = await paymentService.getMyPayments(req.user!.id);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Payment history retrieved successfully",
        data: result,
    });
});

// GET /api/payments/:id
const getPaymentById = catchAsync(async (req: Request, res: Response) => {
    const result = await paymentService.getPaymentById(
        req.params.id as string,
        req.user!.id,
        req.user!.role
    );

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Payment details retrieved successfully",
        data: result,
    });
});

export const paymentController = {
    createPayment,
    confirmPayment,
    stripeWebhook,
    getMyPayments,
    getPaymentById,
};
