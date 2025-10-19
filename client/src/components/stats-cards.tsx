import { Target, TrendingUp, TrendingDown, Hash } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Keyword } from "@shared/schema";

interface StatsCardsProps {
  keywords: Keyword[];
}

export function StatsCards({ keywords }: StatsCardsProps) {
  const totalKeywords = keywords.length;
  const rankedKeywords = keywords.filter((k) => k.currentRank !== null).length;
  
  const improvements = keywords.filter(
    (k) => k.currentRank !== null && k.previousRank !== null && k.currentRank < k.previousRank
  ).length;
  
  const declines = keywords.filter(
    (k) => k.currentRank !== null && k.previousRank !== null && k.currentRank > k.previousRank
  ).length;

  const rankedKeywordsWithRank = keywords.filter((k) => k.currentRank !== null);
  const averageRank =
    rankedKeywordsWithRank.length > 0
      ? Math.round(
          rankedKeywordsWithRank.reduce((sum, k) => sum + (k.currentRank || 0), 0) /
            rankedKeywordsWithRank.length
        )
      : 0;

  const stats = [
    {
      title: "Total Keywords",
      value: totalKeywords,
      icon: Target,
      description: `${rankedKeywords} ranked`,
      testId: "card-total-keywords",
    },
    {
      title: "Average Rank",
      value: averageRank > 0 ? `#${averageRank}` : "—",
      icon: Hash,
      description: "Across all ranked keywords",
      testId: "card-average-rank",
    },
    {
      title: "Improved",
      value: improvements,
      icon: TrendingUp,
      description: "Keywords moving up",
      testId: "card-improved",
      color: "text-chart-2",
    },
    {
      title: "Declined",
      value: declines,
      icon: TrendingDown,
      description: "Keywords moving down",
      testId: "card-declined",
      color: "text-destructive",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} data-testid={stat.testId}>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color || "text-muted-foreground"}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums" data-testid={`text-${stat.testId}-value`}>
              {stat.value}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
