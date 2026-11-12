import type { Metadata } from "next";
import { Cookie, Database, Lock, Mail, Settings2 } from "lucide-react";
import { ContactBlock, PolicyList, PolicyP, PolicyPage, type PolicySectionData } from "@/components/shared/policy-layout";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How OnlineMart collects, uses and protects your personal information.",
  openGraph: {
    title: "Privacy Policy | OnlineMart",
    description: "How OnlineMart collects, uses and protects your personal information.",
  },
};

const SECTIONS: PolicySectionData[] = [
  {
    id: "information-we-collect",
    title: "Information We Collect",
    icon: Database,
    content: (
      <>
        <PolicyP>We collect only the information we need to run your account and fulfil your orders:</PolicyP>
        <PolicyList
          items={[
            <><b className="text-foreground">Account details</b> — your name, email address, phone number and password (stored securely).</>,
            <><b className="text-foreground">Delivery details</b> — saved addresses, landmarks and preferred pickup or delivery time slots.</>,
            <><b className="text-foreground">Order information</b> — the items you buy, order totals, payment status and order history.</>,
            <><b className="text-foreground">Usage information</b> — basic device and browser data, pages visited and items added to your cart or wishlist.</>,
          ]}
        />
      </>
    ),
  },
  {
    id: "how-we-use-it",
    title: "How We Use It",
    icon: Settings2,
    content: (
      <>
        <PolicyP>Your information is used to:</PolicyP>
        <PolicyList
          items={[
            "Create and manage your account and process your orders, payments and refunds.",
            "Deliver your groceries or prepare them for pickup, and keep you updated on your order status.",
            "Respond to your questions and provide customer support.",
            "Improve our products, website performance and shopping experience.",
            "Protect our store against fraud, misuse and security threats.",
          ]}
        />
        <PolicyP>We do not sell your personal information. We share it only with service providers who help us operate the store (for example, payment processing and delivery), or when required by law.</PolicyP>
      </>
    ),
  },
  {
    id: "data-security",
    title: "Data Security",
    icon: Lock,
    content: (
      <>
        <PolicyP>We use reasonable technical and organisational measures to protect your information from unauthorised access, loss or misuse. Passwords are stored in protected form and payments are handled through our payment gateway.</PolicyP>
        <PolicyP>No online service can be guaranteed to be 100% secure. Please keep your password private and log out when using a shared device. If you suspect unauthorised use of your account, contact us right away.</PolicyP>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    icon: Cookie,
    content: (
      <>
        <PolicyP>We use cookies and similar browser storage to keep you signed in, remember your cart and theme preference, and understand how the site is used.</PolicyP>
        <PolicyP>You can clear or block cookies from your browser settings. Some features, such as staying logged in or keeping items in your cart, may not work properly if you do.</PolicyP>
      </>
    ),
  },
  {
    id: "contact-us",
    title: "Contact Us",
    icon: Mail,
    content: (
      <>
        <PolicyP>To access, update or delete your personal information, or if you have any question about this policy, get in touch with us:</PolicyP>
        <ContactBlock />
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy Policy"
      intro="Your privacy matters to us. This policy explains what information we collect, why we collect it and how we look after it."
      sections={SECTIONS}
      current="/privacy"
    />
  );
}
