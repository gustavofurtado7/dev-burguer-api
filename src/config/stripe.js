import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  try {
    process.loadEnvFile();
  } catch {
    // Ignore when .env is absent and environment variables are provided externally
  }
}

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing STRIPE_SECRET_KEY environment variable.');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export default stripe;
