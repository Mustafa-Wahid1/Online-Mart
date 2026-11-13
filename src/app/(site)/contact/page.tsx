"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { Field } from "@/components/shared/field";
import { Reveal } from "@/components/shared/reveal";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { contactSchema, type ContactForm } from "@/modules/zod";
import { submitContact } from "@/lib/networking/client";
import { errMsg } from "@/lib/api-error";
import { BlockAdmin } from "@/components/shared/block-admin";

function ContactPageContent() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", subject: "", message: "" },
  });

  const onSubmit = async (values: ContactForm) => {
    try {
      await submitContact({
        name: values.name,
        email: values.email,
        phone: values.phone || undefined,
        subject: values.subject,
        message: values.message,
      });
      toast.success("Message sent", { description: "We'll get back to you soon." });
      reset();
    } catch (e) {
      toast.error("Could not send message", { description: errMsg(e) });
    }
  };

  return (
    <>
      <PageHero title="Contact Us" crumbs={[{ label: "Contact" }]} />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-5 lg:grid-cols-5">
        <Reveal variant="up" className="lg:col-span-3">
          <Card>
            <CardTitle className="mb-4">Send us a message</CardTitle>
            <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" error={errors.name?.message}>
                  <Input placeholder="Jane Smith" autoComplete="name" {...register("name")} />
                </Field>
                <Field label="Email" error={errors.email?.message}>
                  <Input type="email" placeholder="you@example.com" autoComplete="email" {...register("email")} />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Phone (optional)" error={errors.phone?.message}>
                  <Input type="tel" placeholder="+44 7700 900123" autoComplete="tel" {...register("phone")} />
                </Field>
                <Field label="Subject" error={errors.subject?.message}>
                  <Input placeholder="How can we help?" {...register("subject")} />
                </Field>
              </div>
              <Field label="Message" error={errors.message?.message}>
                <Textarea rows={6} placeholder="Tell us a bit more…" {...register("message")} />
              </Field>
              <div className="flex justify-end">
                <Button type="submit" loading={isSubmitting} loadingText="Sending…">
                  Send message
                </Button>
              </div>
            </form>
          </Card>
        </Reveal>

        <Reveal variant="up" delay={80} className="lg:col-span-2">
          <Card className="h-full">
            <CardTitle className="mb-4">Store information</CardTitle>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  12 Market Street
                  <br />
                  London, EC1A 1BB
                  <br />
                  United Kingdom
                </span>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
                <a href="mailto:support@onlinemart.example" className="hover:text-primary">
                  support@onlinemart.example
                </a>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-primary" />
                <a href="tel:+442071234567" className="hover:text-primary">
                  +44 20 7123 4567
                </a>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  Mon–Fri: 8:00 – 20:00
                  <br />
                  Sat: 9:00 – 18:00
                  <br />
                  Sun: 10:00 – 16:00
                </span>
              </li>
            </ul>
          </Card>
        </Reveal>
      </div>
    </>
  );
}

export default function ContactPage() {
  return (
    <BlockAdmin>
      <ContactPageContent />
    </BlockAdmin>
  );
}
