const FEDAPAY_ENV = process.env.FEDAPAY_ENV || "sandbox";

export const FEDAPAY_BASE =
  FEDAPAY_ENV === "live"
    ? "https://api.fedapay.com/v1"
    : "https://sandbox-api.fedapay.com/v1";

export function getAppBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.CALLBACK_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

export interface CreatePaymentInput {
  amount: number;
  customer: {
    firstname: string;
    lastname: string;
    email: string;
    phone_number?: string;
  };
  event_id: string;
  event_title?: string;
  ticket_type: string;
  quantity: number;
  user_id?: string;
}

export async function createFedaPayTransaction(input: CreatePaymentInput) {
  const secret = process.env.FEDAPAY_SECRET_KEY;
  if (!secret) throw new Error("FEDAPAY_SECRET_KEY manquant");

  const baseUrl = getAppBaseUrl();

  const txPayload = {
    amount: input.amount,
    currency: { iso: "XOF" },
    description: `YourPass — ${input.event_title || "Événement"}`,
    customer: {
      firstname: input.customer.firstname,
      lastname: input.customer.lastname,
      email: input.customer.email,
      ...(input.customer.phone_number
        ? {
            phone_number: {
              number: input.customer.phone_number
                .replace(/\D/g, "")
                .replace(/^229/, ""),
              country: "BJ",
            },
          }
        : {}),
    },
    custom_metadata: {
      event_id: String(input.event_id),
      event_title: input.event_title || "",
      ticket_type: input.ticket_type,
      quantity: String(input.quantity),
      user_id: input.user_id || "",
      customer_name: `${input.customer.firstname} ${input.customer.lastname}`.trim(),
      customer_email: input.customer.email,
    },
    callback_url: `${baseUrl}/checkout/success`,
  };

  const txResponse = await fetch(`${FEDAPAY_BASE}/transactions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(txPayload),
  });

  const txData = await txResponse.json();
  if (!txResponse.ok) {
    throw new Error(txData.message || txData.error || "Erreur FedaPay");
  }

  const tx = txData?.v1?.transaction ?? txData?.transaction ?? txData;
  const txId = tx?.id;
  if (!txId) throw new Error("ID transaction FedaPay manquant");

  const tokenResponse = await fetch(`${FEDAPAY_BASE}/transactions/${txId}/token`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      Accept: "application/json",
    },
  });

  const tokenData = await tokenResponse.json();
  if (!tokenResponse.ok) {
    throw new Error(tokenData.message || "Erreur token FedaPay");
  }

  const tokenStr = tokenData?.token ?? tokenData?.v1?.token?.token ?? null;
  const paymentUrl =
    tokenData?.url ??
    tokenData?.v1?.url ??
    (tokenStr
      ? `https://checkout${FEDAPAY_ENV !== "live" ? "-sandbox" : ""}.fedapay.com/v1/checkout/${tokenStr}`
      : null);

  if (!paymentUrl) throw new Error("URL de paiement non générée");

  return { transaction_id: txId, payment_url: paymentUrl };
}
