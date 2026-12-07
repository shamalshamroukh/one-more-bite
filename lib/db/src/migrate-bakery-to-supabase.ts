import pg from "pg";

const { Pool } = pg;
const sourceUrl = process.env.DATABASE_URL;
const targetUrl = process.env.SUPABASE_DATABASE_URL;

if (!sourceUrl || !targetUrl) {
  throw new Error("Both the existing DATABASE_URL and SUPABASE_DATABASE_URL are required.");
}

if (sourceUrl === targetUrl) {
  throw new Error("Source and destination database URLs must be different.");
}

const source = new Pool({ connectionString: sourceUrl, max: 1 });
const destination = new Pool({ connectionString: targetUrl, max: 1 });

try {
  const [{ rows: customers }, { rows: orders }] = await Promise.all([
    source.query("SELECT * FROM public.bakery_customers ORDER BY id"),
    source.query("SELECT * FROM public.bakery_orders ORDER BY created_at, id"),
  ]);

  const client = await destination.connect();
  try {
    await client.query("BEGIN");

    for (const customer of customers) {
      await client.query(
        `INSERT INTO public.bakery_customers
          (id, email, name, phone, district, area, address, notes, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (id) DO NOTHING`,
        [
          customer.id,
          customer.email,
          customer.name,
          customer.phone,
          customer.district,
          customer.area,
          customer.address,
          customer.notes,
          customer.created_at,
        ],
      );
    }

    for (const order of orders) {
      await client.query(
        `INSERT INTO public.bakery_orders
          (id, customer_id, request_id, status, fulfilment, payment_status,
           items, delivery_details, subtotal_fils, discount_fils, delivery_fils,
           total_fils, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
         ON CONFLICT (id) DO NOTHING`,
        [
          order.id,
          order.customer_id,
          order.request_id,
          order.status,
          order.fulfilment,
          order.payment_status,
          order.items,
          order.delivery_details,
          order.subtotal_fils,
          order.discount_fils,
          order.delivery_fils,
          order.total_fils,
          order.created_at,
          order.updated_at,
        ],
      );
    }

    const { rows: verification } = await client.query(
      `SELECT
        (SELECT count(*)::int FROM public.bakery_customers) AS customers,
        (SELECT count(*)::int FROM public.bakery_orders) AS orders,
        (SELECT count(*)::int FROM public.bakery_customers WHERE id = ANY($1::text[])) AS copied_customers,
        (SELECT count(*)::int FROM public.bakery_orders WHERE id = ANY($2::uuid[])) AS copied_orders`,
      [
        customers.map((customer) => customer.id),
        orders.map((order) => order.id),
      ],
    );
    const result = verification[0] as {
      customers: number;
      orders: number;
      copied_customers: number;
      copied_orders: number;
    };

    if (
      result.copied_customers !== customers.length ||
      result.copied_orders !== orders.length
    ) {
      throw new Error("Not all source bakery records were verified in Supabase.");
    }

    await client.query("COMMIT");
    console.info(
      `Verified migration: ${result.copied_customers} customer profiles and ${result.copied_orders} orders copied. Source records were left unchanged.`,
    );
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
} finally {
  await Promise.all([source.end(), destination.end()]);
}
