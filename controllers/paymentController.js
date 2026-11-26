const crypto = require('crypto');
const Razorpay = require('razorpay');

const getRazorpayClient = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return null;
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
};

const createOrder = async (req, res) => {
  const { amount, currency = 'INR', receipt } = req.body || {};
  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({ message: 'Valid amount is required' });
  }

  const razorpay = getRazorpayClient();
  if (!razorpay) {
    return res.status(500).json({ message: 'Razorpay credentials are not configured' });
  }

  try {
    const order = await razorpay.orders.create({
      amount: Math.round(numericAmount * 100),
      currency,
      receipt: receipt || `booking_receipt_${Date.now()}`,
    });

    return res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    const message =
      error?.error?.description || error?.message || 'Failed to create Razorpay order';
    return res.status(500).json({ message });
  }
};

const verifyPayment = (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({
      verified: false,
      message: 'Payment verification failed',
    });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return res.status(500).json({ message: 'Razorpay credentials are not configured' });
  }

  const generatedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const sigBuffer = Buffer.from(String(razorpay_signature), 'utf8');
  const genBuffer = Buffer.from(generatedSignature, 'utf8');

  const isValid =
    sigBuffer.length === genBuffer.length && crypto.timingSafeEqual(sigBuffer, genBuffer);

  if (!isValid) {
    return res.status(400).json({
      verified: false,
      message: 'Payment verification failed',
    });
  }

  return res.status(200).json({
    verified: true,
    paymentId: razorpay_payment_id,
  });
};

module.exports = {
  createOrder,
  verifyPayment,
};
