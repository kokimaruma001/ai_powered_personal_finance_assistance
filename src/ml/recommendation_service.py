# src/ml/recommendation_service.py
class RecommendationService:
    def __init__(self, model_registry):
        self.model_registry = model_registry
        self.recommendation_model = self.model_registry.load_model('financial_recommendations')
        self.feature_extractor = FeatureExtractor()
    
    def get_personalized_recommendations(self, user_id, limit=5):
        # Get user data
        user_data = UserRepository.get_user(user_id)
        
        # Get user transactions
        transactions = TransactionRepository.get_user_transactions(
            user_id, 
            days_back=90
        )
        
        # Extract features
        features = self.feature_extractor.extract_features(user_data, transactions)
        
        # Get recommendations
        raw_recommendations = self.recommendation_model.predict(features)
        
        # Filter and rank recommendations
        ranked_recommendations = self.rank_recommendations(
            user_id, 
            raw_recommendations
        )
        
        # Add explanations
        recommendations_with_explanations = self.add_explanations(
            user_id,
            ranked_recommendations[:limit]
        )
        
        return recommendations_with_explanations
    
    def rank_recommendations(self, user_id, recommendations):
        # Business logic for ranking recommendations
        # Consider user context, relevance, actionability
        # ...
        
        return sorted_recommendations
    
    def add_explanations(self, user_id, recommendations):
        # Generate human-readable explanations for each recommendation
        for rec in recommendations:
            rec['explanation'] = self.explanation_generator.generate(
                user_id, 
                rec['recommendation_id'],
                rec['score']
            )
        
        return recommendations

# src/ml/fraud_detection_service.py
class FraudDetectionService:
    def __init__(self, model_registry):
        self.model_registry = model_registry
        self.anomaly_model = self.model_registry.load_model('transaction_anomaly')
    
    def detect_anomalies(self, user_id, transaction):
        # Get user's transaction history
        history = TransactionRepository.get_user_transactions(
            user_id,
            days_back=180
        )
        
        # Extract features for anomaly detection
        features = self.feature_extractor.extract_anomaly_features(
            user_id,
            transaction,
            history
        )
        
        # Run anomaly detection
        anomaly_score = self.anomaly_model.predict(features)
        
        # Classify based on threshold
        is_anomaly = anomaly_score > self.get_user_threshold(user_id)
        
        # Log result
        self.log_anomaly_check(
            user_id,
            transaction['id'],
            anomaly_score,
            is_anomaly
        )
        
        return {
            'is_anomaly': is_anomaly,
            'anomaly_score': anomaly_score,
            'anomaly_factors': self.get_anomaly_factors(features, anomaly_score)
        }
    
    def get_user_threshold(self, user_id):
        # Get personalized threshold based on user's history
        # ...
        return threshold