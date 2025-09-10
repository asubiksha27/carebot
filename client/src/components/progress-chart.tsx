import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Assessment } from "@shared/schema";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface ProgressChartProps {
  isOpen: boolean;
  onClose: () => void;
  assessments: Assessment[];
}

export default function ProgressChart({ isOpen, onClose, assessments }: ProgressChartProps) {
  const sortedAssessments = [...assessments].sort((a, b) => 
    new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const getProgressIndicator = (current: number, previous: number) => {
    const change = current - previous;
    if (change < 0) {
      return { icon: TrendingDown, color: 'text-secondary', text: `↓ ${Math.abs(change)}%` };
    } else if (change > 0) {
      return { icon: TrendingUp, color: 'text-destructive', text: `↑ ${change}%` };
    } else {
      return { icon: Minus, color: 'text-muted-foreground', text: 'No change' };
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'Low': return 'text-secondary';
      case 'Medium': return 'text-chart-4';
      case 'High': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getOverallTrend = () => {
    if (sortedAssessments.length < 2) return null;
    
    const first = sortedAssessments[0];
    const last = sortedAssessments[sortedAssessments.length - 1];
    const totalChange = last.riskScore - first.riskScore;
    
    if (totalChange < -10) {
      return { text: 'Excellent Progress', color: 'text-secondary', description: 'Your risk has significantly decreased!' };
    } else if (totalChange < -5) {
      return { text: 'Good Progress', color: 'text-secondary', description: 'Your risk is decreasing steadily.' };
    } else if (totalChange <= 5) {
      return { text: 'Stable', color: 'text-muted-foreground', description: 'Your risk level remains relatively stable.' };
    } else if (totalChange <= 10) {
      return { text: 'Slight Increase', color: 'text-chart-4', description: 'Your risk has increased slightly.' };
    } else {
      return { text: 'Needs Attention', color: 'text-destructive', description: 'Your risk has increased significantly.' };
    }
  };

  const overallTrend = getOverallTrend();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="dialog-progress">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Progress Tracking</DialogTitle>
        </DialogHeader>
        
        {sortedAssessments.length === 0 ? (
          <div className="text-center py-12">
            <TrendingUp className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">No Progress Data</h3>
            <p className="text-muted-foreground">
              Take multiple assessments over time to track your health progress.
            </p>
          </div>
        ) : sortedAssessments.length === 1 ? (
          <div className="text-center py-12">
            <TrendingUp className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">First Assessment Completed</h3>
            <p className="text-muted-foreground">
              Take another assessment to start tracking your progress over time.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Overall Progress Summary */}
            {overallTrend && (
              <Card data-testid="card-overall-progress">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>Overall Progress</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className={`text-2xl font-bold ${overallTrend.color}`} data-testid="text-overall-trend">
                        {overallTrend.text}
                      </div>
                      <p className="text-muted-foreground" data-testid="text-trend-description">
                        {overallTrend.description}
                      </p>
                      <div className="mt-2 text-sm text-muted-foreground">
                        From {sortedAssessments[0].riskScore}% to {sortedAssessments[sortedAssessments.length - 1].riskScore}% 
                        over {sortedAssessments.length} assessments
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Assessment History */}
            <Card data-testid="card-assessment-history">
              <CardHeader>
                <CardTitle>Assessment History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sortedAssessments.map((assessment, index) => {
                    const previousAssessment = index > 0 ? sortedAssessments[index - 1] : null;
                    const progress = previousAssessment 
                      ? getProgressIndicator(assessment.riskScore, previousAssessment.riskScore)
                      : null;

                    return (
                      <div 
                        key={assessment.id} 
                        className="flex items-center justify-between p-4 bg-muted/30 rounded-lg"
                        data-testid={`assessment-${index}`}
                      >
                        <div className="flex-1">
                          <div className="flex items-center space-x-4">
                            <div className="text-center">
                              <div className="text-sm text-muted-foreground">Date</div>
                              <div className="font-medium" data-testid={`assessment-date-${index}`}>
                                {new Date(assessment.createdAt).toLocaleDateString()}
                              </div>
                            </div>
                            <div className="text-center">
                              <div className="text-sm text-muted-foreground">Risk Score</div>
                              <div className="text-xl font-bold" data-testid={`assessment-score-${index}`}>
                                {assessment.riskScore}%
                              </div>
                            </div>
                            <div className="text-center">
                              <div className="text-sm text-muted-foreground">Risk Level</div>
                              <div className={`font-semibold ${getRiskLevelColor(assessment.riskLevel)}`} data-testid={`assessment-level-${index}`}>
                                {assessment.riskLevel}
                              </div>
                            </div>
                            <div className="text-center">
                              <div className="text-sm text-muted-foreground">BMI</div>
                              <div className="font-medium" data-testid={`assessment-bmi-${index}`}>
                                {assessment.bmi}
                              </div>
                            </div>
                            <div className="text-center">
                              <div className="text-sm text-muted-foreground">Glucose</div>
                              <div className="font-medium" data-testid={`assessment-glucose-${index}`}>
                                {assessment.glucose}
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {progress && (
                          <div className="flex items-center space-x-2 ml-4">
                            <progress.icon className={`h-4 w-4 ${progress.color}`} />
                            <span className={`text-sm font-medium ${progress.color}`} data-testid={`assessment-progress-${index}`}>
                              {progress.text}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Health Metrics Trends */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card data-testid="card-bmi-trend">
                <CardHeader>
                  <CardTitle className="text-lg">BMI Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-2xl font-bold">
                      {sortedAssessments[sortedAssessments.length - 1].bmi}
                    </div>
                    {sortedAssessments.length > 1 && (
                      <div className="text-sm text-muted-foreground">
                        From {sortedAssessments[0].bmi} initially
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
              
              <Card data-testid="card-glucose-trend">
                <CardHeader>
                  <CardTitle className="text-lg">Glucose Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-2xl font-bold">
                      {sortedAssessments[sortedAssessments.length - 1].glucose} mg/dL
                    </div>
                    {sortedAssessments.length > 1 && (
                      <div className="text-sm text-muted-foreground">
                        From {sortedAssessments[0].glucose} mg/dL initially
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
              
              <Card data-testid="card-insulin-trend">
                <CardHeader>
                  <CardTitle className="text-lg">Insulin Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-2xl font-bold">
                      {sortedAssessments[sortedAssessments.length - 1].insulin} μU/mL
                    </div>
                    {sortedAssessments.length > 1 && (
                      <div className="text-sm text-muted-foreground">
                        From {sortedAssessments[0].insulin} μU/mL initially
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
