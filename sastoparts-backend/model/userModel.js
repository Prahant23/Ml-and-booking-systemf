const mongoose = require("mongoose");
const crypto = require("crypto");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
    },

    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      maxlength: [12, "Password must not exceed 12 characters"],
    },

    contactNumber: {
      type: Number,
      required: false,
    },

    address: {
      type: String,
      required: false,
      trim: true,
    },

    isAdmin: {
      type: Boolean,
      default: false,
    },

    avatar: {
      type: String,
      default: null,
    },

    // Password reset fields
    resetPasswordToken: {
      type: String,
      default: null,
    },

    resetPasswordExpire: {
      type: Date,
      default: null,
    },

    // Login security
    loginAttempts: {
      type: Number,
      default: 0,
    },

    lockoutExpires: {
      type: Date,
      default: null,
    },

    // Store previous password hashes
    passwordHistory: [
      {
        passwordHash: {
          type: String,
          required: true,
        },

        changedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);


// ============================================================
// PASSWORD CONSTANTS
// ============================================================

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_TIME = 30 * 60 * 1000; // 30 minutes
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 12;


// ============================================================
// PASSWORD VALIDATION FUNCTION
// ============================================================

const validatePassword = (password) => {
  if (!password) {
    throw new Error("Password is required.");
  }

  if (
    password.length < MIN_PASSWORD_LENGTH ||
    password.length > MAX_PASSWORD_LENGTH
  ) {
    throw new Error(
      `Password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`
    );
  }

  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  if (!hasUpperCase) {
    throw new Error(
      "Password must contain at least one uppercase letter."
    );
  }

  if (!hasLowerCase) {
    throw new Error(
      "Password must contain at least one lowercase letter."
    );
  }

  if (!hasNumber) {
    throw new Error(
      "Password must contain at least one number."
    );
  }

  if (!hasSpecialChar) {
    throw new Error(
      "Password must contain at least one special character."
    );
  }
};


// ============================================================
// PASSWORD HASHING MIDDLEWARE
// ============================================================

userSchema.pre("save", async function (next) {
  try {
    // Only run when password is changed
    if (!this.isModified("password")) {
      return next();
    }

    console.log("Password is being validated and hashed.");

    // Validate plain-text password
    validatePassword(this.password);

    // Check previous password history
    for (const history of this.passwordHistory) {
      const isReused = await bcrypt.compare(
        this.password,
        history.passwordHash
      );

      if (isReused) {
        return next(
          new Error(
            "New password cannot be one of your previous passwords."
          )
        );
      }
    }

    // Hash the new password
    const passwordHash = await bcrypt.hash(this.password, 10);

    // Add new password to password history
    this.passwordHistory.unshift({
      passwordHash,
      changedAt: new Date(),
    });

    // Keep only the last 5 passwords
    this.passwordHistory = this.passwordHistory.slice(0, 5);

    // Replace plain password with hash
    this.password = passwordHash;

    console.log("Password hashed and saved successfully.");

    next();
  } catch (error) {
    next(error);
  }
});


// ============================================================
// COMPARE PASSWORD
// ============================================================

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};


// ============================================================
// GENERATE RESET PASSWORD TOKEN
// ============================================================

userSchema.methods.getResetPasswordToken = function () {
  // Generate random token
  const resetToken = crypto.randomBytes(20).toString("hex");

  // Hash token before saving to database
  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  // Token expires in 10 minutes
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

  // Return unhashed token
  return resetToken;
};


// ============================================================
// CHECK IF ACCOUNT IS LOCKED
// ============================================================

userSchema.methods.isAccountLocked = function () {
  if (!this.lockoutExpires) {
    return false;
  }

  if (this.lockoutExpires > Date.now()) {
    return true;
  }

  // Lockout expired
  return false;
};


// ============================================================
// RESET LOGIN ATTEMPTS
// ============================================================

userSchema.methods.resetLoginAttempts = function () {
  this.loginAttempts = 0;
  this.lockoutExpires = null;
};


// ============================================================
// HANDLE FAILED LOGIN
// ============================================================

userSchema.methods.handleFailedLogin = function () {
  this.loginAttempts += 1;

  if (this.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
    this.lockoutExpires = Date.now() + LOCKOUT_TIME;
  }
};


// ============================================================
// MODEL
// ============================================================

// IMPORTANT:
// This exact name "Users" must be used in ref fields.
const Users = mongoose.model("Users", userSchema);

module.exports = Users;