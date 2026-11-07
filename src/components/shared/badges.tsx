import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS, PAYMENT_STATUS, STOCK_STATUS } from "@/lib/constants";
import type { OrderStatus, PaymentStatus, StockStatus } from "@/types";

export const OrderStatusBadge = ({ status }: { status: OrderStatus }) => <Badge tone={ORDER_STATUS[status].tone}>{ORDER_STATUS[status].label}</Badge>;
export const PaymentBadge = ({ status }: { status: PaymentStatus }) => <Badge tone={PAYMENT_STATUS[status].tone}>{PAYMENT_STATUS[status].label}</Badge>;
export const StockBadge = ({ status }: { status: StockStatus }) => <Badge tone={STOCK_STATUS[status].tone}>{STOCK_STATUS[status].label}</Badge>;
