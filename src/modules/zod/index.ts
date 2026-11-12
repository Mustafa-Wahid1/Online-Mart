import { z } from "zod";
import { ADJUST_REASONS, CANCEL_REASONS } from "@/lib/constants";

const email = z.string().min(1, "Enter your email").email("Enter a valid email address");
const phone = z.string().refine((v) => v.trim() === "" || /^\+?[\d\s-]{7,15}$/.test(v.trim()), "Enter a valid phone number");
export const UK_POSTCODE = /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s?\d[A-Za-z]{2}$/;
const postcode = z.string().regex(UK_POSTCODE, "Enter a valid UK postcode");
const money = z.string().regex(/^\d+(\.\d{1,2})?$/, "Enter a price like 2.49").refine((v) => Number(v) > 0, "Price must be above 0");
const whole = (msg: string) => z.string().regex(/^[1-9]\d*$/, msg);

export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password") });
export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name"),
    email,
    phone,
    password: z.string().min(8, "Password must be 8-72 characters").max(72, "Password must be 8-72 characters"),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Passwords do not match" });
const otp = z.string().regex(/^\d{6}$/, "Enter the 6-digit code");
export const otpSchema = z.object({ otp });
export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z
  .object({
    otp,
    password: z.string().min(8, "Password must be 8-72 characters").max(72, "Password must be 8-72 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });
export const profileSchema = z.object({ name: z.string().trim().min(2, "Enter your full name"), phone });
export const addressSchema = z.object({
  label: z.string().trim().max(50).optional().or(z.literal("")),
  phone: z
    .string()
    .trim()
    .max(20, "Phone is too long")
    .refine((v) => v === "" || /^[+]?[\d\s-]{7,20}$/.test(v), "Enter a valid phone number"),
  houseNo: z.string().trim().max(50).optional().or(z.literal("")),
  line: z.string().trim().min(3, "Enter street / area"),
  line2: z.string().trim().max(200).optional().or(z.literal("")),
  landmark: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().min(1, "Enter the city"),
  county: z.string().trim().max(100).optional().or(z.literal("")),
  postcode: z.string().trim().min(3, "Enter postcode / area code").max(20),
  isDefault: z.boolean(),
});

export const checkoutSchema = z
  .object({
    type: z.enum(["DELIVERY", "PICKUP"]),
    addressId: z.string(), // "new" or a saved address id
    phone: z.string(),
    houseNo: z.string(),
    line: z.string(),
    line2: z.string(),
    landmark: z.string(),
    city: z.string(),
    county: z.string(),
    postcode: z.string(),
    saveAddress: z.boolean(),
    scheduledAt: z.string(),
  })
  .superRefine((d, ctx) => {
    const bad = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    // A time slot is required for BOTH delivery and pickup.
    if (!d.scheduledAt) bad("scheduledAt", d.type === "PICKUP" ? "Please choose a pickup time" : "Please choose a delivery time");
    if (d.type === "PICKUP") return;
    if (d.addressId !== "new") return;
    if (d.phone.trim() && (d.phone.trim().length < 7 || !/^[+]?[\d\s-]{7,20}$/.test(d.phone.trim()))) {
      bad("phone", "Enter a valid phone number");
    }
    if (d.line.trim().length < 3) bad("line", "Enter street / area");
    if (!d.city.trim()) bad("city", "Enter the city");
    if (!d.postcode.trim() || d.postcode.trim().length < 3) bad("postcode", "Enter postcode / area code");
  });
export const paymentSchema = z.object({
  number: z.string().refine((v) => /^\d{16}$/.test(v.replace(/\s/g, "")), "Enter a 16-digit card number"),
  name: z.string().trim().min(2, "Enter the name on the card"),
  expiry: z.string().refine((v) => {
    const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(v);
    return !!m && new Date(2000 + Number(m[2]), Number(m[1]), 1) > new Date();
  }, "Enter a valid future date (MM/YY)"),
  cvc: z.string().regex(/^\d{3}$/, "Enter the 3-digit CVC"),
});
export const cancelSchema = z
  .object({ reason: z.enum(CANCEL_REASONS), note: z.string() })
  .refine((d) => d.reason !== "Other" || d.note.trim().length >= 3, { path: ["note"], message: "Please tell us why (required for Other)" });
export const productSchema = z
  .object({
    name: z.string().trim().min(1, "bhai name is required"),
    categoryId: z.string().min(1, "Choose a category"),
    price: money,
    unit: z.string().trim().min(1, "Enter a unit, e.g. kg"),
    minQty: whole("Whole number, at least 1"),
    maxQty: whole("Whole number, at least 1"),
    description: z.string(),
    active: z.boolean(),
  })
  .refine((d) => Number(d.maxQty) >= Number(d.minQty), { path: ["maxQty"], message: "Max must be at least min" });
export const categorySchema = z.object({ name: z.string().trim().min(1, "bhai name is required"), parentId: z.string(), active: z.boolean() });
export const adjustSchema = z.object({
  productId: z.string().min(1, "Choose a product"),
  reason: z.enum(ADJUST_REASONS),
  qty: z.string().regex(/^-?[1-9]\d*$/, "Enter a whole number, e.g. 20 or -3"),
  note: z.string(),
});
export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;
export type OtpForm = z.infer<typeof otpSchema>;
export type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;
export type ProfileForm = z.infer<typeof profileSchema>;
export type AddressForm = z.infer<typeof addressSchema>;
export type CheckoutForm = z.infer<typeof checkoutSchema>;
export type PaymentForm = z.infer<typeof paymentSchema>;
export type CancelForm = z.infer<typeof cancelSchema>;
export type ProductForm = z.infer<typeof productSchema>;
export type CategoryForm = z.infer<typeof categorySchema>;
export type AdjustForm = z.infer<typeof adjustSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(100),
  email,
  phone: phone.optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Enter a subject").max(200),
  message: z.string().trim().min(10, "Message should be at least 10 characters").max(5000),
});
export type ContactForm = z.infer<typeof contactSchema>;

export const trackOrderSchema = z.object({
  orderId: z.string().trim().min(3, "Enter your order ID"),
  email,
});
export type TrackOrderForm = z.infer<typeof trackOrderSchema>;

export const returnSchema = z.object({
  orderId: z.string().min(1, "Select an order"),
  reason: z.enum([
    "DAMAGED",
    "WRONG_ITEM",
    "NOT_AS_DESCRIBED",
    "QUALITY_ISSUE",
    "CHANGED_MIND",
    "OTHER",
  ]),
  comments: z.string().max(2000).optional().or(z.literal("")),
  itemProductIds: z.array(z.string()).min(1, "Select at least one item"),
});
export type ReturnForm = z.infer<typeof returnSchema>;
