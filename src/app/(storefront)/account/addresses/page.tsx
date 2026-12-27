import Link from "next/link";
import { MapPin } from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
import { StatusCard } from "@/components/common/status-card";
import { buttonVariants } from "@/components/ui/button";

export default function CustomerAddressesPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Delivery Addresses"
        description="Manage saved addresses for GreenBasket deliveries."
      />
      <StatusCard
        icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
        title="Address book module coming next"
        description="Your customer account layout and role guard are ready. Address CRUD will connect to /api/customers/me/addresses in the next phase."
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
