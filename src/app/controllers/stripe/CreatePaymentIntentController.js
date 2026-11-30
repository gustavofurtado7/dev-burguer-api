import * as Yup from 'yup';
import stripe from '../../../config/stripe.js';
import Product from '../../models/Product.js';

const calculateOrderAmount = (items, dbProducts) => {
  return items.reduce((acc, item) => {
    const product = dbProducts.find((p) => p.id === item.id);
    return acc + product.price * item.quantity;
  }, 0);
};

class CreatePaymentIntentController {
  async store(req, res) {
    const schema = Yup.object({
      products: Yup.array()
        .min(1)
        .required()
        .of(
          Yup.object().shape({
            id: Yup.number().required(),
            quantity: Yup.number().integer().min(1).required(),
            price: Yup.number().required(),
          }),
        ),
    });

    try {
      schema.validateSync(req.body, { abortEarly: false, strict: true });
    } catch (error) {
      return res.status(400).json({ error: error.errors });
    }

    const { products } = req.body;
    const productIds = products.map((product) => product.id);

    const dbProducts = await Product.findAll({
      where: {
        id: productIds,
      },
    });

    const foundIds = new Set(dbProducts.map((product) => product.id));
    const missingIds = productIds.filter((id) => !foundIds.has(id));

    if (missingIds.length > 0) {
      return res.status(404).json({
        error: `Products not found: ${missingIds.join(', ')}`,
      });
    }

    const amount = calculateOrderAmount(products, dbProducts);

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: 'brl',
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return res.status(200).json({
        clientSecret: paymentIntent.client_secret,
        dpmCheckerLink: `https://dashboard.stripe.com/settings/payment_methods/review?transaction_id=${paymentIntent.id}`,
      });
    } catch (error) {
      return res.status(error.statusCode || 500).json({
        error: error.message,
      });
    }
  }
}

export default new CreatePaymentIntentController();
