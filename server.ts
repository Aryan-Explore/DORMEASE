/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { dbInstance } from './src/db/db.ts';
import { User, UserRole, MaintenanceCategory, MaintenanceStatus, LaundryStatus, AnnouncementPriority, LeaveStatus } from './src/types.ts';

// Extend Express Request interface to hold the authenticated user
interface AuthenticatedRequest extends Request {
  user?: User;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser
  app.use(express.json());

  // Simple Request Logger
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // CORS and custom headers if needed
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // Authentication Middleware: Checks Authorization header "Bearer <user_id>"
  const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: Missing or invalid token' });
    }

    const userId = authHeader.split(' ')[1];
    const users = dbInstance.getUsers();
    const user = users.find(u => u.id === userId);

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized: User not found' });
    }

    req.user = user;
    next();
  };

  // Role Authorization Middleware
  const requireRole = (allowedRoles: UserRole[]) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized: Authentication required' });
      }

      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ error: 'Forbidden: Insufficient privileges' });
      }

      next();
    };
  };

  // ==========================================
  // API ROUTES
  // ==========================================

  // --- Auth Endpoints ---

  // POST /api/auth/login
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const users = dbInstance.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Return the user and a mock token (which is just their ID for simplicity)
    const { password: _, ...safeUser } = user;
    res.json({
      token: user.id,
      user: safeUser
    });
  });

  // GET /api/auth/me
  app.get('/api/auth/me', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    
    // Add additional room/block name context if student
    const rooms = dbInstance.getRooms();
    const blocks = dbInstance.getHostelBlocks();

    const { password: _, ...safeUser } = req.user;
    let roomNumber = '';
    let blockName = '';

    if (req.user.roomId) {
      const r = rooms.find(room => room.id === req.user!.roomId);
      roomNumber = r ? r.number : '';
    }
    if (req.user.blockId) {
      const b = blocks.find(block => block.id === req.user!.blockId);
      blockName = b ? b.name : '';
    }

    res.json({
      ...safeUser,
      roomNumber,
      blockName
    });
  });

  // --- User / Student Endpoints ---

  // GET /api/students - List all students (Warden & Admin only)
  app.get('/api/students', authMiddleware, requireRole(['warden', 'admin']), (req: AuthenticatedRequest, res: Response) => {
    const students = dbInstance.getUsers().filter(u => u.role === 'student');
    const rooms = dbInstance.getRooms();
    const blocks = dbInstance.getHostelBlocks();

    const studentsWithDetails = students.map(student => {
      const r = rooms.find(room => room.id === student.roomId);
      const b = blocks.find(block => block.id === student.blockId);
      const { password: _, ...safeUser } = student;
      return {
        ...safeUser,
        roomNumber: r ? r.number : 'Unallocated',
        blockName: b ? b.name : 'Unallocated'
      };
    });

    res.json(studentsWithDetails);
  });

  // PUT /api/students/profile - Update own profile (Student only)
  app.put('/api/students/profile', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const { name, contact, avatar } = req.body;
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const updatedUser = dbInstance.updateStudentProfile(req.user.id, { name, contact, avatar });
    if (!updatedUser) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const { password: _, ...safeUser } = updatedUser;
    res.json(safeUser);
  });

  // --- Food Feedback Endpoints ---

  // GET /api/food/menu - Get full meal schedule
  app.get('/api/food/menu', authMiddleware, (req: Request, res: Response) => {
    res.json(dbInstance.getMealSchedules());
  });

  // GET /api/food/feedback - Get recent feedback (Warden gets all, Student gets their own)
  app.get('/api/food/feedback', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const feedback = dbInstance.getMealFeedback();
    if (req.user.role === 'warden' || req.user.role === 'admin') {
      res.json(feedback);
    } else {
      res.json(feedback.filter(f => f.studentId === req.user!.id));
    }
  });

  // POST /api/food/feedback - Submit feedback
  app.post('/api/food/feedback', authMiddleware, requireRole(['student']), (req: AuthenticatedRequest, res: Response) => {
    const { mealScheduleId, mealType, rating, comments, date } = req.body;

    if (!mealScheduleId || !mealType || !rating) {
      return res.status(400).json({ error: 'Missing meal feedback parameters (mealScheduleId, mealType, rating)' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const newFeedback = dbInstance.addMealFeedback({
      studentId: req.user!.id,
      studentName: req.user!.name,
      mealScheduleId,
      mealType,
      rating: Number(rating),
      comments: comments || '',
      date: date || new Date().toISOString().split('T')[0]
    });

    res.status(201).json(newFeedback);
  });

  // GET /api/food/analytics - Weekly analytics (Warden only)
  app.get('/api/food/analytics', authMiddleware, requireRole(['warden', 'admin']), (req: Request, res: Response) => {
    const feedback = dbInstance.getMealFeedback();
    
    // Compute day-wise averages
    const analyticsMap: Record<string, { ratings: number[]; count: number }> = {};
    const mealTypeMap: Record<string, { sum: number; count: number }> = {
      breakfast: { sum: 0, count: 0 },
      lunch: { sum: 0, count: 0 },
      dinner: { sum: 0, count: 0 }
    };

    feedback.forEach(f => {
      // Day aggregation
      const day = f.date; // Use date for day grouping
      if (!analyticsMap[day]) {
        analyticsMap[day] = { ratings: [], count: 0 };
      }
      analyticsMap[day].ratings.push(f.rating);
      analyticsMap[day].count++;

      // Meal type aggregation
      if (mealTypeMap[f.mealType]) {
        mealTypeMap[f.mealType].sum += f.rating;
        mealTypeMap[f.mealType].count++;
      }
    });

    const dayAverages = Object.keys(analyticsMap).map(day => {
      const ratings = analyticsMap[day].ratings;
      const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
      return {
        date: day,
        avgRating: Number(avg.toFixed(1)),
        count: analyticsMap[day].count
      };
    }).sort((a, b) => a.date.localeCompare(b.date)).slice(-7); // Last 7 feedback days

    const mealAverages = Object.keys(mealTypeMap).map(type => {
      const data = mealTypeMap[type];
      return {
        mealType: type,
        avgRating: data.count > 0 ? Number((data.sum / data.count).toFixed(1)) : 4.0,
        count: data.count
      };
    });

    res.json({
      dayAverages,
      mealAverages
    });
  });

  // --- Maintenance Requests Endpoints ---

  // GET /api/maintenance - Get complaints
  app.get('/api/maintenance', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const complaints = dbInstance.getMaintenanceRequests();
    if (req.user.role === 'warden' || req.user.role === 'admin') {
      res.json(complaints);
    } else {
      res.json(complaints.filter(c => c.studentId === req.user!.id));
    }
  });

  // POST /api/maintenance - Create complaint
  app.post('/api/maintenance', authMiddleware, requireRole(['student']), (req: AuthenticatedRequest, res: Response) => {
    const { title, category, description, photoUrl } = req.body;

    if (!title || !category || !description) {
      return res.status(400).json({ error: 'Title, category, and description are required' });
    }

    const rooms = dbInstance.getRooms();
    const blocks = dbInstance.getHostelBlocks();
    const studentRoom = rooms.find(r => r.id === req.user!.roomId);
    const studentBlock = blocks.find(b => b.id === req.user!.blockId);

    const newRequest = dbInstance.addMaintenanceRequest({
      studentId: req.user!.id,
      studentName: req.user!.name,
      title,
      category: category as MaintenanceCategory,
      description,
      photoUrl: photoUrl || '',
      status: 'submitted',
      roomId: req.user!.roomId || '',
      roomNumber: studentRoom ? studentRoom.number : 'Unallocated',
      blockName: studentBlock ? studentBlock.name : 'Unallocated'
    });

    res.status(201).json(newRequest);
  });

  // PUT /api/maintenance/:id/status - Update status
  app.put('/api/maintenance/:id/status', authMiddleware, requireRole(['warden', 'admin']), (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['submitted', 'in_progress', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid or missing status value' });
    }

    const updated = dbInstance.updateMaintenanceStatus(id, status as MaintenanceStatus);
    if (!updated) {
      return res.status(404).json({ error: 'Maintenance request not found' });
    }

    res.json(updated);
  });

  // --- Laundry Endpoints ---

  // GET /api/laundry - Get laundry records
  app.get('/api/laundry', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const laundry = dbInstance.getLaundryRecords();
    if (req.user.role === 'warden' || req.user.role === 'admin') {
      res.json(laundry);
    } else {
      res.json(laundry.filter(l => l.studentId === req.user!.id));
    }
  });

  // POST /api/laundry - Book laundry
  app.post('/api/laundry', authMiddleware, requireRole(['student']), (req: AuthenticatedRequest, res: Response) => {
    const { itemsCount } = req.body;

    if (!itemsCount || Number(itemsCount) <= 0) {
      return res.status(400).json({ error: 'Items count must be greater than zero' });
    }

    const rooms = dbInstance.getRooms();
    const r = rooms.find(room => room.id === req.user!.roomId);
    const roomNumber = r ? r.number : '101';
    const floor = r ? r.number[0] : '1';

    // Set pickup dates: tomorrow
    const pickupDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const deliveryDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const newRecord = dbInstance.addLaundryRecord({
      studentId: req.user!.id,
      studentName: req.user!.name,
      pickupDate,
      deliveryDate,
      status: 'pending_pickup',
      floor,
      machine: `Machine ${Math.floor(Math.random() * 4) + 1}`,
      itemsCount: Number(itemsCount),
      roomNumber
    });

    res.status(201).json(newRecord);
  });

  // PUT /api/laundry/:id/status - Update laundry status
  app.put('/api/laundry/:id/status', authMiddleware, requireRole(['warden', 'admin']), (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ['pending_pickup', 'washing', 'ready_for_pickup', 'delivered'];
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid or missing status value' });
    }

    const updated = dbInstance.updateLaundryStatus(id, status as LaundryStatus);
    if (!updated) {
      return res.status(404).json({ error: 'Laundry record not found' });
    }

    res.json(updated);
  });

  // --- Attendance & Leave Endpoints ---

  // GET /api/attendance/summary - Return student attendance %
  app.get('/api/attendance/summary', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    // Filter attendance records
    const attendance = dbInstance.getAttendanceRecords();
    const studentId = req.user.id;
    const studentRecords = attendance.filter(r => r.studentId === studentId);

    const total = studentRecords.length;
    const present = studentRecords.filter(r => r.status === 'present').length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 85; // Fallback to 85% default if no history

    res.json({
      percentage,
      totalClasses: total || 30,
      presentClasses: present || 26,
      history: studentRecords
    });
  });

  // GET /api/attendance/records - List all records (Warden only)
  app.get('/api/attendance/records', authMiddleware, requireRole(['warden', 'admin']), (req: Request, res: Response) => {
    res.json(dbInstance.getAttendanceRecords());
  });

  // POST /api/attendance/record - Submit attendance record (Warden only)
  app.post('/api/attendance/record', authMiddleware, requireRole(['warden', 'admin']), (req: AuthenticatedRequest, res: Response) => {
    const { studentId, date, status } = req.body;

    if (!studentId || !date || !status || !['present', 'absent'].includes(status)) {
      return res.status(400).json({ error: 'Missing or invalid studentId, date, or status' });
    }

    const student = dbInstance.getUsers().find(u => u.id === studentId);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const record = dbInstance.addAttendanceRecord({
      studentId,
      studentName: student.name,
      date,
      status: status as 'present' | 'absent',
      verifiedBy: req.user!.id
    });

    res.status(201).json(record);
  });

  // GET /api/leaves - List leaves
  app.get('/api/leaves', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const leaves = dbInstance.getLeaveRequests();
    if (req.user.role === 'warden' || req.user.role === 'admin') {
      res.json(leaves);
    } else {
      res.json(leaves.filter(l => l.studentId === req.user!.id));
    }
  });

  // POST /api/leaves - Submit leave
  app.post('/api/leaves', authMiddleware, requireRole(['student']), (req: AuthenticatedRequest, res: Response) => {
    const { startDate, endDate, reason } = req.body;

    if (!startDate || !endDate || !reason) {
      return res.status(400).json({ error: 'Start date, end date, and reason are required' });
    }

    const newLeave = dbInstance.addLeaveRequest({
      studentId: req.user!.id,
      studentName: req.user!.name,
      startDate,
      endDate,
      reason,
      status: 'pending'
    });

    res.status(201).json(newLeave);
  });

  // PUT /api/leaves/:id/status - Approve or Reject
  app.put('/api/leaves/:id/status', authMiddleware, requireRole(['warden', 'admin']), (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ error: 'Invalid or missing status value' });
    }

    const updated = dbInstance.updateLeaveStatus(id, status as LeaveStatus, req.user!.id);
    if (!updated) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    res.json(updated);
  });

  // --- Announcements Endpoints ---

  // GET /api/announcements - List announcements
  app.get('/api/announcements', authMiddleware, (req: Request, res: Response) => {
    res.json(dbInstance.getAnnouncements());
  });

  // POST /api/announcements - Create announcement
  app.post('/api/announcements', authMiddleware, requireRole(['warden', 'admin']), (req: AuthenticatedRequest, res: Response) => {
    const { title, content, priority } = req.body;

    if (!title || !content || !priority) {
      return res.status(400).json({ error: 'Title, content, and priority are required' });
    }

    const newAnn = dbInstance.addAnnouncement({
      authorId: req.user!.id,
      authorName: req.user!.name,
      title,
      content,
      priority: priority as AnnouncementPriority,
      date: new Date().toISOString().split('T')[0]
    });

    res.status(201).json(newAnn);
  });

  // PUT /api/announcements/:id - Edit announcement
  app.put('/api/announcements/:id', authMiddleware, requireRole(['warden', 'admin']), (req: Request, res: Response) => {
    const { id } = req.params;
    const { title, content, priority } = req.body;

    if (!title || !content || !priority) {
      return res.status(400).json({ error: 'Title, content, and priority are required' });
    }

    const updated = dbInstance.editAnnouncement(id, title, content, priority as AnnouncementPriority);
    if (!updated) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    res.json(updated);
  });

  // DELETE /api/announcements/:id - Delete announcement
  app.delete('/api/announcements/:id', authMiddleware, requireRole(['warden', 'admin']), (req: Request, res: Response) => {
    const { id } = req.params;
    const deleted = dbInstance.deleteAnnouncement(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    res.json({ success: true, message: 'Announcement deleted successfully' });
  });

  // --- Dashboard Summary Endpoints ---

  // GET /api/stats - Warden stats
  app.get('/api/stats', authMiddleware, requireRole(['warden', 'admin']), (req: Request, res: Response) => {
    res.json(dbInstance.getDashboardStats());
  });

  // GET /api/student/dashboard-summary - Get custom dashboard data for student
  app.get('/api/student/dashboard-summary', authMiddleware, requireRole(['student']), (req: AuthenticatedRequest, res: Response) => {
    const studentId = req.user!.id;
    
    // Attendance %
    const attendance = dbInstance.getAttendanceRecords();
    const studentRecords = attendance.filter(r => r.studentId === studentId);
    const total = studentRecords.length;
    const present = studentRecords.filter(r => r.status === 'present').length;
    const attendancePercentage = total > 0 ? Math.round((present / total) * 100) : 87; // Real default 87% as screen reference

    // Active laundry
    const laundry = dbInstance.getLaundryRecords().filter(l => l.studentId === studentId);
    // Find latest active laundry record (not delivered yet)
    const activeLaundry = laundry.find(l => l.status !== 'delivered') || laundry[laundry.length - 1] || null;

    // Today's meal menu
    const schedules = dbInstance.getMealSchedules();
    // Get current day of week (Monday, Tuesday, etc.)
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDay = daysOfWeek[new Date().getDay()];
    // Get dinner or nearest meal for today
    const mealsToday = schedules.filter(m => m.dayOfWeek === currentDay);
    const todayDinner = mealsToday.find(m => m.mealType === 'dinner') || mealsToday[mealsToday.length - 1] || schedules[0];
    
    // Check if the student already rated this meal today
    const feedbacks = dbInstance.getMealFeedback().filter(f => f.studentId === studentId && f.mealScheduleId === todayDinner.id);
    const existingRating = feedbacks.length > 0 ? feedbacks[feedbacks.length - 1].rating : null;

    // Average rating of this meal
    const allMealFeedbacks = dbInstance.getMealFeedback().filter(f => f.mealScheduleId === todayDinner.id);
    const avgRatingOfMeal = allMealFeedbacks.length > 0 
      ? Number((allMealFeedbacks.reduce((sum, f) => sum + f.rating, 0) / allMealFeedbacks.length).toFixed(1))
      : 4.2; // 4.2 as reference

    // Active Complaints
    const complaints = dbInstance.getMaintenanceRequests().filter(c => c.studentId === studentId && c.status !== 'resolved');
    const activeComplaint = complaints[0] || null;

    // Recent announcements (notice board)
    const anns = dbInstance.getAnnouncements();
    const latestAnnouncement = anns[0] || null;

    res.json({
      attendancePercentage,
      activeLaundry,
      todayMeal: {
        id: todayDinner.id,
        mealType: todayDinner.mealType,
        menu: todayDinner.menu,
        timings: todayDinner.timings,
        avgRating: avgRatingOfMeal,
        existingRating
      },
      activeComplaint,
      latestAnnouncement
    });
  });

  // ==========================================
  // VITE / STATIC CONTENT SERVING
  // ==========================================

  if (process.env.NODE_ENV !== 'production') {
    // Development Mode: Use Vite Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite development middleware integrated.');
  } else {
    // Production Mode: Serve Static Files
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log(`Production static file serving initialized from: ${distPath}`);
  }

  // Start server on port 3000
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    console.log(`Access endpoint locally: http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start full-stack server:', err);
});
