import { Router } from "express";

import { paymentWebhook } from "../controllers/payment.controller";

const router = Router();

router.post("/webhook", paymentWebhook);

export default router;
