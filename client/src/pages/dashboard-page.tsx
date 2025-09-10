import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Plus, MessageCircle, TrendingUp, User, LogOut, Clipboard, Activity } from "lucide-react";
import { Assessment } from "@shared/schema";
import AssessmentModal from "@/components/assessment-modal";
import ChatInterface from "@/components/chat-interface";
import ProgressChart from "@/components/progress-chart";

export default function DashboardPage() {
  const { user, logoutMutation } = useAuth();
  const [showAssessment, setShowAssessment] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showProgress, setShowProgress] = useState(false);

  const { data: latestAssessment } = useQuery<Assessment>({
    queryKey: ["/api/assessments/latest"],
    retry: false,
  });

  const { data: assessments = [] } = useQuery<Assessment[]>({
    queryKey: ["/api/assessments"],
  });

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Low': return 'text-secondary';
      case 'Medium': return 'text-chart-4';
      case 'High': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getProgressIndicator = () => {
    if (assessments.length < 2) return null;
    
    const latest = assessments[0];
    const previous = assessments[1];
    const change = latest.riskScore - previous.riskScore;
    
    if (change < 0) {
      return <span className="text-secondary font-semibold">↓ {Math.abs(change)}% improvement</span>;
    } else if (change > 0) {
      return <span className="text-destructive font-semibold">↑ {change}% increase</span>;
    } else {
      return <span className="text-muted-foreground font-semibold">No change</span>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <nav className="bg-card border-b border-border shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <Heart className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold text-foreground">DiabetesAI</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium" data-testid="text-username">{user?.name}</span>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => logoutMutation.mutate()}
                data-testid="button-logout"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Welcome back, <span className="text-primary" data-testid="text-user-name">{user?.name}</span>
          </h1>
          <p className="text-muted-foreground">Monitor your health progress and get personalized recommendations</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Button
            onClick={() => setShowAssessment(true)}
            className="h-auto p-6 text-left justify-start"
            data-testid="button-new-assessment"
          >
            <div className="space-y-2">
              <Plus className="h-6 w-6 mb-2" />
              <div>
                <h3 className="text-lg font-semibold">New Assessment</h3>
                <p className="text-primary-foreground/80 text-sm">Take a diabetes risk assessment</p>
              </div>
            </div>
          </Button>
          
          <Button
            variant="secondary"
            onClick={() => setShowChat(true)}
            className="h-auto p-6 text-left justify-start"
            data-testid="button-health-chat"
          >
            <div className="space-y-2">
              <MessageCircle className="h-6 w-6 mb-2" />
              <div>
                <h3 className="text-lg font-semibold">Health Chat</h3>
                <p className="text-secondary-foreground/80 text-sm">Ask questions about diabetes</p>
              </div>
            </div>
          </Button>
          
          <Button
            variant="outline"
            onClick={() => setShowProgress(true)}
            className="h-auto p-6 text-left justify-start"
            data-testid="button-view-progress"
          >
            <div className="space-y-2">
              <TrendingUp className="h-6 w-6 mb-2" />
              <div>
                <h3 className="text-lg font-semibold">View Progress</h3>
                <p className="text-muted-foreground text-sm">Track your health journey</p>
              </div>
            </div>
          </Button>
        </div>

        {/* Latest Assessment & Health Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Risk Status Card */}
          <Card data-testid="card-latest-assessment">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clipboard className="h-5 w-5" />
                <span>Latest Risk Assessment</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {latestAssessment ? (
                <div className="flex items-center justify-between">
                  <div>
                    <div className={`text-3xl font-bold mb-1 ${getRiskColor(latestAssessment.riskLevel)}`} data-testid="text-risk-level">
                      {latestAssessment.riskLevel} Risk
                    </div>
                    <div className="text-sm text-muted-foreground" data-testid="text-assessment-date">
                      {new Date(latestAssessment.createdAt).toLocaleDateString()}
                    </div>
                    <div className="text-sm text-muted-foreground mt-2">
                      Risk Score: <span className="font-medium" data-testid="text-risk-score">{latestAssessment.riskScore}%</span>
                    </div>
                  </div>
                  <div className="relative w-20 h-20">
                    <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" stroke="hsl(var(--muted))" strokeWidth="8" fill="none" />
                      <circle 
                        cx="50" 
                        cy="50" 
                        r="40" 
                        stroke={latestAssessment.riskLevel === 'Low' ? 'hsl(var(--secondary))' : 
                                latestAssessment.riskLevel === 'Medium' ? 'hsl(var(--chart-4))' : 
                                'hsl(var(--destructive))'}
                        strokeWidth="8" 
                        fill="none"
                        strokeDasharray="251.2"
                        strokeDashoffset={251.2 - (latestAssessment.riskScore / 100) * 251.2}
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold" data-testid="text-risk-percentage">
                      {latestAssessment.riskScore}%
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">No assessments yet</p>
                  <Button onClick={() => setShowAssessment(true)} data-testid="button-first-assessment">
                    Take Your First Assessment
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Health Trends */}
          <Card data-testid="card-health-trends">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Health Trends</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {assessments.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Total Assessments</span>
                    <span className="font-semibold" data-testid="text-total-assessments">{assessments.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Risk Trend</span>
                    <span data-testid="text-risk-trend">{getProgressIndicator() || "Take another assessment to see trends"}</span>
                  </div>
                  {latestAssessment && (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Current BMI</span>
                        <span className="font-semibold" data-testid="text-current-bmi">{latestAssessment.bmi}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Glucose Level</span>
                        <span className="font-semibold" data-testid="text-glucose-level">{latestAssessment.glucose} mg/dL</span>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Take assessments to see your health trends</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card data-testid="card-recent-activity">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {assessments.length > 0 ? (
              <div className="space-y-4">
                {assessments.slice(0, 3).map((assessment, index) => (
                  <div key={assessment.id} className="flex items-start space-x-4 p-4 bg-muted/30 rounded-lg" data-testid={`activity-assessment-${index}`}>
                    <div className="bg-primary/10 p-2 rounded-lg mt-1">
                      <Clipboard className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground">Completed Health Assessment</h4>
                      <p className="text-sm text-muted-foreground">
                        Risk level: {assessment.riskLevel} ({assessment.riskScore}%)
                      </p>
                      <span className="text-xs text-muted-foreground">
                        {new Date(assessment.createdAt).toLocaleDateString()} at {new Date(assessment.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">No activity yet</p>
                <p className="text-sm text-muted-foreground">Take an assessment or start a chat to see your activity here</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modals */}
      <AssessmentModal 
        isOpen={showAssessment} 
        onClose={() => setShowAssessment(false)}
      />
      
      <ChatInterface 
        isOpen={showChat} 
        onClose={() => setShowChat(false)}
      />

      <ProgressChart
        isOpen={showProgress}
        onClose={() => setShowProgress(false)}
        assessments={assessments}
      />
    </div>
  );
}
