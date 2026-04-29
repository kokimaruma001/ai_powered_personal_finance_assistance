// src/services/financialService.js
const FinancialService = {
  async connectBankAccount(userId, connectionData) {
    // Validate connection data
    const validationResult = validateConnectionData(connectionData);
    if (!validationResult.valid) {
      throw new ValidationError(validationResult.errors);
    }
    
    // Connect to banking API (e.g., Plaid)
    const connectionResult = await BankingAPI.createConnection(connectionData);
    
    // Store connection information
    const connection = await ConnectionModel.create({
      userId,
      institutionId: connectionResult.institutionId,
      accessToken: connectionResult.accessToken,
      itemId: connectionResult.itemId,
      status: 'active',
      createdAt: new Date()
    });
    
    // Initial sync of accounts and transactions
    await this.syncAccountsAndTransactions(userId, connection.id);
    
    return { connectionId: connection.id };
  },
  
  async syncAccountsAndTransactions(userId, connectionId) {
    const connection = await ConnectionModel.findById(connectionId);
    if (!connection || connection.userId.toString() !== userId.toString()) {
      throw new NotFoundError('Connection not found');
    }
    
    // Fetch accounts
    const accountsResult = await BankingAPI.getAccounts(connection.accessToken);
    
    // Store accounts
    for (const accountData of accountsResult.accounts) {
      await AccountModel.updateOne(
        { 
          userId,
          connectionId,
          externalId: accountData.account_id
        },
        {
          $set: {
            name: accountData.name,
            type: accountData.type,
            subtype: accountData.subtype,
            balanceAvailable: accountData.balances.available,
            balanceCurrent: accountData.balances.current,
            currency: accountData.balances.iso_currency_code,
            lastUpdated: new Date()
          }
        },
        { upsert: true }
      );
    }
    
    // Fetch transactions
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - 30); // Last 30 days
    
    const transactions = await BankingAPI.getTransactions(
      connection.accessToken,
      fromDate.toISOString().split('T')[0],
      new Date().toISOString().split('T')[0]
    );
    
    // Process and store transactions
    await TransactionProcessor.processTransactions(userId, transactions.transactions);
    
    // Run categorization and enrichment
    await TransactionEnrichmentService.enrichTransactions(userId);
    
    return {
      accountsCount: accountsResult.accounts.length,
      transactionsCount: transactions.transactions.length
    };
  }
  
  // Other financial methods
};