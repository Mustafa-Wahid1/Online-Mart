import type { Metadata } from "next";
import { CreditCard, Mail, RotateCcw, Scale, ShoppingBag, Truck, UserRound } from "lucide-react";
import { ContactBlock, PolicyList, PolicyP, PolicyPage, type PolicySectionData } from "@/components/shared/policy-layout";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that apply when you create an account and shop at OnlineMart.",
  openGraph: {
    title: "Terms & Conditions | OnlineMart",
    description: "The terms that apply when you create an account and shop at OnlineMart.",
  },
};

const SECTIONS: PolicySectionData[] = [
  {
    id: "account",
    title: "Account",
    icon: UserRound,
    content: (
      <>
        <PolicyP>You need an account to place orders. By registering you confirm that the information you provide is accurate and up to date.</PolicyP>
        <PolicyList
          items={[
            "You are responsible for keeping your login details confidential and for all activity under your account.",
            "We may suspend or close accounts that are used for fraud, abuse or in breach of these terms.",
          ]}
        />
      </>
    ),
  },
  {
    id: "orders",
    title: "Orders",
    icon: ShoppingBag,
    content: (
      <>
        <PolicyP>Placing an order is an offer to buy. Stock is checked when you place your order, and an order is confirmed once payment is received.</PolicyP>
        <PolicyList
          items={[
            "Product images, descriptions and prices are shown as accurately as possible but may occasionally change or contain errors.",
            "Items may be limited in quantity per order, and availability is not guaranteed until your order is confirmed.",
            "You can cancel an order before it is processed. Unpaid orders are cancelled automatically when the payment window ends.",
          ]}
        />
      </>
    ),
  },
  {
    id: "payments",
    title: "Payments",
    icon: CreditCard,
    content: (
      <>
        <PolicyP>After you place an order you have 5 minutes to complete payment. If payment is not completed in that time, the order is cancelled and the items are released back to stock.</PolicyP>
        <PolicyList
          items={[
            "All prices are shown in the store currency and include applicable charges unless stated otherwise.",
            "Payments are processed through our payment gateway. If a payment fails, you can try again before the window ends.",
            "Refunds for cancelled or eligible returned orders are made to the original payment method.",
          ]}
        />
      </>
    ),
  },
  {
    id: "shipping",
    title: "Shipping",
    icon: Truck,
    content: (
      <>
        <PolicyP>You can choose home delivery or store pickup at checkout, together with a time slot that suits you. Please make sure your address and phone number are correct and that someone is available to receive the order.</PolicyP>
        <PolicyP>Full details about delivery areas, charges and timing are in our <a href="/shipping-policy" className="font-semibold text-primary underline">Shipping Policy</a>.</PolicyP>
      </>
    ),
  },
  {
    id: "returns",
    title: "Returns",
    icon: RotateCcw,
    content: (
      <>
        <PolicyP>Because many of our products are fresh and perishable, returns are handled case by case.</PolicyP>
        <PolicyList
          items={[
            "If an item arrives damaged, spoiled, incorrect or missing, contact us as soon as possible on the day of delivery with your order number.",
            "We may ask for a photo of the item to help us resolve the issue quickly.",
            "Approved cases are replaced or refunded. Items that were used or stored incorrectly after delivery cannot be returned.",
          ]}
        />
      </>
    ),
  },
  {
    id: "liability",
    title: "Liability",
    icon: Scale,
    content: (
      <>
        <PolicyP>We take care to supply fresh, high-quality products, but to the fullest extent permitted by law OnlineMart is not liable for indirect or consequential losses arising from the use of our website or products. Our total liability for any order is limited to the amount you paid for it.</PolicyP>
        <PolicyP>We may update these terms from time to time. Continued use of the store after changes are posted means you accept the updated terms.</PolicyP>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact Us",
    icon: Mail,
    content: (
      <>
        <PolicyP>Questions about these terms? Our team is happy to help:</PolicyP>
        <ContactBlock />
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms & Conditions"
      intro="Please read these terms carefully. They apply to your account, your orders and your use of the OnlineMart store."
      sections={SECTIONS}
      current="/terms"
    />
  );
}
