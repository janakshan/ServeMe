// services/api/auth.ts - FIXED VERSION with debugging
import { User } from '@/contexts/AuthContext';
import { TeacherProfile } from '@/types/teacher';

const API_BASE_URL = "https://your-api-endpoint.com/api";

interface LoginResponse {
  token: string;
  user: User;
}

// Mock teacher profile
const MOCK_TEACHER_PROFILE: TeacherProfile = {
  id: "t1",
  specialization: ["Mathematics", "Physics", "Computer Science"],
  qualifications: [
    {
      degree: "PhD in Computer Science",
      institution: "University of Colombo",
      year: 2015,
      field: "Artificial Intelligence"
    },
    {
      degree: "MSc in Mathematics",
      institution: "University of Peradeniya",
      year: 2010,
      field: "Applied Mathematics"
    }
  ],
  rating: 4.8,
  studentsCount: 245,
  activeStudents: 189,
  coursesCount: 8,
  experience: "12 years",
  bio: "Passionate educator with over 12 years of experience teaching advanced mathematics and computer science.",
  subjects: ["Mathematics", "Physics", "Computer Science", "ICT"]
};

// Mock users for development
const MOCK_STUDENT_USER: User = {
  id: "1",
  email: "admin@serveme.sg",
  name: "Test Student",
  role: "student",
};

const MOCK_TEACHER_USER: User = {
  id: "t1",
  email: "teacher@serveme.lk",
  name: "Prof. Rajitha Perera",
  role: "teacher",
  avatar: "https://i.pravatar.cc/150?img=12",
  teacherProfile: MOCK_TEACHER_PROFILE,
};

// Valid test credentials
const VALID_CREDENTIALS = [
  {
    email: "admin@serveme.sg",
    password: "Manager1@3",
    user: MOCK_STUDENT_USER,
  },
  {
    email: "teacher@serveme.lk",
    password: "Manager1@3",
    user: MOCK_TEACHER_USER,
  },
];

export const authApi = {
  async login(email: string, password: string): Promise<LoginResponse> {
    try {
      console.log("🔐 Login attempt:", { email }); // Debug log

      // Trim whitespace and normalize
      const normalizedEmail = email.trim().toLowerCase();
      const normalizedPassword = password.trim();

      console.log("🧹 Normalized email:", normalizedEmail);

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Find matching credentials
      const matchedCredential = VALID_CREDENTIALS.find(
        (cred) =>
          cred.email.toLowerCase() === normalizedEmail &&
          cred.password === normalizedPassword
      );

      if (matchedCredential) {
        console.log("✅ Login successful as:", matchedCredential.user.role);
        return {
          token: "mock-jwt-token-" + Date.now(),
          user: matchedCredential.user,
        };
      } else {
        console.log("❌ Login failed - credentials mismatch");
        console.log("Received:", {
          email: normalizedEmail,
        });
        throw new Error("Invalid credentials");
      }

      // Uncomment this when you have a real API:
      /*
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

      return response.json();
      */
    } catch (error) {
      console.error("🚨 Login error:", error);
      throw error;
    }
  },

  async signup(
    email: string,
    password: string,
    name: string
  ): Promise<LoginResponse> {
    try {
      console.log("📝 Signup attempt:", { email, name });

      // Mock signup for development
      await new Promise((resolve) => setTimeout(resolve, 1000));

      console.log("✅ Signup successful!");
      return {
        token: "mock-jwt-token-" + Date.now(),
        user: {
          id: Date.now().toString(),
          email: email.trim().toLowerCase(),
          name: name.trim(),
        },
      };
    } catch (error) {
      console.error("🚨 Signup error:", error);
      throw error;
    }
  },

  async verifyToken(token: string): Promise<User> {
    try {
      console.log("🔍 Verifying token:", token);

      // Mock token verification
      await new Promise((resolve) => setTimeout(resolve, 500));

      if (token && token.startsWith("mock-jwt-token-")) {
        console.log("✅ Token valid");
        // Return student user by default for existing tokens
        return MOCK_STUDENT_USER;
      } else {
        console.log("❌ Token invalid");
        throw new Error("Invalid token");
      }
    } catch (error) {
      console.error("🚨 Token verification error:", error);
      throw error;
    }
  },

  async forgotPassword(email: string): Promise<void> {
    try {
      console.log("📧 Password reset requested for:", email);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log("✅ Password reset email sent");
    } catch (error) {
      console.error("🚨 Forgot password error:", error);
      throw error;
    }
  },
};

// Alternative: Simple bypass for testing
export const authApiSimple = {
  async login(email: string, password: string): Promise<LoginResponse> {
    console.log("🔄 Using simple auth bypass");

    // Always return success for testing
    await new Promise((resolve) => setTimeout(resolve, 500));

    return {
      token: "test-token-" + Date.now(),
      user: {
        id: "1",
        email: email,
        name: "Test User",
      },
    };
  },

  // ... other methods remain the same
  signup: authApi.signup,
  verifyToken: authApi.verifyToken,
  forgotPassword: authApi.forgotPassword,
};
