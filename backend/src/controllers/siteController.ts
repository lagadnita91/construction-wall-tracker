
import { Request, Response } from 'express';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../config/db';

interface SiteRow extends RowDataPacket {
  id: number;
  name: string;
  code: string | null;
  address: string | null;
  status: 'ACTIVE' | 'INACTIVE';
  daily_reminder_time: string;
  whatsapp_group_phone: string | null;
}

// GET: Admin gets all sites; Supervisor gets assigned sites only
export async function listSites(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const user = req.user;

    if (!user) {
      res.status(401).json({ error: 'Unauthorized. Please login.' });
      return;
    }

    console.log('[SITE DEBUG] User ID:', user.userId);
    console.log('[SITE DEBUG] Role:', user.role);

    let rows: SiteRow[];

    if (user.role === 'ADMIN') {
      [rows] = await pool.execute<SiteRow[]>(
        `SELECT * FROM sites ORDER BY id DESC`
      );
    } else {
      [rows] = await pool.execute<SiteRow[]>(
        `SELECT s.*
         FROM sites s
         INNER JOIN user_sites us ON us.site_id = s.id
         WHERE us.user_id = ?
         ORDER BY s.id DESC`,
        [user.userId]
      );
    }

    console.log('[SITE DEBUG] Sites found:', rows);

    const sites = rows.map((site) => ({
      id: site.id,
      name: site.name,
      code: site.code,
      address: site.address,
      status: site.status,
      dailyReminderTime: site.daily_reminder_time,
      whatsappGroupPhone: site.whatsapp_group_phone,
    }));

    res.status(200).json({
      success: true,
      sites,
    });
  } catch (error) {
    console.error('[LIST SITES ERROR]', error);
    res.status(500).json({ error: 'Failed to fetch sites.' });
  }
}

// GET: Get one site
export async function getSite(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const siteId = Number(req.params.id);
    const user = req.user;

    if (!user) {
      res.status(401).json({ error: 'Unauthorized.' });
      return;
    }

    if (!Number.isInteger(siteId) || siteId <= 0) {
      res.status(400).json({ error: 'Invalid site ID.' });
      return;
    }

    let rows: SiteRow[];

    if (user.role === 'ADMIN') {
      [rows] = await pool.execute<SiteRow[]>(
        'SELECT * FROM sites WHERE id = ? LIMIT 1',
        [siteId]
      );
    } else {
      [rows] = await pool.execute<SiteRow[]>(
        `SELECT s.*
         FROM sites s
         INNER JOIN user_sites us ON us.site_id = s.id
         WHERE s.id = ? AND us.user_id = ?
         LIMIT 1`,
        [siteId, user.userId]
      );
    }

    if (rows.length === 0) {
      res.status(404).json({
        error: 'Site not found or access denied.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      site: rows[0],
    });
  } catch (error) {
    console.error('[GET SITE ERROR]', error);
    res.status(500).json({ error: 'Failed to fetch site.' });
  }
}

// POST: Admin creates a site
export async function createSite(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      name,
      code,
      address,
      dailyReminderTime,
      whatsappGroupPhone,
    } = req.body;

    if (!name || !String(name).trim()) {
      res.status(400).json({ error: 'Site name is required.' });
      return;
    }

    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO sites
       (name, code, address, status, daily_reminder_time, whatsapp_group_phone)
       VALUES (?, ?, ?, 'ACTIVE', ?, ?)`,
      [
        String(name).trim(),
        code ? String(code).trim() : null,
        address ? String(address).trim() : '',
        dailyReminderTime || '18:30',
        whatsappGroupPhone || '',
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Site created successfully.',
      site: {
        id: result.insertId,
        name: String(name).trim(),
        code: code || null,
        address: address || '',
        status: 'ACTIVE',
        dailyReminderTime: dailyReminderTime || '18:30',
        whatsappGroupPhone: whatsappGroupPhone || '',
      },
    });
  } catch (error: any) {
    console.error('[CREATE SITE ERROR]', error);

    if (error.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ error: 'Site code already exists.' });
      return;
    }

    res.status(500).json({ error: 'Failed to create site.' });
  }
}

// PUT: Admin updates a site
export async function updateSite(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const siteId = Number(req.params.id);

    const {
      name,
      code,
      address,
      status,
      dailyReminderTime,
      whatsappGroupPhone,
    } = req.body;

    if (!Number.isInteger(siteId) || siteId <= 0) {
      res.status(400).json({ error: 'Invalid site ID.' });
      return;
    }

    if (!name || !String(name).trim()) {
      res.status(400).json({ error: 'Site name is required.' });
      return;
    }

    if (
      status &&
      !['ACTIVE', 'INACTIVE'].includes(status)
    ) {
      res.status(400).json({ error: 'Invalid site status.' });
      return;
    }

    const [result] = await pool.execute<ResultSetHeader>(
      `UPDATE sites
       SET name = ?, code = ?, address = ?, status = ?,
           daily_reminder_time = ?, whatsapp_group_phone = ?
       WHERE id = ?`,
      [
        String(name).trim(),
        code ? String(code).trim() : null,
        address || '',
        status || 'ACTIVE',
        dailyReminderTime || '18:30',
        whatsappGroupPhone || '',
        siteId,
      ]
    );

    if (result.affectedRows === 0) {
      const [existing] = await pool.execute<RowDataPacket[]>(
        'SELECT id FROM sites WHERE id = ? LIMIT 1',
        [siteId]
      );

      if (existing.length === 0) {
        res.status(404).json({ error: 'Site not found.' });
        return;
      }
    }

    res.status(200).json({
      success: true,
      message: 'Site updated successfully.',
    });
  } catch (error: any) {
    console.error('[UPDATE SITE ERROR]', error);

    if (error.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ error: 'Site code already exists.' });
      return;
    }

    res.status(500).json({ error: 'Failed to update site.' });
  }
}

// DELETE: Soft delete - site becomes INACTIVE
export async function deleteSite(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const siteId = Number(req.params.id);

    if (!Number.isInteger(siteId) || siteId <= 0) {
      res.status(400).json({ error: 'Invalid site ID.' });
      return;
    }

    const [result] = await pool.execute<ResultSetHeader>(
      `UPDATE sites
       SET status = 'INACTIVE'
       WHERE id = ?`,
      [siteId]
    );

    if (result.affectedRows === 0) {
      const [existing] = await pool.execute<RowDataPacket[]>(
        'SELECT id FROM sites WHERE id = ? LIMIT 1',
        [siteId]
      );

      if (existing.length === 0) {
        res.status(404).json({ error: 'Site not found.' });
        return;
      }
    }

    res.status(200).json({
      success: true,
      message: 'Site deactivated successfully.',
    });
  } catch (error) {
    console.error('[DELETE SITE ERROR]', error);
    res.status(500).json({ error: 'Failed to deactivate site.' });
  }
}
