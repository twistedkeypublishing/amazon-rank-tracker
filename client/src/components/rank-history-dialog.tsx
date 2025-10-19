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
import type { RankHistory, Keyword } from "@shared/schema";

interface RankHistoryDialogProps {
  keyword: Keyword | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RankHistoryDialog({ keyword, open, onOpenChange }: RankHistoryDialogProps) {
  const { data: history, isLoading } = useQuery<RankHistory[]>({
    queryKey: ["/api/rank-history", keyword?.id],
    enabled: open && !!keyword,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl" data-testid="dialog-rank-history">
        <DialogHeader>
          <DialogTitle>Rank History</DialogTitle>
          <DialogDescription>
            {keyword && (
              <>
                Tracking <span className="font-medium text-foreground">{keyword.keyword}</span> for{" "}
                <span className="font-medium text-foreground">{keyword.asin}</span>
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
          keyword && (
            <RankHistoryChart
              history={history || []}
              keyword={keyword.keyword}
            />
          )
        )}
      </DialogContent>
    </Dialog>
  );
}
