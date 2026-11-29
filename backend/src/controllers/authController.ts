
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/db';
import { env } from '../config/env';

interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: 'ADMIN' | 'SUPERVISOR';
  phone: string | null;
  is_active: number | boolean;
}

interface SiteRow extends RowDataPacket {
  site_id: number;
}

// ================= REGISTER =================

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const {
      fullName,
      name,
      email,
      mobile,
      phone,
      password,
      confirmPassword,
    } = req.body;

    const userName = String(fullName || name || '').trim();
    const userEmail = String(email || '').trim().toLowerCase();
    const userPhone = String(mobile || phone || '').trim();

    if (!userName || !userEmail || !userPhone || !password) {
      res.status(400).json({
        error: 'Full name, email, mobile number and password are required.',
      });
      return;
    }

    if (userName.length > 120) {
      res.status(400).json({ error: 'Name must be within 120 characters.' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userEmail) || userEmail.length > 190) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const normalizedPhone = userPhone.replace(/[\s()-]/g, '');
    if (!/^\+?\d{10,15}$/.test(normalizedPhone)) {
      res.status(400).json({ error: 'Please enter a valid mobile number.' });
      return;
    }

    if (typeof password !== 'string' || password.length < 8) {
      res.status(400).json({
        error: 'Password must contain at least 8 characters.',
      });
      return;
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }

    const [existingUsers] = await pool.execute<UserRow[]>(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [userEmail],
    );

    if (existingUsers.length > 0) {
      res.status(409).json({ error: 'Email is already registered.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Public registration always creates a SUPERVISOR.
    // Never accept role from the client.
    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO users
        (name, email, password_hash, role, phone, is_active)
       VALUES (?, ?, ?, 'SUPERVISOR', ?, TRUE)`,
      [userName, userEmail, passwordHash, normalizedPhone],
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please login.',
      user: {
        userId: result.insertId,
        name: userName,
        email: userEmail,
        phone: normalizedPhone,
        role: 'SUPERVISOR',
        assignedSiteIds: [],
      },
    });
  } catch (error: any) {
    if (error?.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ error: 'Email is already registered.' });
      return;
    }

    console.error('[AUTH REGISTER ERROR]', error);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
}

// ================= LOGIN =================

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        error: 'Email and password are required.',
      });
      return;
    }

    const userEmail = String(email).trim().toLowerCase();

    const [users] = await pool.execute<UserRow[]>(
      `SELECT id, name, email, password_hash, role, phone, is_active
       FROM users
       WHERE email = ?
       LIMIT 1`,
      [userEmail],
    );

    if (users.length === 0) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const user = users[0];

    if (!user.is_active) {
      res.status(403).json({ error: 'Your account is inactive.' });
      return;
    }

    const passwordMatches = await bcrypt.compare(
      String(password),
      user.password_hash,
    );

    if (!passwordMatches) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const [siteRows] = await pool.execute<SiteRow[]>(
      'SELECT site_id FROM user_sites WHERE user_id = ?',
      [user.id],
    );

    const assignedSiteIds = siteRows.map((site) => Number(site.site_id));

    const payload = {
      userId: Number(user.id),
      email: user.email,
      role: user.role,
      name: user.name,
      assignedSiteIds:
        user.role === 'ADMIN' ? [] : assignedSiteIds,
    };

    const token = jwt.sign(payload, env.jwtSecret, {
      expiresIn: '24h',
    });

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: payload,
    });
  } catch (error) {
    console.error('[AUTH LOGIN ERROR]', error);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
}
