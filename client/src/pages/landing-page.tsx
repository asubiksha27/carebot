import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Brain, MessageCircle, TrendingUp, Shield, ClipboardList, Smartphone, Play, Rocket } from "lucide-react";

export default function LandingPage() {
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
              <Link href="/auth">
                <Button variant="ghost" data-testid="link-signin">Sign In</Button>
              </Link>
              <Link href="/auth">
                <Button data-testid="button-get-started">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 to-secondary/10 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <h1 className="text-4xl lg:text-6xl font-bold text-foreground leading-tight">
                Your AI-Powered 
                <span className="text-primary"> Diabetes</span> 
                Health Assistant
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Get personalized diabetes risk assessments, lifestyle recommendations, and expert health guidance through our intelligent chatbot interface.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/auth">
                  <Button size="lg" className="w-full sm:w-auto" data-testid="button-start-assessment">
                    <Rocket className="mr-2 h-5 w-5" />
                    Start Health Assessment
                  </Button>
                </Link>
                <Button variant="outline" size="lg" className="w-full sm:w-auto" data-testid="button-learn-more">
                  <Play className="mr-2 h-5 w-5" />
                  Learn More
                </Button>
              </div>
            </div>
            <div className="relative">
              <div className="bg-card rounded-2xl shadow-2xl p-8 border border-border">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-secondary rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">AI Assessment Active</span>
                  </div>
                  <div className="space-y-3">
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-4 bg-muted rounded w-1/2"></div>
                    <div className="h-4 bg-muted rounded w-5/6"></div>
                  </div>
                  <div className="flex justify-center">
                    <div className="w-20 h-20 bg-secondary/20 rounded-full flex items-center justify-center">
                      <span className="text-2xl font-bold text-secondary">23%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-20 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Comprehensive Health Monitoring
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Advanced AI technology meets personalized healthcare to provide you with accurate assessments and actionable insights.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <Card className="hover:shadow-lg transition-shadow" data-testid="card-ai-predictions">
              <CardContent className="p-8">
                <div className="bg-primary/10 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
                  <Brain className="text-primary h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-4">AI-Powered Predictions</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Advanced machine learning algorithms analyze your health data to provide accurate diabetes risk predictions with personalized recommendations.
                </p>
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="hover:shadow-lg transition-shadow" data-testid="card-health-chat">
              <CardContent className="p-8">
                <div className="bg-secondary/10 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
                  <MessageCircle className="text-secondary h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-4">Interactive Health Chat</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Get instant answers to your diabetes questions with our intelligent chatbot trained on comprehensive medical knowledge.
                </p>
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="hover:shadow-lg transition-shadow" data-testid="card-progress-tracking">
              <CardContent className="p-8">
                <div className="bg-accent/10 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
                  <TrendingUp className="text-accent h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-4">Progress Tracking</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Monitor your health journey over time with detailed assessments and progress visualization to track improvements.
                </p>
              </CardContent>
            </Card>

            {/* Feature 4 */}
            <Card className="hover:shadow-lg transition-shadow" data-testid="card-secure-private">
              <CardContent className="p-8">
                <div className="bg-chart-1/10 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
                  <Shield className="text-chart-1 h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-4">Secure & Private</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Your health data is encrypted and stored securely with complete privacy protection and user authentication.
                </p>
              </CardContent>
            </Card>

            {/* Feature 5 */}
            <Card className="hover:shadow-lg transition-shadow" data-testid="card-lifestyle-recommendations">
              <CardContent className="p-8">
                <div className="bg-chart-2/10 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
                  <ClipboardList className="text-chart-2 h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-4">Lifestyle Recommendations</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Receive personalized diet, exercise, and lifestyle suggestions based on your assessment results and health goals.
                </p>
              </CardContent>
            </Card>

            {/* Feature 6 */}
            <Card className="hover:shadow-lg transition-shadow" data-testid="card-mobile-responsive">
              <CardContent className="p-8">
                <div className="bg-chart-4/10 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
                  <Smartphone className="text-chart-4 h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-4">Mobile Responsive</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Access your health assistant anywhere with our fully responsive design that works perfectly on all devices.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-gradient-to-br from-primary/10 to-secondary/10">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-6">
            Take Control of Your Health Today
          </h2>
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            Join thousands of users who are already monitoring their diabetes risk and improving their health with our AI-powered assistant.
          </p>
          <Link href="/auth">
            <Button size="lg" data-testid="button-start-journey">
              <Heart className="mr-2 h-5 w-5" />
              Start Your Health Journey
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
