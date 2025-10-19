import { Target } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { AddKeywordDialog } from "./add-keyword-dialog";
import { BulkImportDialog } from "./bulk-import-dialog";

export function EmptyState() {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center justify-center py-16 px-4">
        <div className="rounded-full bg-primary/10 p-4 mb-4">
          <Target className="h-8 w-8 text-primary" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No keywords tracked yet</h3>
        <p className="text-muted-foreground text-center mb-6 max-w-md">
          Start tracking your Amazon product rankings by adding keywords individually or importing multiple keywords at once.
        </p>
        <div className="flex gap-3">
          <AddKeywordDialog />
          <BulkImportDialog />
        </div>
      </CardContent>
    </Card>
  );
}
