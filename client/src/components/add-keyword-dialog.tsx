import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { insertKeywordSchema, type InsertKeyword } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";

export function AddKeywordDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<InsertKeyword>({
    resolver: zodResolver(insertKeywordSchema),
    defaultValues: {
      keyword: "",
      asins: [],
    },
  });

  const addKeywordMutation = useMutation({
    mutationFn: async (data: InsertKeyword) => {
      return await apiRequest("POST", "/api/keywords", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/keywords"] });
      toast({
        title: "Keyword added",
        description: "Your keyword tracking has been set up successfully.",
      });
      form.reset();
      setOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add keyword. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertKeyword) => {
    addKeywordMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-add-keyword">
          <Plus className="h-4 w-4 mr-2" />
          Add Keyword
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]" data-testid="dialog-add-keyword">
        <DialogHeader>
          <DialogTitle>Track New Keyword</DialogTitle>
          <DialogDescription>
            Enter the keyword and product ASINs you want to track on Amazon.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="keyword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Keyword</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., wireless headphones"
                      {...field}
                      data-testid="input-keyword"
                    />
                  </FormControl>
                  <FormDescription>
                    The search term you want to track on Amazon
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="asins"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ASINs</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="B08N5WRWNW&#10;B07RG2P8QZ&#10;B09C5RG7Z1"
                      value={field.value?.join("\n") || ""}
                      onChange={(e) => {
                        const asins = e.target.value
                          .split("\n")
                          .map((a) => a.trim())
                          .filter((a) => a.length > 0);
                        field.onChange(asins);
                      }}
                      className="min-h-[100px] font-mono text-sm"
                      data-testid="textarea-asins"
                    />
                  </FormControl>
                  <FormDescription>
                    Enter one or more ASINs (one per line) to track for this keyword
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={addKeywordMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={addKeywordMutation.isPending}
                data-testid="button-submit"
              >
                {addKeywordMutation.isPending ? "Adding..." : "Add Keyword"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
