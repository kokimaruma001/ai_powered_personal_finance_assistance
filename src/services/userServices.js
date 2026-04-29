// src/services/userService.js
const UserService = {
  async register(userData) {
    // Validate user data
    const validationResult = validateUserData(userData);
    if (!validationResult.valid) {
      throw new ValidationError(validationResult.errors);
    }
    
    // Check if email already exists
    const existingUser = await UserModel.findOne({ email: userData.email });
    if (existingUser) {
      throw new DuplicateResourceError('Email already registered');
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 12);
    
    // Create user profile
    const user = await UserModel.create({
      ...userData,
      password: hashedPassword,
      createdAt: new Date(),
      lastLogin: null,
      status: 'pending_verification'
    });
    
    // Send verification email
    await EmailService.sendVerificationEmail(user);
    
    return { id: user.id, email: user.email };
  },
  
  async authenticate(credentials) {
    // Authenticate user and generate JWT
    const user = await UserModel.findOne({ email: credentials.email });
    if (!user) {
      throw new AuthenticationError('Invalid credentials');
    }
    
    const passwordMatch = await bcrypt.compare(credentials.password, user.password);
    if (!passwordMatch) {
      throw new AuthenticationError('Invalid credentials');
    }
    
    // Update last login
    await UserModel.updateOne(
      { _id: user._id },
      { $set: { lastLogin: new Date() } }
    );
    
    // Generate tokens
    const accessToken = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    
    const refreshToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );
    
    // Store refresh token
    await TokenModel.create({
      userId: user._id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });
    
    return { accessToken, refreshToken, user: mapUserToDTO(user) };
  }
  
  // Other user management methods
};