// bring in prisma model and cookie
import { generateOtp } from "../utils/otp.js";
import { sendOtpEmail } from "../utils/sendEmail.js";

import prisma from "../prisma/index.js";


import cookieToken from "../utils/cookieToken.js";


// user signup process
const signup = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    console.log(name, email, password, role)

    // check name, email and password exist
    if (!name || !email || !password) {
      throw new Error("Please provide name, email & password fields correctly");
    }

    // create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password,
        role,
      },
    });

    // send user a token
    cookieToken(user, res);
  } catch (error) {
    if (
      error.code === "P2002" &&
      error.meta &&
      error.meta.target.includes("email")
    ) {
      // Handle unique constraint violation
      return res.status(400).json({
        message: "Email already exists. Please use a different email.",
      });
    }
    next(error); // Pass other errors to the error handler
  }
};

// login user
const login = async (req, res) => {
  try {
    // take info from user
    const { email, password } = req.body;

    if (!email || !password) {
      throw new Error("Please provide email and password fields correctly");
    }

    // find a user based on email
    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    // when there is no user
    if (!user) {
      throw new Error("User not found!!");
    }

    // password mismatch
    if (user.password !== password) {
      throw new Error("password is incorrect!!");
    }

    // user exist and it is validated
    cookieToken(user, res);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// logout user
const logout = async (req, res) => {
  try {
    res.clearCookie("token");
    res.json({
      success: true,
    });
  } catch (error) {
    return res.status(500).json({
    success: false,
    message: error.message,
  });
  }
};


// send otp email

export const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const otp = generateOtp();
    const hashedOtp = hashOtp(otp);

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min

    await prisma.otp.create({
      data: {
        email,
        code: hashedOtp,
        expiresAt,
      },
    });

    await sendOtpEmail(email, otp);

    res.json({ message: "OTP sent successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to send OTP" });
  }
};

// get all signup users

const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany(); 
    res.json(users);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export  {
  signup,
  login,
  logout,
  getAllUsers,
};
