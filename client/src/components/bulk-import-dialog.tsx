import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Upload, FileText } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface BulkImportResult {
  success: number;
  failed: number;
  errors?: string[];
}

export function BulkImportDialog() {
  const [open, setOpen] = useState(false);
  const [keywords, setKeywords] = useState("");
  const [asins, setAsins] = useState("");
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const { toast } = useToast();

  const bulkImportMutation = useMutation({
    mutationFn: async (data: Array<{ keyword: string; asins: string[] }>) => {
      const promises = data.map(item => 
        apiRequest("POST", "/api/keywords", item)
      );
      await Promise.all(promises);
      return { success: data.length, failed: 0 };
    },
    onSuccess: (data: BulkImportResult) => {
      queryClient.invalidateQueries({ queryKey: ["/api/keywords"] });
      toast({
        title: "Import Complete",
        description: `Successfully added ${data.success} keywords`,
      });
      setOpen(false);
      setKeywords("");
      setAsins("");
      setCsvFile(null);
    },
    onError: (error: any) => {
      toast({
        title: "Import Failed",
        description: error.message || "Failed to import keywords",
        variant: "destructive",
      });
    },
  });

  const parseTextInput = (): Array<{ keyword: string; asins: string[] }> => {
    const keywordLines = keywords.trim().split("\n").map(k => k.trim()).filter(k => k.length > 0);
    const asinLines = asins.trim().split("\n").map(a => a.trim()).filter(a => a.length > 0);

    if (keywordLines.length === 0 || asinLines.length === 0) {
      return [];
    }

    return keywordLines.map(keyword => ({
      keyword,
      asins: asinLines,
    }));
  };

  const parseCsvFile = async (file: File): Promise<Array<{ keyword: string; asins: string[] }>> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const lines = text.trim().split("\n");
          const keywordMap = new Map<string, string[]>();

          let hasHeader = false;
          for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            if (i === 0 && (line.toLowerCase().includes("keyword") || line.toLowerCase().includes("asin"))) {
              hasHeader = true;
              continue;
            }

            const parts = line.split(",").map((p) => p.trim().replace(/^["']|["']$/g, ""));
            if (parts.length >= 2) {
              const keyword = parts[0];
              const asin = parts[1];
              
              if (!keywordMap.has(keyword)) {
                keywordMap.set(keyword, []);
              }
              keywordMap.get(keyword)!.push(asin);
            }
          }

          const result = Array.from(keywordMap.entries()).map(([keyword, asins]) => ({
            keyword,
            asins,
          }));

          resolve(result);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsText(file);
    });
  };

  const handleTextImport = async () => {
    if (!keywords.trim() || !asins.trim()) {
      toast({
        title: "Missing data",
        description: "Please enter both keywords and ASINs",
        variant: "destructive",
      });
      return;
    }

    const data = parseTextInput();
    if (data.length === 0) {
      toast({
        title: "Invalid format",
        description: "No valid keywords or ASINs found",
        variant: "destructive",
      });
      return;
    }

    bulkImportMutation.mutate(data);
  };

  const handleCsvImport = async () => {
    if (!csvFile) {
      toast({
        title: "No file selected",
        description: "Please select a CSV file",
        variant: "destructive",
      });
      return;
    }

    try {
      const data = await parseCsvFile(csvFile);
      if (data.length === 0) {
        toast({
          title: "Invalid CSV",
          description: "No valid keyword/ASIN pairs found in file",
          variant: "destructive",
        });
        return;
      }

      bulkImportMutation.mutate(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to parse CSV file",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" data-testid="button-bulk-import">
          <Upload className="h-4 w-4 mr-2" />
          Bulk Import
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Bulk Import Keywords</DialogTitle>
          <DialogDescription>
            Import multiple keywords at once using text input or CSV file
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="text" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="text" data-testid="tab-text">
              <FileText className="h-4 w-4 mr-2" />
              Text Input
            </TabsTrigger>
            <TabsTrigger value="csv" data-testid="tab-csv">
              <Upload className="h-4 w-4 mr-2" />
              CSV Upload
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="text" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="keywords-input">Keywords (one per line)</Label>
              <Textarea
                id="keywords-input"
                placeholder="wireless headphones&#10;bluetooth speaker&#10;phone case"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                className="min-h-[120px] font-mono text-sm"
                data-testid="textarea-keywords"
              />
              <p className="text-xs text-muted-foreground">
                Enter one keyword per line
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="asins-input">ASINs (one per line)</Label>
              <Textarea
                id="asins-input"
                placeholder="B08N5WRWNW&#10;B07RGP5Q2Z&#10;B09C5RG7Z1"
                value={asins}
                onChange={(e) => setAsins(e.target.value)}
                className="min-h-[120px] font-mono text-sm"
                data-testid="textarea-asins"
              />
              <p className="text-xs text-muted-foreground">
                These ASINs will be tracked for all keywords above
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={bulkImportMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={handleTextImport}
                disabled={bulkImportMutation.isPending}
                data-testid="button-import-text"
              >
                {bulkImportMutation.isPending ? "Importing..." : "Import Keywords"}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="csv" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="csv-upload">CSV File</Label>
              <div className="flex items-center gap-3">
                <input
                  id="csv-upload"
                  type="file"
                  accept=".csv"
                  onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                  className="flex-1 text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                  data-testid="input-csv-file"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                CSV format: keyword, ASIN (one pair per line)
              </p>
              <div className="rounded-md bg-muted p-3 text-xs font-mono">
                <div className="text-muted-foreground mb-1">Example:</div>
                wireless headphones, B08N5WRWNW<br />
                wireless headphones, B07RGP5Q2Z<br />
                bluetooth speaker, B09C5RG7Z1
              </div>
              <p className="text-xs text-muted-foreground">
                Multiple rows with the same keyword will track multiple ASINs for that keyword
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={bulkImportMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCsvImport}
                disabled={bulkImportMutation.isPending || !csvFile}
                data-testid="button-import-csv"
              >
                {bulkImportMutation.isPending ? "Importing..." : "Import CSV"}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
