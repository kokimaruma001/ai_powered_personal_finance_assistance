// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getFinancialOverview } from '../services/financial';
import { getRecommendations } from '../services/recommendations';

import LoadingSpinner from '../components/common/LoadingSpinner';
import OverviewCard from '../components/dashboard/OverviewCard';
import SpendingChart from '../components/dashboard/SpendingChart';
import GoalProgress from '../components/dashboard/GoalProgress';
import RecommendationCard from '../components/dashboard/RecommendationCard';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch financial overview
        const overviewData = await getFinancialOverview();
        setOverview(overviewData);
        
        // Fetch personalized recommendations
        const recommendationsData = await getRecommendations();
        setRecommendations(recommendationsData);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  if (error) {
    return (
      <div className="error-container">
        <h2>Something went wrong</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Try Again</button>
      </div>
    );
  }
  
  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.firstName || 'User'}</h1>
        <p className="date">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>
      
      <div className="overview-section">
        <h2>Financial Overview</h2>
        <div className="overview-cards">
          <OverviewCard 
            title="Total Balance" 
            amount={overview.totalBalance} 
            change={overview.balanceChange}
            changeType={overview.balanceChange >= 0 ? 'positive' : 'negative'}
          />
          <OverviewCard 
            title="Monthly Income" 
            amount={overview.monthlyIncome} 
            change={overview.incomeChange}
            changeType={overview.incomeChange >= 0 ? 'positive' : 'negative'}
          />
          <OverviewCard 
            title="Monthly Expenses" 
            amount={overview.monthlyExpenses} 
            change={overview.expensesChange}
            changeType={overview.expensesChange <= 0 ? 'positive' : 'negative'}
          />
        </div>
      </div>
      
      <div className="dashboard-content">
        <div className="left-column">
          <div className="spending-section">
            <h2>Spending Breakdown</h2>
            <SpendingChart 
              categories={overview.spendingCategories} 
              timeRange="month"
            />
          </div>
          
          <div className="goals-section">
            <h2>Financial Goals</h2>
            {overview.goals.map(goal => (
              <GoalProgress 
                key={goal.id} 
                goal={goal} 
              />
            ))}
          </div>
        </div>
        
        <div className="right-column">
          <div className="recommendations-section">
            <h2>Personalized Insights</h2>
            {recommendations.map(recommendation => (
              <RecommendationCard 
                key={recommendation.id}
                recommendation={recommendation}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;