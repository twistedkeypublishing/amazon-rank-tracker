import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface RankIndicatorProps {
  currentRank: number | null;
  previousRank: number | null;
}

export function RankIndicator({ currentRank, previousRank }: RankIndicatorProps) {
  if (currentRank === null) {
    return (
      <Badge variant="secondary" className="gap-1" data-testid="badge-not-ranked">
        <Minus className="h-3 w-3" />
        Not Ranked
      </Badge>
    );
  }

  if (previousRank === null || currentRank === previousRank) {
    return (
      <Badge variant="secondary" className="gap-1" data-testid="badge-no-change">
        <Minus className="h-3 w-3" />
        No Change
      </Badge>
    );
  }

  const change = previousRank - currentRank;
  const isImprovement = change > 0;

  return (
    <Badge
      variant={isImprovement ? "default" : "destructive"}
      className={isImprovement ? "bg-chart-2 hover:bg-chart-2" : ""}
      data-testid={isImprovement ? "badge-rank-up" : "badge-rank-down"}
    >
      {isImprovement ? (
        <>
          <TrendingUp className="h-3 w-3 mr-1" />
          +{change}
        </>
      ) : (
        <>
          <TrendingDown className="h-3 w-3 mr-1" />
          {change}
        </>
      )}
    </Badge>
  );
}
