// src/api/userApi.js
const express = require('express');
const router = express.Router();
const UserService = require('../services/userService');
const { validateRequest } = require('../middleware/validation');
const { requireAuth } = require('../middleware/auth');

// Authentication routes
router.post('/register', 
  validateRequest({
    body: {
      email: { type: 'string', format: 'email', required: true },
      password: { type: 'string', minLength: 8, required: true },
      firstName: { type: 'string', required: true },
      lastName: { type: 'string', required: true }
    }
  }),
  async (req, res, next) => {
    try {
      const result = await UserService.register(req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }
);

router.post('/login',
  validateRequest({
    body: {
      email: { type: 'string', required: true },
      password: { type: 'string', required: true }
    }
  }),
  async (req, res, next) => {
    try {
      const result = await UserService.authenticate(req.body);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

router.post('/refresh-token',
  validateRequest({
    body: {
      refreshToken: { type: 'string', required: true }
    }
  }),
  async (req, res, next) => {
    try {
      const result = await UserService.refreshToken(req.body.refreshToken);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

router.post('/logout', requireAuth, async (req, res, next) => {
  try {
    await UserService.logout(req.user.userId, req.body.refreshToken);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

// User profile routes
router.get('/profile', requireAuth, async (req, res, next) => {
  try {
    const profile = await UserService.getProfile(req.user.userId);
    res.json(profile);
  } catch (error) {
    next(error);
  }
});

router.put('/profile',
  requireAuth,
  validateRequest({
    body: {
      firstName: { type: 'string', required: false },
      lastName: { type: 'string', required: false },
      phoneNumber: { type: 'string', required: false },
      address: { type: 'object', required: false },
      preferences: { type: 'object', required: false }
    }
  }),
  async (req, res, next) => {
    try {
      const updatedProfile = await UserService.updateProfile(req.user.userId, req.body);
      res.json(updatedProfile);
    } catch (error) {
      next(error);
    }
  }
);

// Financial profile routes
router.get('/financial-profile', requireAuth, async (req, res, next) => {
  try {
    const financialProfile = await UserService.getFinancialProfile(req.user.userId);
    res.json(financialProfile);
  } catch (error) {
    next(error);
  }
});

router.put('/financial-profile',
  requireAuth,
  validateRequest({
    body: {
      income: { type: 'object', required: false },
      expenses: { type: 'object', required: false },
      assets: { type: 'array', required: false },
      liabilities: { type: 'array', required: false },
      financialGoals: { type: 'array', required: false }
    }
  }),
  async (req, res, next) => {
    try {
      const updatedProfile = await UserService.updateFinancialProfile(req.user.userId, req.body);
      res.json(updatedProfile);
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;