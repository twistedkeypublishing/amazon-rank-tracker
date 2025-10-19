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
  const [textInput, setTextInput] = useState("");
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const { toast } = useToast();

  const bulkImportMutation = useMutation({
    mutationFn: async (keywords: Array<{ keyword: string; asin: string }>) => {
      const response = await apiRequest("POST", "/api/keywords/bulk", keywords);
      return response.json();
    },
    onSuccess: (data: BulkImportResult) => {
      queryClient.invalidateQueries({ queryKey: ["/api/keywords"] });
      toast({
        title: "Import Complete",
        description: `Successfully added ${data.success} keywords${data.failed > 0 ? `, ${data.failed} failed` : ""}`,
      });
      setOpen(false);
      setTextInput("");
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

  const parseTextInput = (text: string): Array<{ keyword: string; asin: string }> => {
    const lines = text.trim().split("\n");
    const keywords: Array<{ keyword: string; asin: string }> = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      const parts = trimmed.split(",").map((p) => p.trim());
      if (parts.length >= 2) {
        keywords.push({
          keyword: parts[0],
          asin: parts[1],
        });
      }
    }

    return keywords;
  };

  const parseCsvFile = async (file: File): Promise<Array<{ keyword: string; asin: string }>> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const lines = text.trim().split("\n");
          const keywords: Array<{ keyword: string; asin: string }> = [];

          for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            if (i === 0 && (line.toLowerCase().includes("keyword") || line.toLowerCase().includes("asin"))) {
              continue;
            }

            const parts = line.split(",").map((p) => p.trim().replace(/^["']|["']$/g, ""));
            if (parts.length >= 2) {
              keywords.push({
                keyword: parts[0],
                asin: parts[1],
              });
            }
          }

          resolve(keywords);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsText(file);
    });
  };

  const handleTextImport = async () => {
    if (!textInput.trim()) {
      toast({
        title: "No data",
        description: "Please enter keywords to import",
        variant: "destructive",
      });
      return;
    }

    const keywords = parseTextInput(textInput);
    if (keywords.length === 0) {
      toast({
        title: "Invalid format",
        description: "No valid keyword/ASIN pairs found",
        variant: "destructive",
      });
      return;
    }

    bulkImportMutation.mutate(keywords);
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
      const keywords = await parseCsvFile(csvFile);
      if (keywords.length === 0) {
        toast({
          title: "Invalid CSV",
          description: "No valid keyword/ASIN pairs found in file",
          variant: "destructive",
        });
        return;
      }

      bulkImportMutation.mutate(keywords);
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
            Import multiple keywords at once via CSV file or text paste
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="text" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="text" data-testid="tab-text-paste">
              <FileText className="h-4 w-4 mr-2" />
              Text Paste
            </TabsTrigger>
            <TabsTrigger value="csv" data-testid="tab-csv-upload">
              <Upload className="h-4 w-4 mr-2" />
              CSV Upload
            </TabsTrigger>
          </TabsList>

          <TabsContent value="text" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="text-input">Paste Keywords</Label>
              <Textarea
                id="text-input"
                placeholder="wireless headphones, B08N5WRWNW&#10;laptop stand, B07DWM9WNM&#10;phone case, B09XYZ1234"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                className="min-h-[200px] font-mono text-sm"
                data-testid="textarea-bulk-input"
              />
              <p className="text-xs text-muted-foreground">
                Format: keyword, ASIN (one per line)
              </p>
            </div>
            <Button
              onClick={handleTextImport}
              disabled={bulkImportMutation.isPending}
              className="w-full"
              data-testid="button-import-text"
            >
              {bulkImportMutation.isPending ? "Importing..." : `Import Keywords`}
            </Button>
          </TabsContent>

          <TabsContent value="csv" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="csv-file">Upload CSV File</Label>
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover-elevate">
                <input
                  id="csv-file"
                  type="file"
                  accept=".csv"
                  onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                  className="hidden"
                  data-testid="input-csv-file"
                />
                <label
                  htmlFor="csv-file"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  {csvFile ? (
                    <span className="text-sm font-medium">{csvFile.name}</span>
                  ) : (
                    <>
                      <span className="text-sm font-medium">Click to upload CSV</span>
                      <span className="text-xs text-muted-foreground">
                        CSV with keyword, ASIN columns
                      </span>
                    </>
                  )}
                </label>
              </div>
              <p className="text-xs text-muted-foreground">
                CSV format: First row can be headers (keyword, asin), then one product per row
              </p>
            </div>
            <Button
              onClick={handleCsvImport}
              disabled={bulkImportMutation.isPending || !csvFile}
              className="w-full"
              data-testid="button-import-csv"
            >
              {bulkImportMutation.isPending ? "Importing..." : `Import from CSV`}
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
