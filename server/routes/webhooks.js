const express = require('express');
const { query } = require('../db');
const router = express.Router();

router.post('/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const payload = JSON.parse(req.body.toString());
    
    switch (payload.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const sub = payload.data.object;
        const planMap = {};
        planMap[process.env.STRIPE_STARTER_PRICE] = 'starter';
        planMap[process.env.STRIPE_PRO_PRICE] = 'pro';
        planMap[process.env.STRIPE_BUSINESS_PRICE] = 'business';
        const plan = planMap[sub.items?.data?.[0]?.price?.id] || 'free';
        
        await query(
          `UPDATE users SET plan = $1 WHERE stripe_customer_id = $2`,
          [plan, sub.customer]
        );
        await query(
          `INSERT INTO subscriptions (user_id, plan, stripe_subscription_id, status, current_period_end)
           SELECT id, $1, $2, $3, to_timestamp($4) FROM users WHERE stripe_customer_id = $5
           ON CONFLICT (stripe_subscription_id) DO UPDATE SET plan=$1, status=$3, current_period_end=to_timestamp($4)`,
          [plan, sub.id, sub.status, sub.current_period_end, sub.customer]
        );
        break;
      }
      case 'customer.subscription.deleted': {
        const sub = payload.data.object;
        await query(
          `UPDATE users SET plan = 'free' WHERE stripe_customer_id = $1`, [sub.customer]
        );
        await query(
          `UPDATE subscriptions SET status = 'cancelled' WHERE stripe_subscription_id = $1`, [sub.id]
        );
        break;
      }
    }
    res.json({ received: true });
  } catch (err) {
    console.error('Stripe webhook error:', err);
    res.status(400).json({ error: 'Webhook processing failed' });
  }
});

module.exports = router;
