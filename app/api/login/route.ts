import { NextResponse } from "next/server";
import pool from "@/lib/db";
import bcrypt from "bcrypt";

// POST - Login User
export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    // Find user
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 400 }
      );
    }

    const user = result.rows[0];

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 400 }
      );
    }

    // Return user (without password)
    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
    });

  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Login failed" },
      { status: 500 }
    );
  }
}
