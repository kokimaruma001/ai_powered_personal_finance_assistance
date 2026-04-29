// src/services/educationService.js
const EducationService = {
  async getPersonalizedLearningPath(userId) {
    // Get user's financial profile
    const userProfile = await UserProfileModel.findOne({ userId });
    if (!userProfile) {
      throw new NotFoundError('User profile not found');
    }
    
    // Get user's financial goals
    const goals = await GoalModel.find({ userId });
    
    // Get user's knowledge assessment results
    const assessmentResults = await AssessmentModel.findOne({ userId });
    
    // Generate personalized learning path
    const learningPath = await LearningPathGenerator.generatePath(
      userProfile,
      goals,
      assessmentResults
    );
    
    return learningPath;
  },
  
  async getContentModule(moduleId, userId) {
    // Get module content
    const module = await ModuleModel.findById(moduleId);
    if (!module) {
      throw new NotFoundError('Module not found');
    }
    
    // Check if user has access to this module
    const hasAccess = await this.checkModuleAccess(userId, moduleId);
    if (!hasAccess) {
      throw new AccessDeniedError('Access to module denied');
    }
    
    // Record that user has viewed this module
    await ModuleProgressModel.updateOne(
      { userId, moduleId },
      { 
        $inc: { viewCount: 1 },
        $set: { lastViewed: new Date() }
      },
      { upsert: true }
    );
    
    // Get module content with personalization
    const personalizedContent = await ContentPersonalizer.personalizeModule(
      module,
      userId
    );
    
    return personalizedContent;
  },
  
  async completeModuleQuiz(userId, moduleId, answers) {
    // Get quiz questions
    const module = await ModuleModel.findById(moduleId);
    if (!module || !module.quiz) {
      throw new NotFoundError('Module quiz not found');
    }
    
    // Validate answers
    const quizResults = QuizEvaluator.evaluateQuiz(module.quiz, answers);
    
    // Update user progress
    await ModuleProgressModel.updateOne(
      { userId, moduleId },
      {
        $set: {
          quizCompleted: true,
          quizScore: quizResults.score,
          quizCompletedAt: new Date()
        }
      }
    );
    
    // Check if user has completed a learning path
    await this.checkPathCompletion(userId);
    
    // Award achievements if applicable
    await AchievementService.processQuizCompletion(
      userId,
      moduleId,
      quizResults
    );
    
    return quizResults;
  }
  
  // Other education methods
};