import Link from "next/link";
import { Package } from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
import { StatusCard } from "@/components/common/status-card";
import { buttonVariants } from "@/components/ui/button";

export default function CustomerOrdersPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Order History"
        description="Review your past and active GreenBasket orders."
      />
      <StatusCard
        icon={<Package className="h-5 w-5" aria-hidden="true" />}
        title="Order history module coming next"
        description="Your customer account layout and role guard are ready. Order listing, details, and pending cancellations will connect to /api/orders/me in the next phase."
        actions={
          <Link
            href="/account"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Back to overview
          </Link>
        }
      />
    </div>
  );
}
