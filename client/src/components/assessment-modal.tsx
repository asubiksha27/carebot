import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Assessment } from "@shared/schema";
import AssessmentResults from "@/components/assessment-results";

interface AssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AssessmentModal({ isOpen, onClose }: AssessmentModalProps) {
  const [formData, setFormData] = useState({
    age: "",
    bmi: "",
    glucose: "",
    insulin: "",
  });
  const [result, setResult] = useState<Assessment | null>(null);
  const [showResults, setShowResults] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const assessmentMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/assessments", {
        age: parseInt(data.age),
        bmi: parseFloat(data.bmi),
        glucose: parseInt(data.glucose),
        insulin: parseFloat(data.insulin),
      });
      return await res.json();
    },
    onSuccess: (assessment: Assessment) => {
      setResult(assessment);
      setShowResults(true);
      queryClient.invalidateQueries({ queryKey: ["/api/assessments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/assessments/latest"] });
      toast({
        title: "Assessment Complete",
        description: "Your diabetes risk assessment has been completed successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Assessment Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    assessmentMutation.mutate(formData);
  };

  const handleClose = () => {
    setShowResults(false);
    setResult(null);
    setFormData({ age: "", bmi: "", glucose: "", insulin: "" });
    onClose();
  };

  if (showResults && result) {
    return (
      <AssessmentResults
        isOpen={isOpen}
        onClose={handleClose}
        assessment={result}
      />
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-assessment">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Diabetes Risk Assessment</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Age Input */}
          <div className="space-y-2">
            <Label htmlFor="age">Age</Label>
            <Input
              id="age"
              type="number"
              min="1"
              max="120"
              placeholder="Enter your age"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              required
              data-testid="input-age"
            />
          </div>

          {/* BMI Input */}
          <div className="space-y-2">
            <Label htmlFor="bmi">BMI (Body Mass Index)</Label>
            <Input
              id="bmi"
              type="number"
              min="10"
              max="60"
              step="0.1"
              placeholder="Enter your BMI (e.g., 24.5)"
              value={formData.bmi}
              onChange={(e) => setFormData({ ...formData, bmi: e.target.value })}
              required
              data-testid="input-bmi"
            />
            <p className="text-xs text-muted-foreground">Normal BMI range: 18.5 - 24.9</p>
          </div>

          {/* Glucose Level */}
          <div className="space-y-2">
            <Label htmlFor="glucose">Glucose Level (mg/dL)</Label>
            <Input
              id="glucose"
              type="number"
              min="50"
              max="400"
              placeholder="Enter glucose level (e.g., 95)"
              value={formData.glucose}
              onChange={(e) => setFormData({ ...formData, glucose: e.target.value })}
              required
              data-testid="input-glucose"
            />
            <p className="text-xs text-muted-foreground">Normal fasting glucose: 70-100 mg/dL</p>
          </div>

          {/* Insulin Level */}
          <div className="space-y-2">
            <Label htmlFor="insulin">Insulin Level (μU/mL)</Label>
            <Input
              id="insulin"
              type="number"
              min="0"
              max="300"
              step="0.1"
              placeholder="Enter insulin level (e.g., 12.5)"
              value={formData.insulin}
              onChange={(e) => setFormData({ ...formData, insulin: e.target.value })}
              required
              data-testid="input-insulin"
            />
            <p className="text-xs text-muted-foreground">Normal fasting insulin: 2.6-24.9 μU/mL</p>
          </div>

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full"
            disabled={assessmentMutation.isPending}
            data-testid="button-submit-assessment"
          >
            {assessmentMutation.isPending ? "Analyzing..." : "Analyze Risk"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
