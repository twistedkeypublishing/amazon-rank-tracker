import { useMutation } from "@tanstack/react-query";
import { Trash2, BarChart3, RefreshCw, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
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
import type { Keyword, Product } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface KeywordTableProps {
  keywords: (Keyword & { products: Product[] })[];
  onViewHistory: (productId: string) => void;
}

export function KeywordTable({ keywords, onViewHistory }: KeywordTableProps) {
  const [expandedKeywords, setExpandedKeywords] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const toggleKeyword = (keywordId: string) => {
    const newExpanded = new Set(expandedKeywords);
    if (newExpanded.has(keywordId)) {
      newExpanded.delete(keywordId);
    } else {
      newExpanded.add(keywordId);
    }
    setExpandedKeywords(newExpanded);
  };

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

  return (
    <div className="rounded-md border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold w-12"></TableHead>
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
            <>
              <TableRow
                key={keyword.id}
                className="hover-elevate font-medium bg-muted/30"
                data-testid={`row-keyword-${keyword.id}`}
              >
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleKeyword(keyword.id)}
                    className="h-6 w-6"
                  >
                    {expandedKeywords.has(keyword.id) ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </Button>
                </TableCell>
                <TableCell className="font-semibold" data-testid="text-keyword">
                  {keyword.keyword}
                  <Badge variant="secondary" className="ml-2">
                    {keyword.products.length} {keyword.products.length === 1 ? "product" : "products"}
                  </Badge>
                </TableCell>
                <TableCell colSpan={5} className="text-muted-foreground text-sm">
                  {!expandedKeywords.has(keyword.id) && (
                    <span>Click to expand and view products</span>
                  )}
                </TableCell>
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
              {expandedKeywords.has(keyword.id) &&
                keyword.products.map((product) => (
                  <TableRow
                    key={product.id}
                    className="hover-elevate"
                    data-testid={`row-product-${product.id}`}
                  >
                    <TableCell></TableCell>
                    <TableCell className="text-muted-foreground pl-8"></TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-xs" data-testid="text-asin">
                        {product.asin}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-xs truncate text-muted-foreground" data-testid="text-product-title">
                      {product.productTitle || "—"}
                    </TableCell>
                    <TableCell className="text-center">
                      {product.currentRank ? (
                        <span className="font-semibold tabular-nums" data-testid="text-current-rank">
                          #{product.currentRank}
                        </span>
                      ) : (
                        <span className="text-muted-foreground" data-testid="text-no-rank">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <RankIndicator
                        currentRank={product.currentRank}
                        previousRank={product.previousRank}
                      />
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm" data-testid="text-last-checked">
                      {product.lastChecked
                        ? formatDistanceToNow(new Date(product.lastChecked), { addSuffix: true })
                        : "Never"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => checkRankMutation.mutate(product.id)}
                          disabled={checkRankMutation.isPending}
                          data-testid="button-check-rank"
                        >
                          <RefreshCw className={`h-4 w-4 ${checkRankMutation.isPending ? 'animate-spin' : ''}`} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onViewHistory(product.id)}
                          data-testid="button-view-history"
                        >
                          <BarChart3 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteProductMutation.mutate(product.id)}
                          disabled={deleteProductMutation.isPending}
                          data-testid="button-delete-product"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
            </>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
