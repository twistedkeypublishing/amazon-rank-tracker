import { useMutation } from "@tanstack/react-query";
import { Trash2, BarChart3, RefreshCw } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { RankIndicator } from "./rank-indicator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Keyword, Product } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface KeywordTableProps {
  keywords: (Keyword & { products: Product[] })[];
  onViewHistory: (productId: string) => void;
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
        description: "The keyword and all its products have been removed from tracking.",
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

  const deleteProductMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/products/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/keywords"] });
      toast({
        title: "Product deleted",
        description: "The product has been removed from tracking.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete product.",
        variant: "destructive",
      });
    },
  });

  const checkRankMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("POST", `/api/products/${id}/check`, undefined);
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

  // Collect all unique ASINs across all keywords
  const allAsins = Array.from(
    new Set(
      keywords.flatMap(k => k.products.map(p => p.asin))
    )
  ).sort();

  return (
    <div className="rounded-md border border-border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold sticky left-0 bg-muted/50 z-10">Keyword</TableHead>
            {allAsins.map((asin) => (
              <TableHead key={asin} className="font-semibold text-center min-w-[180px] font-mono">
                {asin}
              </TableHead>
            ))}
            <TableHead className="font-semibold text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {keywords.map((keyword) => {
            // Create a map of ASIN -> Product for this keyword
            const productMap = new Map(
              keyword.products.map(p => [p.asin, p])
            );

            return (
              <TableRow
                key={keyword.id}
                className="hover-elevate"
                data-testid={`row-keyword-${keyword.id}`}
              >
                <TableCell className="font-semibold sticky left-0 bg-background z-10" data-testid="text-keyword">
                  {keyword.keyword}
                </TableCell>
                {allAsins.map((asin) => {
                  const product = productMap.get(asin);
                  if (!product) {
                    return <TableCell key={asin} className="text-center text-muted-foreground">—</TableCell>;
                  }
                  return (
                    <TableCell key={product.id} className="min-w-[180px]">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {product.currentRank ? (
                              <span className="font-semibold tabular-nums" data-testid="text-current-rank">
                                #{product.currentRank}
                              </span>
                            ) : (
                              <span className="text-muted-foreground" data-testid="text-no-rank">—</span>
                            )}
                            <RankIndicator
                              currentRank={product.currentRank}
                              previousRank={product.previousRank}
                            />
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => checkRankMutation.mutate(product.id)}
                              disabled={checkRankMutation.isPending}
                              data-testid="button-check-rank"
                            >
                              <RefreshCw className={`h-3 w-3 ${checkRankMutation.isPending ? 'animate-spin' : ''}`} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => onViewHistory(product.id)}
                              data-testid="button-view-history"
                            >
                              <BarChart3 className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => deleteProductMutation.mutate(product.id)}
                              disabled={deleteProductMutation.isPending}
                              data-testid="button-delete-product"
                            >
                              <Trash2 className="h-3 w-3 text-destructive" />
                            </Button>
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground truncate" data-testid="text-product-title">
                          {product.productTitle || "—"}
                        </div>
                        <div className="text-xs text-muted-foreground" data-testid="text-last-checked">
                          {product.lastChecked
                            ? formatDistanceToNow(new Date(product.lastChecked), { addSuffix: true })
                            : "Never"}
                        </div>
                      </div>
                    </TableCell>
                  );
                })}
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteKeywordMutation.mutate(keyword.id)}
                    disabled={deleteKeywordMutation.isPending}
                    data-testid="button-delete-keyword"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
