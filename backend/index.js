require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Stripe = require('stripe');
const admin = require('firebase-admin');

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('⚠️ STRIPE_SECRET_KEY no está definido. Configúralo en un archivo .env dentro de /server');
}

const stripe = Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_xxx');

// Inicializar Firebase Admin (configura GOOGLE_APPLICATION_CREDENTIALS o un serviceAccountKey.json)
let db = null;
try {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
  }
  db = admin.firestore();
} catch (e) {
  console.warn('⚠️ No se ha podido inicializar Firebase Admin. El webhook no podrá actualizar pedidos hasta que configures las credenciales.');
}

const app = express();
app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || null;

app.post('/create-checkout-session', async (req, res) => {
  try {
    const { items, userId } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'No hay productos en el carrito.' });
    }

    const lineItems = items.map((item) => ({
      price_data: {
        currency: 'eur',
        product_data: {
          name: item.name,
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    }));

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: lineItems,
      success_url: 'http://localhost:4200/account?checkout=success',
      cancel_url: 'http://localhost:4200/cart?checkout=cancelled',
      metadata: {
        userId: userId || '',
      },
    });

    res.json({ url: session.url, id: session.id });
  } catch (err) {
    console.error('Error al crear sesión de Stripe:', err);
    res.status(500).json({ error: 'No se ha podido iniciar el pago.' });
  }
});

// Webhook para crear/actualizar pedidos en Firestore cuando Stripe confirma el pago
app.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  let event = req.body;

  if (endpointSecret) {
    const sig = req.headers['stripe-signature'];
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } catch (err) {
      console.error('⚠️  Webhook signature verification failed.', err.message);
      return res.sendStatus(400);
    }
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    console.log('💰 Pago completado para sesión', session.id, 'usuario', session.metadata?.userId);

    if (db) {
      try {
        // Recuperar la sesión con las líneas de pedido
        const fullSession = await stripe.checkout.sessions.retrieve(session.id, {
          expand: ['line_items', 'line_items.data.price.product'],
        });

        const lineItems = fullSession.line_items?.data || [];

        const items = lineItems.map((li) => ({
          productId: 0, // no tenemos el ID interno, solo el nombre
          name: li.description || li.price?.product?.name || 'Producto',
          price: (li.amount_subtotal || 0) / 100 / (li.quantity || 1),
          quantity: li.quantity || 1,
        }));

        const amount = (fullSession.amount_total || 0) / 100;
        const userId = fullSession.metadata?.userId || '';

        const order = {
          userId,
          amount,
          createdAt: new Date().toISOString(),
          status: 'paid',
          shippingStatus: 'processing',
          stripeSessionId: fullSession.id,
          items,
        };

        await db.collection('orders').add(order);
        console.log('✅ Pedido creado en Firestore para sesión', fullSession.id);
      } catch (err) {
        console.error('Error al crear pedido en Firestore desde el webhook:', err);
      }
    }
  }

  res.json({ received: true });
});

const PORT = process.env.PORT || 4242;
app.listen(PORT, () => {
  console.log(`Stripe server escuchando en http://localhost:${PORT}`);
});
