"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Search, Users } from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { StatusCard } from "@/components/common/status-card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminCustomers } from "@/hooks/use-admin";
import { formatDate } from "@/lib/format";

const PAGE_SIZE = 10;

export function AdminCustomersView() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<"" | "active" | "banned">("");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const customersQuery = useAdminCustomers({
    page,
    limit: PAGE_SIZE,
    status: status || undefined,
    search: appliedSearch || undefined,
  });

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const handleReset = () => {
    setSearchInput("");
    setAppliedSearch("");
    setStatus("");
    setPage(1);
  };

  const customers = customersQuery.data?.data ?? [];
  const pagination = customersQuery.data?.pagination;
  const totalCount = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Inspect registered customer accounts, addresses, and account status."
        badge={
          <Badge variant="outline">
            {totalCount} {totalCount === 1 ? "customer" : "customers"}
          </Badge>
        }
      />

      <Card>
        <CardContent className="p-4 sm:p-5">
          <form
            onSubmit={handleSearch}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="admin-customer-search">Search customers</Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="admin-customer-search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by name or email..."
                  className="pl-9"
                  maxLength={100}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-customer-status">Status</Label>
              <Select
                id="admin-customer-status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as "" | "active" | "banned");
                  setPage(1);
                }}
              >
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="banned">Banned</option>
              </Select>
            </div>

            <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-3">
              <Button type="submit" size="sm">
                Apply filters
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
              >
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {customersQuery.isPending ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      ) : customersQuery.isError ? (
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load customers"
          description={
            customersQuery.error instanceof Error
              ? customersQuery.error.message
              : "Please try again."
          }
          actions={
            <Button
              variant="outline"
              onClick={() => void customersQuery.refetch()}
            >
              Try again
            </Button>
          }
        />
      ) : customers.length === 0 ? (
        <StatusCard
          icon={<Users className="h-5 w-5" aria-hidden="true" />}
          title={
            appliedSearch || status
              ? "No matching customers"
              : "No customers yet"
          }
          description={
            appliedSearch || status
              ? "Try adjusting your search or status filter."
              : "Registered customers will appear here."
          }
        />
      ) : (
        <div className="space-y-4">
          {customers.map((customer) => (
            <Card key={customer.id}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/customers/${encodeURIComponent(customer.id)}`}
                      className="truncate font-semibold text-foreground hover:text-primary hover:underline"
                    >
                      {customer.name}
                    </Link>
                    <Badge
                      variant={
                        customer.status === "active" ? "soft" : "destructive"
                      }
                      className="capitalize"
                    >
                      {customer.status}
                    </Badge>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {customer.email} • Joined {formatDate(customer.createdAt)}
                  </p>
                  {customer.status === "banned" && customer.banReason && (
                    <p className="text-xs text-destructive">
                      Ban reason: {customer.banReason}
                    </p>
                  )}
                </div>

                <Link
                  href={`/admin/customers/${encodeURIComponent(customer.id)}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  View details
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </CardContent>
            </Card>
          ))}

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            ariaLabel="Admin customers pagination"
          />
        </div>
      )}
    </div>
  );
}
