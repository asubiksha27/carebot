import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Assessment } from "@shared/schema";
import { MessageCircle, Save, Lightbulb, Apple, Activity, Weight } from "lucide-react";

interface AssessmentResultsProps {
  isOpen: boolean;
  onClose: () => void;
  assessment: Assessment;
}

export default function AssessmentResults({ isOpen, onClose, assessment }: AssessmentResultsProps) {
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Low': return 'text-secondary';
      case 'Medium': return 'text-chart-4';
      case 'High': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getCircleColor = (level: string) => {
    switch (level) {
      case 'Low': return 'hsl(var(--secondary))';
      case 'Medium': return 'hsl(var(--chart-4))';
      case 'High': return 'hsl(var(--destructive))';
      default: return 'hsl(var(--muted))';
    }
  };

  const getRiskDescription = (level: string, score: number) => {
    switch (level) {
      case 'Low':
        return 'Your diabetes risk is currently low. Keep maintaining your healthy lifestyle!';
      case 'Medium':
        return 'Your diabetes risk is moderate. Consider implementing preventive measures to reduce your risk.';
      case 'High':
        return 'Your diabetes risk is elevated. We strongly recommend consulting with a healthcare provider.';
      default:
        return 'Risk assessment completed.';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" data-testid="dialog-results">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Assessment Results</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-8">
          {/* Risk Score Display */}
          <div className="text-center bg-muted/30 rounded-xl p-8">
            <div className="relative w-32 h-32 mx-auto mb-6">
              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke="hsl(var(--muted))" strokeWidth="6" fill="none" />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  stroke={getCircleColor(assessment.riskLevel)}
                  strokeWidth="6" 
                  fill="none"
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (assessment.riskScore / 100) * 251.2}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-2xl font-bold text-foreground" data-testid="text-result-score">{assessment.riskScore}%</div>
                <div className="text-xs text-muted-foreground">Risk Score</div>
              </div>
            </div>
            <h3 className={`text-3xl font-bold mb-2 ${getRiskColor(assessment.riskLevel)}`} data-testid="text-result-level">
              {assessment.riskLevel} Risk
            </h3>
            <p className="text-muted-foreground" data-testid="text-result-description">
              {getRiskDescription(assessment.riskLevel, assessment.riskScore)}
            </p>
          </div>

          {/* Health Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-muted/30 p-4 rounded-lg text-center" data-testid="metric-age">
              <div className="text-sm text-muted-foreground mb-1">Age</div>
              <div className="text-lg font-semibold text-foreground">{assessment.age}</div>
            </div>
            <div className="bg-muted/30 p-4 rounded-lg text-center" data-testid="metric-bmi">
              <div className="text-sm text-muted-foreground mb-1">BMI</div>
              <div className="text-lg font-semibold text-foreground">{assessment.bmi}</div>
            </div>
            <div className="bg-muted/30 p-4 rounded-lg text-center" data-testid="metric-glucose">
              <div className="text-sm text-muted-foreground mb-1">Glucose</div>
              <div className="text-lg font-semibold text-foreground">{assessment.glucose}</div>
            </div>
            <div className="bg-muted/30 p-4 rounded-lg text-center" data-testid="metric-insulin">
              <div className="text-sm text-muted-foreground mb-1">Insulin</div>
              <div className="text-lg font-semibold text-foreground">{assessment.insulin}</div>
            </div>
          </div>

          {/* Lifestyle Recommendations */}
          <div className="bg-muted/30 rounded-xl p-6">
            <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center">
              <Lightbulb className="mr-2 h-5 w-5 text-accent" />
              Personalized Recommendations
            </h4>
            <div className="space-y-3" data-testid="recommendations-list">
              {assessment.recommendations?.map((recommendation, index) => {
                const getIcon = (rec: string) => {
                  if (rec.toLowerCase().includes('diet') || rec.toLowerCase().includes('food') || rec.toLowerCase().includes('nutrition')) {
                    return <Apple className="h-4 w-4 text-secondary" />;
                  } else if (rec.toLowerCase().includes('exercise') || rec.toLowerCase().includes('activity') || rec.toLowerCase().includes('physical')) {
                    return <Activity className="h-4 w-4 text-secondary" />;
                  } else if (rec.toLowerCase().includes('weight') || rec.toLowerCase().includes('bmi')) {
                    return <Weight className="h-4 w-4 text-secondary" />;
                  } else {
                    return <Lightbulb className="h-4 w-4 text-secondary" />;
                  }
                };

                return (
                  <div key={index} className="flex items-start space-x-3" data-testid={`recommendation-${index}`}>
                    {getIcon(recommendation)}
                    <p className="text-muted-foreground text-sm leading-relaxed">{recommendation}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button 
              variant="secondary" 
              className="flex-1"
              onClick={onClose}
              data-testid="button-close-results"
            >
              <Save className="mr-2 h-4 w-4" />
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
