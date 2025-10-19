import { useMutation } from "@tanstack/react-query";
import { Trash2, BarChart3 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RankIndicator } from "./rank-indicator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Keyword } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface KeywordTableProps {
  keywords: Keyword[];
  onViewHistory: (keywordId: string) => void;
}

export function KeywordTable({ keywords, onViewHistory }: KeywordTableProps) {
  const { toast } = useToast();

  const deleteKeywordMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/keywords/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/keywords"] });
      toast({
        title: "Keyword deleted",
        description: "The keyword has been removed from tracking.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete keyword.",
        variant: "destructive",
      });
    },
  });

  const checkRankMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("POST", `/api/keywords/${id}/check`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/keywords"] });
      toast({
        title: "Rank updated",
        description: "The latest rank has been fetched successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to check rank.",
        variant: "destructive",
      });
    },
  });

  if (keywords.length === 0) {
    return null;
  }

  return (
    <div className="rounded-md border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold">Keyword</TableHead>
            <TableHead className="font-semibold">ASIN</TableHead>
            <TableHead className="font-semibold">Product</TableHead>
            <TableHead className="font-semibold text-center">Current Rank</TableHead>
            <TableHead className="font-semibold text-center">Change</TableHead>
            <TableHead className="font-semibold">Last Checked</TableHead>
            <TableHead className="font-semibold text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {keywords.map((keyword) => (
            <TableRow
              key={keyword.id}
              className="hover-elevate"
              data-testid={`row-keyword-${keyword.id}`}
            >
              <TableCell className="font-medium" data-testid="text-keyword">
                {keyword.keyword}
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="font-mono text-xs" data-testid="text-asin">
                  {keyword.asin}
                </Badge>
              </TableCell>
              <TableCell className="max-w-xs truncate text-muted-foreground" data-testid="text-product-title">
                {keyword.productTitle || "—"}
              </TableCell>
              <TableCell className="text-center">
                {keyword.currentRank ? (
                  <span className="font-semibold tabular-nums" data-testid="text-current-rank">
                    #{keyword.currentRank}
                  </span>
                ) : (
                  <span className="text-muted-foreground" data-testid="text-no-rank">—</span>
                )}
              </TableCell>
              <TableCell className="text-center">
                <RankIndicator
                  currentRank={keyword.currentRank}
                  previousRank={keyword.previousRank}
                />
              </TableCell>
              <TableCell className="text-muted-foreground text-sm" data-testid="text-last-checked">
                {keyword.lastChecked
                  ? formatDistanceToNow(new Date(keyword.lastChecked), { addSuffix: true })
                  : "Never"}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => checkRankMutation.mutate(keyword.id)}
                    disabled={checkRankMutation.isPending}
                    data-testid={`button-check-rank-${keyword.id}`}
                    title="Check current rank"
                  >
                    <BarChart3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onViewHistory(keyword.id)}
                    data-testid={`button-view-history-${keyword.id}`}
                    title="View rank history"
                  >
                    <BarChart3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteKeywordMutation.mutate(keyword.id)}
                    disabled={deleteKeywordMutation.isPending}
                    data-testid={`button-delete-${keyword.id}`}
                    title="Delete keyword"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
