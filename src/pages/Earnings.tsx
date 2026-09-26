import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Home,
  Wallet,
  Truck,
  Package,
  ReceiptText,
  Boxes,
  PlusCircle,
} from "lucide-react";
import {
  buildEarningsSummary,
  sampleStatements,
  type Statement,
} from "@/data/earnings";

/** Format an amount as Bangladeshi Taka, e.g. 7661 -> "৳7,661". */
function formatTk(value: number): string {
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(Math.round(value));
  return `${sign}৳${abs.toLocaleString("en-US")}`;
}

interface EarningsProps {
  /** Inject real statements here once wired to a backend. */
  statements?: Statement[];
}

const Earnings = ({ statements = sampleStatements }: EarningsProps) => {
  const summary = useMemo(
    () => buildEarningsSummary(statements),
    [statements],
  );

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container mx-auto max-w-5xl px-4 py-10">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary">
                <Wallet className="h-5 w-5 text-primary-foreground" />
              </div>
              <h1 className="text-3xl font-bold text-primary">Earnings summary</h1>
            </div>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Every verified payment statement rolled into one merchant view — total
              sell by CRM, minus delivery charge, then charges down to your net bill.
            </p>
          </div>
          <Link to="/">
            <Button variant="outline" size="sm">
              <Home className="mr-2 h-4 w-4" />
              Home
            </Button>
          </Link>
        </div>

        {/* Context badges */}
        <div className="mb-6 flex flex-wrap gap-2">
          <Badge variant="outline" className="gap-1">
            <ReceiptText className="h-3.5 w-3.5" />
            {summary.statementCount} statements
          </Badge>
          <Badge variant="outline" className="gap-1">
            <Boxes className="h-3.5 w-3.5" />
            {summary.parcelCount} parcels
          </Badge>
          {summary.sellByCrm.map((c) => (
            <Badge key={c.crm} variant="secondary" className="gap-1">
              <Truck className="h-3.5 w-3.5" />
              {c.label}
            </Badge>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Left: the running summary */}
          <div className="space-y-6 lg:col-span-3">
            {/* 1. Total sell by CRM */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    1
                  </span>
                  Total sell amount
                </CardTitle>
                <CardDescription>Cash collected, grouped by CRM.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {summary.sellByCrm.map((c) => (
                  <div
                    key={c.crm}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Truck className="h-4 w-4" />
                      {c.label}
                      <span className="text-xs text-muted-foreground/70">
                        · {c.parcels} parcels
                      </span>
                    </span>
                    <span className="font-medium tabular-nums">
                      {formatTk(c.collected)}
                    </span>
                  </div>
                ))}
                <Separator className="my-2" />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">Total sell</span>
                  <span className="text-lg font-bold tabular-nums">
                    {formatTk(summary.totalSell)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* 2 + 3. − DC and subtotal */}
            <Card>
              <CardContent className="space-y-3 pt-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      2
                    </span>
                    <Truck className="h-4 w-4" />
                    Delivery charge (DC)
                  </span>
                  <span className="font-medium tabular-nums text-destructive">
                    −{formatTk(summary.deliveryCharge).replace("৳", "৳")}
                  </span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      3
                    </span>
                    Subtotal
                  </span>
                  <span className="text-lg font-bold tabular-nums">
                    {formatTk(summary.subtotal)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* 4. Charges + net bill */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    4
                  </span>
                  Charges &amp; net bill
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <ChargeRow
                  icon={<ReceiptText className="h-4 w-4" />}
                  label="COD charge"
                  value={-summary.codCharge}
                />
                <ChargeRow
                  icon={<Package className="h-4 w-4" />}
                  label="Packing charge"
                  value={-summary.packingCharge}
                />
                <ChargeRow
                  icon={<Boxes className="h-4 w-4" />}
                  label="Product cost"
                  value={-summary.productCost}
                />
                <ChargeRow
                  icon={<PlusCircle className="h-4 w-4" />}
                  label="Extra charge"
                  note="always added in the next bill"
                  value={-summary.extraCharge}
                />
                <Separator />
                <div className="flex items-center justify-between rounded-lg bg-primary/5 px-3 py-3">
                  <span className="text-sm font-semibold">Net bill</span>
                  <span className="text-2xl font-bold tabular-nums text-primary">
                    {formatTk(summary.netBill)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Net bill = Subtotal − COD charge − Packing charge − Product cost −
                  Extra charge. Extra charge is carried into the next bill.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right: net bill highlight + statements */}
          <div className="space-y-6 lg:col-span-2">
            <Card className="border-primary/30 bg-gradient-primary text-primary-foreground">
              <CardHeader className="pb-2">
                <CardDescription className="text-primary-foreground/80">
                  You receive (net bill)
                </CardDescription>
                <CardTitle className="text-4xl font-bold tabular-nums">
                  {formatTk(summary.netBill)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1 text-sm text-primary-foreground/90">
                <div className="flex justify-between">
                  <span>Total sell</span>
                  <span className="tabular-nums">{formatTk(summary.totalSell)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery charge</span>
                  <span className="tabular-nums">
                    −{formatTk(summary.deliveryCharge).replace("৳", "৳")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatTk(summary.subtotal)}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Statements</CardTitle>
                <CardDescription>
                  {summary.statementCount} verified payment statements.
                </CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>CRM</TableHead>
                      <TableHead className="text-right">Collected</TableHead>
                      <TableHead className="text-right">Net</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {statements.map((s) => {
                      const net =
                        s.collected -
                        s.deliveryCharge -
                        s.codCharge -
                        s.packingCharge -
                        s.productCost -
                        s.extraCharge;
                      return (
                        <TableRow key={s.id}>
                          <TableCell>
                            <div className="font-medium capitalize">{s.crm}</div>
                            <div className="text-xs text-muted-foreground">
                              {s.parcels} parcels
                            </div>
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatTk(s.collected)}
                          </TableCell>
                          <TableCell className="text-right font-medium tabular-nums text-primary">
                            {formatTk(net)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ChargeRowProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  note?: string;
}

const ChargeRow = ({ icon, label, value, note }: ChargeRowProps) => (
  <div className="flex items-center justify-between text-sm">
    <span className="flex items-center gap-2 text-muted-foreground">
      {icon}
      <span>
        {label}
        {note && (
          <span className="ml-1 text-xs text-muted-foreground/70">({note})</span>
        )}
      </span>
    </span>
    <span
      className={
        value < 0
          ? "font-medium tabular-nums text-destructive"
          : "font-medium tabular-nums"
      }
    >
      {value < 0 ? "−" : ""}
      {formatTk(Math.abs(value))}
    </span>
  </div>
);

export default Earnings;
