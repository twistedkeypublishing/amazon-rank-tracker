import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Search, RefreshCw } from "lucide-react";
import { StatsCards } from "@/components/stats-cards";
import { KeywordTable } from "@/components/keyword-table";
import { AddKeywordDialog } from "@/components/add-keyword-dialog";
import { BulkImportDialog } from "@/components/bulk-import-dialog";
import { EmptyState } from "@/components/empty-state";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { RankHistoryDialog } from "@/components/rank-history-dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Keyword, Product } from "@shared/schema";

export default function Dashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: keywords, isLoading } = useQuery<(Keyword & { products: Product[] })[]>({
    queryKey: ["/api/keywords"],
  });

  const checkAllRanksMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/check-all-ranks");
      return response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/keywords"] });
      toast({
        title: "Rank Check Complete",
        description: `Updated ${data.success} products successfully${data.failed > 0 ? `, ${data.failed} failed` : ""}`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to check ranks. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredKeywords = keywords?.filter(
    (k) =>
      k.keyword.toLowerCase().includes(searchTerm.toLowerCase()) ||
      k.products.some(
        (p) =>
          p.asin.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.productTitle?.toLowerCase().includes(searchTerm.toLowerCase())
      )
  );

  const handleViewHistory = (productId: string) => {
    const product = keywords
      ?.flatMap((k) => k.products)
      .find((p) => p.id === productId);
    if (product) {
      setSelectedProduct(product);
      setHistoryDialogOpen(true);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <LoadingSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Amazon Keyword Tracker</h1>
              <p className="text-muted-foreground mt-1">
                Monitor your product rankings across Amazon search results
              </p>
            </div>
            {keywords && keywords.length > 0 && (
              <div className="flex gap-2">
                <AddKeywordDialog />
                <BulkImportDialog />
              </div>
            )}
          </div>

          {!keywords || keywords.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <div className="flex items-center justify-between gap-4">
                <Button
                  onClick={() => checkAllRanksMutation.mutate()}
                  disabled={checkAllRanksMutation.isPending}
                  data-testid="button-check-all-ranks"
                  variant="outline"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${checkAllRanksMutation.isPending ? 'animate-spin' : ''}`} />
                  {checkAllRanksMutation.isPending ? "Checking..." : "Check All Ranks Now"}
                </Button>
              </div>

              <StatsCards keywords={keywords} />

              <Card>
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <CardTitle>Tracked Keywords</CardTitle>
                      <CardDescription>
                        Monitor and manage your keyword rankings
                      </CardDescription>
                    </div>
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search keywords..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9"
                        data-testid="input-search"
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <KeywordTable
                    keywords={filteredKeywords || []}
                    onViewHistory={handleViewHistory}
                  />
                  {filteredKeywords && filteredKeywords.length === 0 && searchTerm && (
                    <div className="text-center py-8 text-muted-foreground">
                      No keywords found matching "{searchTerm}"
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>

      <RankHistoryDialog
        product={selectedProduct}
        open={historyDialogOpen}
        onOpenChange={setHistoryDialogOpen}
      />
    </div>
  );
}
