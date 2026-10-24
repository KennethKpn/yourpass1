import { FEDAPAY_BASE, getAppBaseUrl } from "@/lib/fedapay";

export interface CreateDonationPaymentInput {
  amount: number;
  cause_id: string;
  cause_title: string;
  user_id?: string;
  customer: {
    firstname: string;
    lastname: string;
    email: string;
    phone_number?: string;
  };
  message?: string;
  is_anonymous?: boolean;
}

export async function createFedaPayDonation(input: CreateDonationPaymentInput) {
  const secret = process.env.FEDAPAY_SECRET_KEY;
  if (!secret) throw new Error("FEDAPAY_SECRET_KEY manquant");

  const baseUrl = getAppBaseUrl();
  const FEDAPAY_ENV = process.env.FEDAPAY_ENV || "sandbox";

  const txPayload = {
    amount: input.amount,
    currency: { iso: "XOF" },
    description: `Don YourPass — ${input.cause_title}`,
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
      type: "donation",
      cause_id: String(input.cause_id),
      cause_title: input.cause_title,
      user_id: input.user_id || "",
      customer_name: `${input.customer.firstname} ${input.customer.lastname}`.trim(),
      customer_email: input.customer.email,
      message: input.message || "",
      is_anonymous: input.is_anonymous ? "true" : "false",
    },
    callback_url: `${baseUrl}/dons/merci`,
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
