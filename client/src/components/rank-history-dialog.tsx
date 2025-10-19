import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RankHistoryChart } from "./rank-history-chart";
import { Skeleton } from "@/components/ui/skeleton";
import type { RankHistory, Product } from "@shared/schema";

interface RankHistoryDialogProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RankHistoryDialog({ product, open, onOpenChange }: RankHistoryDialogProps) {
  const { data: history, isLoading } = useQuery<RankHistory[]>({
    queryKey: ["/api/rank-history", product?.id],
    enabled: open && !!product,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl" data-testid="dialog-rank-history">
        <DialogHeader>
          <DialogTitle>Rank History</DialogTitle>
          <DialogDescription>
            {product && (
              <>
                Tracking ASIN{" "}
                <span className="font-medium text-foreground">{product.asin}</span>
              </>
            )}
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <div className="space-y-4 py-8">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-80 w-full" />
          </div>
        ) : (
          product && (
            <RankHistoryChart
              history={history || []}
              keyword={product.asin}
            />
          )
        )}
      </DialogContent>
    </Dialog>
  );
}
